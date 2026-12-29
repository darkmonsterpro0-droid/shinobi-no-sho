// Restritos — consequência (frente 2026-12-26, sobre v3.77.361).
// Plano puro curado da descrição de cada efeito (livro/página na
// fonte): quem rola/aplica é documents.mjs no botão Aplicar efeito
// (claim/permissão/posse já existentes). completa=true só quando o
// gate é a resistência rolada aqui, buff do usuário consumido
// (buffLB/condição) ou consequência sem teste; acerto/defesa
// declarados pela mesa = completa=false (consequência no clique,
// contextoMesa segue true no descritor). Parciais fluxo (Ricardo
// 2026-12-27): plano com `ataque` (cc/cd) prova o acerto no fluxo
// ataque×defesa — Aplicar abre o fluxo e a consequência só entra
// no acerto; completa=true só onde o acerto era o único gate da
// mesa (espelhamento/empurrão/3 golpes/LM seguem parcial honesto). Número que o livro não
// fecha não entra. Dúvidas Ricardo: R1 resolvida 2026-12-26 —
// Dif de área só reduz se a regra do efeito mencionar (Magen
// -(1+n) LB p.234, Infligir Medo -(1+n) H2 p.39-40); sem menção,
// Dif cheia por alvo. R2 resolvida 2026-12-26 — Kage Mane:
// impedido + vínculo com o usuário (concentração mantém,
// quebrar/soltar remove; espelhamento de ações é da mesa).
// R3 resolvida 2026-12-26 — Amaterasu: tick 4 fixo no início
// do turno da vítima, cumulativo, até selar/consumir (LB p.187).
// R4 resolvida 2026-12-26 — Tsukuyomi Torturador automático:
// -4 Int permanente (AE) em qualquer resultado, coma se zerar.
// R5 resolvida 2026-12-26 — Sangoshou/Manto de Lava custo =
// nível usado (LB p.86; fonte única na tabela de fórmula,
// débito no executor de uso). R6 resolvida 2026-12-26: Aceleração-Vapor custo 3 fixo (GAS).
import { danoArmaShikakyu } from "./config.mjs";
const nv = (ctx) => {
  const comprado = Math.min(10, Math.max(1,
    Math.trunc(Number(ctx?.comprado)) || 10));
  const usado = Math.trunc(Number(ctx?.nivelUsado)) || comprado;
  return Math.min(comprado, Math.max(1, usado));
};
const compradoNv = (ctx) => Math.min(10, Math.max(1,
  Math.trunc(Number(ctx?.comprado)) || 10));
const atr = (ctx, k) => Math.max(0, Math.trunc(Number(ctx?.[k])) || 0);
const difPadrao = (ctx, delta = 0) =>
  9 + nv(ctx) + Math.ceil(atr(ctx, "espirito") / 2) + delta;
// Nintaijutsu: Dif padrão própria 7+nível+½Força (H1 p.61-62).
const difNintai = (ctx, delta = 0) =>
  7 + nv(ctx) + Math.ceil(atr(ctx, "forca") / 2) + delta;
const danoNintai = (ctx) => nv(ctx) + Math.ceil(atr(ctx, "forca") / 2);
// Kikai Ninpou: perícia-chave Lidar com Animais no lugar do
// Espírito em alcance/dano/Dif/dureza (LB p.147-148). Sem a
// perícia no ctx cai no Espírito (compat; gancho documents
// passar lidarComAnimais no ctxRestrito).
const lidarKikai = (ctx) => typeof ctx?.lidarComAnimais === "number"
  && Number.isFinite(ctx.lidarComAnimais)
  ? Math.max(0, Math.trunc(ctx.lidarComAnimais))
  : atr(ctx, "espirito");
const difKikai = (ctx) =>
  9 + nv(ctx) + Math.ceil(lidarKikai(ctx) / 2);
// R16 Nara (LB p.169): escapar do vínculo = ação padrão da
// vítima, Força Dif 9+nível usado+½Int do usuário (regra de
// todas as técnicas do poder; Kage Nui Costurar sem Escapar).
// R18 Yamanaka (LB p.196): Dif padrão própria = 9+nível do
// poder+½Inteligência (↑) — NÃO a genérica 9+nível+½Espírito.
const difYamanaka = (ctx, delta = 0) =>
  9 + nv(ctx) + Math.ceil(atr(ctx, "inteligencia") / 2) + delta;
const escapeNara = (ctx) => ({ dif:
  9 + nv(ctx) + Math.ceil(atr(ctx, "inteligencia") / 2) });
const c = (id, turnos = null) => ({ id, turnos });
const R = (atributo, dif, rotulo) => ({ atributo, dif, rotulo });
const P = (extra) => ({ condicoes: [], completa: false, area: false, ataque: null,
  resistencia: null, danoFixo: 0, danoBase: 0, drenoChakra: 0,
  tick: null, curaVitalidade: 0, gatilhos: [], ajusteGrau: 0,
  condicoesUsuario: [], ...extra });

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
  "sharinganNv1", "mangekyouSharingan", "desarmeAgressivo",
  "eienNoMangekyouSharingan"]);
/** Faltantes 2026-12-27: passiva com consumidor real no fluxo
 * (Dif/dureza/dano/força/crédito/gatilho/gate), mas cena/acerto
 * ainda da mesa = fechado+débito, não consequência completa. */
export const PASSIVA_CONSUMIDA_IDS = new Set([
  "pesoDoOuro", "mumificar", "congelamento", "efeitoEstroboscopio",
  "youtonCorrosivo", "futtonSufocante", "sawarabiNoMai", "rakanken",
  "ingestaoDeChakra", "terraInsaciavel", "extracaoEnergetica",
  "regeneracaoGemea", "kujakuMyohoCura", "kujakuMyohoSacrificio",
  "reservaDeAgua", "ouroPegajoso", "soumaNoKouNv2", "rinboHengoku",
  "ritualDeConexao", "duplaLinhagem", "kyoumeiSupika", "flautista",
  // Lote LB 2026-12-27: consumidor real (modoChou viaPilula / danoArmaGolpear)
  "sanshokuNoGanyaku", "espadaDeChakraBranco"]);
export const RESTRITO_JA_COMPLETO = new Set([
  "hachimon:kaimon", "hachimon:kyuumon", "hachimon:seimon",
  "hachimon:shoumon", "hachimon:tomon", "hachimon:keimon",
  "hachimon:kyoumon", "hachimon:shimon",
  "akimichi:baikaNoJutsu", "akimichi:bunbunBaika",
  "akimichi:nikudanSensha", "akimichi:choudanBakugeki",
  "hyuuga:byakugan", "akimichi:controleDeCaloria"]);

/** i+ii+iv — consequência em alvo(s) marcado(s) T. */
const CONSEQUENCIA = {
  // i resistência → condição (gate rolado aqui = completa)
  "jiton2:ouroReluzente": (x) => P({ completa: true, area: true,
    resistencia: R("agi", difPadrao(x), "Agilidade/Prontidão"),
    condicoes: nv(x) >= 10 ? [c("cego", 1), c("ofuscado", 2)]
      : [c("ofuscado", 3)],
    nota: "Ouro Reluzente: ofuscado 3 turnos (Nv10 cego no 1º turno); área do brilho é da cena, marcados T rolam Dif cheia — texto não manda reduzir (R1, Ricardo 2026-12-26) (H2 p.66-67).",
    fonte: "H2 p. 66-67" }),
  // Varredura final 2026-12-27: Dif total -(1+n) (1 alvo -2, 2
  // alvos -3, 3 alvos -4 — antes -(n+3) multi), condição por
  // nível (Nv5 amedrontado, Nv7 aterrorizado) e imunidade de
  // cena após falhar executada no _aplicarConsequenciaRestrita.
  "hebinomichi:infligirMedo": (x) => P({ completa: true, area: true,
    resistencia: R("int", difPadrao(x,
      -(1 + Math.max(1, Math.trunc(Number(x.quantidadeAlvos)) || 1))),
      "Inteligência"),
    condicoes: [c(nv(x) >= 7 ? "aterrorizado"
      : nv(x) >= 5 ? "amedrontado" : "assustado", 2)],
    imunidadeCena: "infligirMedo",
    nota: "Infligir Medo: assustado 2 rodadas (Nv5 amedrontado, Nv7 aterrorizado); Dif -(1+n) alvos; quem falha fica imune a este efeito até o fim da cena (H2 p.39-40).",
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
  // Usado mín. 2; Ebulição 2 (poder Nv4+) mín. 4 (GAS p.104-105),
  // igual ao executor rollEbulicao — plano não usa abaixo do livro.
  "gobiFutton:ebulicao": (x) => { const comprado = Math.min(10,
      Math.max(1, Math.trunc(Number(x?.comprado)) || 10));
    const usado = Math.min(comprado,
      Math.max(comprado >= 4 ? 4 : 2, nv(x)));
    return P({ completa: true, area: true, nivelUsado: usado,
    resistencia: R("agi", 8 + 2 * usado + (comprado >= 4 ? 1 : 0),
      "Agilidade/Prontidão"),
    danoBase: 2 * usado + (comprado >= 4 ? 2 : 0),
    nota: "Ebulição: sem acerto, Agi/Prontidão Dif 8+2×nível usado (mín. usado 2; poder Nv4+ Ebulição 2: mín. 4, Dif+1/dano+2); impedido/sem deslocamento não testa — mesa marca só quem testa; Dif cheia por alvo — texto não manda reduzir (R1, Ricardo 2026-12-26) (GAS p.103-105).",
    fonte: "GAS p. 103-105" }); },
  // ii/iv: acerto provado no fluxo ataque×defesa (ataque cc/cd)
  "nara:kageShibari": (x) => P({ ataque: "cd", completa: true, area: true,
    condicoes: [c("indefeso", Math.min(6, 1 + nv(x)))],
    concentracaoUsuario: true, vinculoUsuario: true,
    escapeNara: escapeNara(x),
    nota: "Kage Shibari: CD provado no fluxo → paralisado até 1+nível do poder turnos (máx.6; reutilizar na mesma cena -1 turno por uso, mín.2; vários alvos 1/2 níveis só duração mínima 2, capangas duração dobrada), usuário imóvel/concentrado, vedado no escuro total; silenciosa sob camuflagem/cobertura/furtivo (-3 Esquiva/Antecipar, sem outras defesas), lenta às vistas (-3 precisão CD do usuário); alcance 5+2/nível, +1m/nível sol nascente/poente ou bomba luminosa, -1m/nível meio-dia, +1m por sombra de objeto usada; alvo impedido/agarrado não usa Antecipar e Esquiva fixa igual a 9, caído/alado sem ajuste; escapar ação padrão Força Dif 9+nível usado+½Int (LB p.168-169).",
    fonte: "LB p. 168-169" }),
  "nara:kageMane": (x) => P({ ataque: "cd", area: true,
    condicoes: [c("impedido", Math.min(6, 1 + nv(x)))],
    concentracaoUsuario: true, vinculoUsuario: true,
    escapeNara: escapeNara(x),
    nota: "Kage Mane: CD provado no fluxo → impedido vinculado ao usuário até 1+nível do poder turnos (máx.6, mesmas regras do Shibari), concentração dele mantém e quebrar/soltar remove; vítima imita deslocamento (desfaz se afastar além do alcance) e gestos do usuário — imitação perfeita só minimamente humanoide, senão só deslocamento; criatura voadora cai do céu; imitações não gastam as ações da vítima; espelhamento é da mesa; escapar Força Dif 9+nível usado+½Int (LB p.169-170).",
    fonte: "LB p. 169-170" }),
  "nara:kagezukami": (x) => P({ ataque: "cd", area: true,
    condicoes: [c("impedido", Math.min(6, 1 + nv(x)))],
    concentracaoUsuario: true, vinculoUsuario: true,
    escapeNara: escapeNara(x),
    nota: "Kagezukami: vítima age mas não se desloca (impedido até 1+nível do poder turnos, máx.6), usuário imóvel/concentrado puxa/move a vítima dentro do alcance; demais regras do Kage Mane, escapar Força Dif 9+nível usado+½Int; mover a vítima é da cena (LB p.173).",
    fonte: "LB p. 173" }),
  // Sem acerto novo: transforma o Mane/Shibari que já capturou
  // (ação de movimento, mesma contagem/concentração) — captura
  // é da mesa, completa=false. Dano = nível usado + 1/2 Int.
  "nara:kageKubishibari": (x) => P({
    tick: { danoFixo: nv(x) + Math.ceil(atr(x, "inteligencia") / 2),
      turnos: Math.min(6, 1 + nv(x)),
      difEscapeNara: escapeNara(x).dif },
    concentracaoUsuario: true,
    nota: `Kage Kubishibari: alvo já capturado pelo Mane/Shibari (1 alvo para cada 6 pontos de Espírito), mesma duração/concentração; dano fixo de sufocamento = nível usado + 1/2 Inteligência no fim de cada turno do usuário, mesmo prendendo a respiração (tick no início do turno da vítima); escapar Força ação padrão volta ao Mane/Shibari (Difs pelos respectivos níveis se usados em níveis diferentes); totalmente livre = fatigada até o fim do próximo turno dela (LB p.171).`,
    fonte: "LB p. 171" }),
  // Dano do cabeçalho: 2 por nível DO PODER (comprado), não do
  // usado; +1 de todo efeito Mokuton (LB p.176). Dreno = metade
  // do usado p/ cima. Bijuu é cena/mesa (preparada, sem acerto).
  "senju:selarChakra": (x) => P({ ataque: "cd", completa: true, area: true,
    danoBase: 2 * compradoNv(x) + 1,
    drenoChakra: Math.ceil(nv(x) / 2),
    nota: `Selar Chakra = Raio: dano base ${2 * compradoNv(x) + 1} (2 por nível do poder +1 Mokuton) nos atingidos no fluxo CD; atingido perde chakra = metade do nível usado (p/ cima); Raio não se defende com Bloqueio salvo arma especial. Bijuu (cena): só Jinchuuriki inferior ao seu Mokuton, Modo Bijuu ou inferior e fora de controle, ação preparada p/ quando descontrolar/entrar no alcance, sem teste de acerto — Espírito Dif 7 + 2x nível Jinchuuriki do alvo; sucesso suprime até o fim da rodada, falha suprime mas paga novamente o custo; ao concluir, Jinchuuriki desativado e inconsciente 10 min; Nv9 igual ou inferior e quebrar controle de Bijuu por toque (Kai) (LB p.176-177).`,
    fonte: "LB p. 176-177" }),
  // Teste de CD contra as defesas (LB p.160), não CC.
  "hyuuga:jukenpoIchigekishin": () => P({ ataque: "cd", completa: true, area: true,
    resistencia: R("agi", 13, "Acrobacia"),
    condicoes: [c("caido")],
    nota: "Ichigekishin: CD provado no fluxo → Acrobacia Dif 13 ou caído; agarrando não defende, Enorme+ não é afetado (LB p.160).",
    fonte: "LB p. 160" }),
  "hyuuga:hakkeshouKaiten": (x) => P({ ataque: "cc", completa: true, area: true,
    resistencia: R("agi", 7 + 2 * nv(x), "Acrobacia/Vigor"),
    condicoes: [c("caido")],
    nota: "Kaiten ofensivo: atingido testa Acrobacia/Vigor Dif 7+2×nível do poder ou caído (LB p.160-161).",
    fonte: "LB p. 160-161" }),
  // Ataque com Combate Corporal a até 20m (LB p.161), não CD.
  "hyuuga:hakkeKuushou": (x) => P({ ataque: "cc",
    resistencia: R("agi", 9 + 2 * nv(x), "Acrobacia/Força"),
    condicoes: [c("caido")],
    nota: "Kuushou: atingido testa Acrobacia/Força Dif 9+2×nível de Juuken ou jogado 3m e caído (empurrão é da cena) (LB p.161).",
    fonte: "LB p. 161" }),
  "hyuuga:hakkeSanjuuniShou": (x) => hakke(x, 3, false),
  "hyuuga:hakkeRokujuuyonShou": (x) => hakke(x, 4),
  "hyuuga:hakkeHyakunijuuhachiShou": (x) => hakke(x,
    5 + Math.floor(Math.max(0, nv(x) - 8) / 3)),
  "mei:petrificacao": (x) => P({ ataque: "cd", completa: true, area: nv(x) >= 9,
    resistencia: R("vig", difPadrao(x, -2), "Vigor"),
    condicoes: [c("impedido")],
    nota: "Petrificação: atingido testa Vigor Dif padrão-2 ou impedido; libertar Força/Escapar Dif comum ou destruir dureza comum (H2 p.111).",
    fonte: "H2 p. 111" }),
  "mei:ondaQueimante": (x) => P({ ataque: "cd", completa: true,
    danoBase: nv(x) >= 6 ? nv(x) + Math.ceil(atr(x, "espirito") / 2) : nv(x),
    tick: { danoFixo: nv(x), turnos: 3,
      resistencia: R("vig", difPadrao(x, -2), "Vigor") },
    nota: "Onda Queimante: defesa falhou no fluxo → dano base agora + mesmo dano fixo/turno por 3 turnos, Vigor Dif padrão-2 como reação evita o fixo; depois vira Carga de Lava (H2 p.110-111).",
    fonte: "H2 p. 110-111" }),
  "mei:cargaDeLava": (x) => P({ ataque: "cd",
    condicoes: nv(x) >= 7 ? [c("lento")] : [],
    nota: "Carga de Lava: atingido ganha carga (1 compartimento preenchido/carga; Nv7 -2m/carga — lento como estado); quebrar Força/Escapar Dif comum ação parcial (H2 p.110).",
    fonte: "H2 p. 110" }),
  "mei:neblinaAcida": (x) => P({ ataque: "cd", area: true,
    resistencia: R("vig", difPadrao(x, -2), "Vigor"),
    tick: { danoFixo: nv(x) >= 10 ? Math.ceil(nv(x) / 2)
      : nv(x) >= 8 ? 3 : 2, turnos: 99,
      resistencia: R("vig", difPadrao(x, -2), "Vigor"),
      sucessosParaEncerrar: 3 },
    nota: "Neblina Ácida: atingido no fluxo testa Vigor Dif comum-2 ou intoxicado — dano Vit/turno até 3 sucessos no fim do turno (tick aproxima no início); concentração/expansão da cena (H2 p.112-113).",
    fonte: "H2 p. 112-113" }),
  // = Prisão de Água Nv3 (LB pp.112-113) sem contato: metade
  // da dureza comum; libertação padrão Força Dif padrão ou
  // Vigor Dif padrão-2 p/ mobilidade. Shouton (H2 p.124): +2
  // dureza em toda criação (entra no comum) e +1 Dif de
  // resistência — libertação sai padrão+1 / padrão-1.
  "shouton:prisaoCristalina": (x) => P({ ataque: "cd", completa: true, area: nv(x) >= 9,
    condicoes: [c("impedido"), c("indefeso")],
    concentracaoUsuario: true,
    durezaPrisao: Math.ceil((nv(x)
      + Math.ceil(atr(x, "espirito") / 2) + 2) / 2),
    // Nv9: 1 alvo p/ cada 2 níveis NO PODER (H2 p.125),
    // não no nível usado.
    alvosMax: nv(x) >= 9
      ? Math.floor(Math.min(10, Math.max(1,
        Math.trunc(Number(x?.comprado)) || nv(x))) / 2) : 1,
    alcanceMetros: nv(x) >= 9 ? null : 1,
    libertacao: { acao: "padrao",
      difForca: difPadrao(x, 1), difVigor: difPadrao(x, -1) },
    nota: `Prisão Cristalina = Prisão de Água Nv3: paralisado (respira/fala) enquanto concentrar, sem contato mantido; dureza metade do comum Shouton; libertação ação padrão Força Dif ${difPadrao(x, 1)} ou Vigor Dif ${difPadrao(x, -1)} (padrão+1 Shouton) p/ mobilidade e atacar a prisão por dentro${nv(x) >= 9 ? `; Nv9 alcance comum, até 1 alvo p/ cada 2 níveis no poder ou todos os capangas no alcance` : "; alcance 1m, alvo único"} (H2 pp.124-125; LB pp.112-113).`,
    fonte: "H2 p. 125" }),
  "sanbiSuiton:sangoshou": (x) => P({ ataque: "cc",
    condicoes: nv(x) >= 6 ? [c("impedido"), c("debilitado")]
      : [c("lento"), c("debilitado")],
    nota: "Sangoshou: toque provado no fluxo CC → lento+debilitado resto da cena (Nv6 impedido; Nv10 indefeso se não livrar até fim do 2º turno — mesa); libertar Força Dif 9+2×nível do 2º turno (GAS p.101-102). Custo = nível usado (R5, Ricardo 2026-12-26).",
    fonte: "GAS p. 101-102" }),
  "rokubiSuiton:bolhaTinta": (x) => P({ ataque: "cd", completa: true, area: nv(x) >= 5,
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
  "rokubiSuiton:bolhaSufocante": (x) => P({ ataque: "cd", completa: true,
    condicoes: [c("sufocamento")],
    sufocamento: { dif: difPadrao(x),
      danoFixo: nv(x) + Math.ceil(atr(x, "espirito") / 2) },
    nota: "Bolha Sufocante: sufocamento dano fixo comum; libertar causando qualquer dano à bolha (dureza comum) (GAS p.106-107).",
    fonte: "GAS p. 106-107" }),
  "zetsu:chuvaDeEsporos": (x) => P({ ataque: "cd", completa: true, area: true,
    // Nv10 (H2 p.135): continua drenando até matar por chakra
    // negativo — sem teto de 10 turnos e além do saldo (o
    // executor do tick precisa honrar drenaAlemDoSaldo).
    tick: { drenoChakra: Math.ceil(nv(x) / 2),
      turnos: nv(x) >= 10 ? null : 10,
      drenaAlemDoSaldo: nv(x) >= 10,
      condicaoApos: { turnos: nv(x) >= 10 ? 1 : 3, id: "impedido" },
      condicaoApos2: { turnos: nv(x) >= 10 ? 5 : 8, id: "indefeso" } },
    nota: "Chuva de Esporos: defesa falhou no fluxo → drena metade do nível usado/turno, impedido após 3 turnos (Nv10: 1), indefeso após 8 (Nv10: 5); recolher/clone Zetsu é da cena (H2 p.135).",
    fonte: "H2 p. 135" }),
  "uzumaki:kongouFuusa": (x) => P({ ataque: "cd", completa: true,
    condicoes: [c("indefeso", 5)],
    concentracaoUsuario: true,
    nota: "Kongou Fuusa Capturar: CD provado no fluxo → paralisado máx.5 turnos concentração; Espírito Dif 9+Esp do usuário/turno ou sem chakra, Força mesma Dif p/ livrar (LB p.195).",
    fonte: "LB p. 195" }),
  "shimura:jigoJubakuNoIn": (x) => P({ ataque: "cc",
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
  "jinton:adicaoDePeso": () => P({ ataque: "cc", completa: true,
    condicoes: [c("lento")],
    nota: "Aumentar Peso: toque+CC declarados → Sobrepeso resto da cena sustentado (-3m, -1 mobilidade/Força/Agilidade; lento como estado) (H2 p.73-74).",
    fonte: "H2 p. 73-74" }),
  "nintaijutsu:straight": (x) => P({ ataque: "cc",
    resistencia: R("vig", difNintai(x), "Vigor"), condicoes: [c("caido")],
    danoBase: danoNintai(x),
    nota: "Straight: atingido testa Vigor Dif padrão Nintaijutsu (7+nível+½Força, H1 p.62) ou arremessado 10m+2m/Força e caído (empurrão cena) (H1 p.63).",
    fonte: "H1 p. 63" }),
  "nintaijutsu:guillotineDrop": (x) => P({ ataque: "cc", completa: true,
    resistencia: R("vig", difNintai(x), "Vigor"), danoBase: danoNintai(x),
    condicoes: [c("atordoado", 1), c("caido", 1)],
    nota: "Guillotine Drop: atingido testa Vigor ou atordoado+caído 1 turno (H1 p.64).",
    fonte: "H1 p. 64" }),
  "nintaijutsu:reverseChop": (x) => P({ ataque: "cc", completa: true,
    resistencia: R("vig", difNintai(x), "Vigor"), danoBase: danoNintai(x),
    condicoes: [c("atordoado", 1), c("caido", 1)],
    nota: "Reverse Chop: como Guillotine Drop, grau mín.3 no dano (fluxo de ataque) (H1 p.64).",
    fonte: "H1 p. 64" }),
  "akimichi:nikudanSensha": (x) => derrubarCC(x, "LB p. 152"),
  // R14 Inuzuka: dano = garras do Shikakyu (LB pp.165-167);
  // Vigor só decide derrubar — danoMesmoResistindo p/ o executor
  // não condicionar o dano à falha (gancho F1, documents).
  "inuzuka:tsuuga": (x) => derrubarCC(x, "LB p. 166", {
    danoBase: danoGarrasShikakyu(x),
    nota: "Tsuuga: Shikakyu ativo e mínimo 3 metros do alvo; atropelar com investida, dano de garras do Shikakyu; Vigor Dif 2+CC ou derrubado. Gatsuga (companheiro em Juujin Bunshin simultâneo, cada um com suas ações/custos/defesa, dano do Inuzuka dobrado) é da mesa/parceiro (LB p.166)." }),
  "inuzuka:garouga": (x) => derrubarCC(x, "LB p. 167", {
    danoBase: danoGarrasShikakyu(x) + 6,
    nota: "Garouga: Tsuuga na forma Sotorou (Enorme), regras do Tsuuga +6 de dano; Vigor Dif 2+CC ou derrubado (LB p.167)." }),
  "inuzuka:ooigaGatenga": (x) => derrubarCC(x, "LB p. 167", {
    danoBase: danoGarrasShikakyu(x) + nivelPoder(x), area: true,
    nota: "Ooiga Gatenga: Tsuuga na forma Santorou (Imenso), regras do Tsuuga + bônus de dano igual ao nível do poder; área de linha com 5m de largura (marcados T); Vigor Dif 2+CC ou derrubado (LB p.167)." }),
  // ii dano base fechado (acerto provado no fluxo; grau rolado no executor)
  "bakuton:jiraiken": (x) => danoArea(x, "H2 p. 19-20"),
  "bakuton:jiraikenExplosaoAberta": (x) => danoArea(x, "H2 p. 21"),
  "bakuton:jiraikenExplosaoControlada": (x) => danoArea(x, "H2 p. 21"),
  "jinton:genkaiHakuriNoJutsu": (x) => P({ ataque: "cd", completa: true, area: true,
    danoBase: nv(x) + atr(x, "espirito"),
    nota: "Genkai Hakuri: dano nível do poder+Espírito nos marcados atingidos no fluxo (H2 p.75-76).",
    fonte: "H2 p. 75-76" }),
  "mei:soproConcentrado": (x) => P({ ataque: "cd",
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Sopro Concentrado: dano comum, ignora 1 dureza de corpo (Nv7 toda) — dureza é do fluxo; aqui dano base nos atingidos declarados (H2 p.112).",
    fonte: "H2 p. 112" }),
  "ranton:feixeDeLuz": (x) => P({ ataque: "cd", completa: true, area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Feixe de Luz: dano comum em linha nos atingidos declarados; ignora 2 dureza de barreira/objeto (H2 p.116-117).",
    fonte: "H2 p. 116-117" }),
  "ranton:circoDeLaser": (x) => P({ ataque: "cd", area: true, danoBase: 2,
    nota: `Circo de Laser: ${nv(x)} laser(es) de 2 de dano base; aqui 2 por marcado atingido declarado, refazer/reflexão é da cena (H2 p.117-118).`,
    fonte: "H2 p. 117-118" }),
  // Dano comum +2: "Todo Efeito Shakuton recebe +2 de dano
  // base" (H2 p.121) — faltava no plano. Custo 1/nível usado,
  // concentração máx. 4 turnos (Nv6: 5, esferas = metade do
  // nível usado; Nv9: 6 e Sustentada) (H2 pp.122-123).
  "shakuton:kajousatsu": (x) => P({ ataque: "cd",
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2) + 2,
    concentracaoUsuario: nv(x) < 9,
    custoChakra: nv(x),
    duracaoMaxTurnos: nv(x) >= 9 ? 6 : nv(x) >= 6 ? 5 : 4,
    duracaoTipo: nv(x) >= 9 ? "sustentada" : "concentracao",
    esferas: nv(x) >= 6 ? Math.ceil(nv(x) / 2) : 1,
    nota: `Kajousatsu: esfera(s) ${nv(x) >= 9 ? "sustentada(s) máx.6 turnos" : `concentração máx.${nv(x) >= 6 ? 5 : 4} turnos`}; dano comum +2 Shakuton no marcado atingido declarado (Passo livre é da cena) (H2 p.121-123).`,
    fonte: "H2 p. 121-123" }),
  "kibakuNendo:minaExplosiva": (x) => P({ ataque: "cd", area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Mina Explosiva: dano padrão do poder nos marcados na área atingidos no fluxo; ativação/remota é da cena (H2 p.78-79).",
    fonte: "H2 p. 78-79" }),
  "rokubiSuiton:soproAcido": (x) => P({ ataque: "cd", completa: true, area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Sopro Ácido = Sopro Destrutivo: dano comum em cone nos atingidos declarados (GAS p.106-107).",
    fonte: "GAS p. 106-107" }),
  "aburame:mushidama": (x) => P({ ataque: "cd", area: true,
    danoBase: nv(x) + Math.ceil(lidarKikai(x) / 2),
    // Drenagem Kikai: 1/nível usado em contato (LB p.148);
    // custo = nível usado (LB p.86, segue Sopro Destrutivo).
    drenoChakra: nv(x),
    nota: `Mushidama = Sopro Destrutivo: dano comum (Lidar com Animais no lugar do Espírito) nos atingidos declarados e dreno de ${nv(x)} de chakra (1/nível usado em contato) (LB pp.147-148, 150).`,
    fonte: "LB p. 150" }),
  "senju:daijurin": (x) => P({ ataque: "cd", completa: true, area: true,
    danoBase: 2 * nv(x) + 1,
    nota: `Daijurin = Raio: dano base ${2 * nv(x) + 1} (2 por nível usado +1 Mokuton) nos atingidos no fluxo CD; estacas do braço/chão/árvore próxima, sempre em linha sem contornar cobertura; Raio não se defende com Bloqueio salvo arma especial; evolução Raio Nv5/Nv8 escolhida segue o efeito (LB p.178, Raio p.95).`,
    fonte: "LB p. 178" }),
  "uchiha:amaterasu": (x) => P({
    danoFixo: 2 * Math.min(10, atr(x, "katon")),
    tick: { danoFixo: 4, turnos: null, cumulativo: true },
    nota: "Amaterasu (padrão, 10 chakra, 2 visão, sem selos, alcance 9m/máx. 10m no campo de visão, vantagem elemental contra todos os elementos): LM declarado pela mesa → dano fixo imediato 2×nível de Katon do usuário e tick 4 fixo no início do turno da vítima enquanto em contato, cumulativo por uso, ignorando durezas; sem defesa permitida é sucesso automático — Esquiva só acelerado/super acelerado/Agilidade>Percepção do usuário/Desaparecer Hiraishin, Evadir só cobertura ou sair do alcance, Antecipar só Desaparecer, preparada p/ cobertura/camuflagem total exige Ocultismo 16 ou Cultura 18 + LM; concentração: 2 visão no 1º turno e 1/turno seguinte, desprevenido, atacado interrompe, acerto no início de cada turno (manutenção do executor); chamas permanentes até selar/consumir — extinguir/selar remove o AE (R3, Ricardo 2026-12-26) (LB p.187).",
    fonte: "LB p. 187" }),
  "uchiha:tsukuyomi": (x) => P({ completa: true,
    resistencia: R("int", 11 + atr(x, "inteligencia"), "Inteligência"),
    condicoes: [c("exausto")], condicoesSucesso: [c("fatigado")],
    permanenteIntDelta: -4,
    nota: "Tsukuyomi Torturador (padrão, 10 chakra, 2 visão, 9m, sem selos, repetível no mesmo alvo na cena): Inteligência Dif 11+Int do usuário (Ilusão Profunda inclusa) — falha exausto até curar, sucesso fatigado (volta a exausto no fim da cena — mesa); em qualquer resultado -4 Inteligência permanente (AE, removível só por Iryou Ninjutsu 9/mestre), coma (inconsciente) se Int chegar a 0; a partir do 2º dia exaustão pode cair p/ fatigado com resistência diária sem esforço físico; Resistência Sharingan: alvo com Sandan testa com Dif −2 e, se passar, sem penalidade nenhuma, Mangekyou Dif −2 adicional (alvo declarado pela mesa, plano não reduz sozinho); Modo Mensageiro: 1 de visão, conversa sem penalidades ao alvo (sem plano, mesa) (R4, Ricardo 2026-12-26) (LB p.191).",
    fonte: "LB p. 191" }),
  // P3 débito sem plano (2026-12-27): livro fecha número, acerto/
  // contato/agarrar declarados pela mesa = parcial honesto.
  "nintaijutsu:elbow": (x) => P({ ataque: "cc",
    resistencia: R("vig", difNintai(x, 2), "Vigor"),
    nota: `Elbow: atingido testa Vigor Dif padrão+2 ou arremessado ${5 + atr(x, "forca")}m sem cair${nv(x) >= 5 ? `; Nv5 mesmo passando afasta ${Math.ceil((5 + atr(x, "forca")) / 2)}m` : ""} (empurrão cena) (H1 p.63).`,
    fonte: "H1 p. 63" }),
  "nintaijutsu:lariat": (x) => P({ ataque: "cc", completa: true, danoBase: danoNintai(x) + 1,
    nota: "Lariat: dano comum+1 nos atingidos declarados; após o ataque corre +5m ou não pode usar; Nv8 +1/5m antes do ataque máx.+3 é distância da cena, não somado (H1 p.63).",
    fonte: "H1 p. 63" }),
  "nintaijutsu:lingerBomb": (x) => P({ danoBase: nv(x) + atr(x, "forca"),
    nota: "Linger Bomb: Agarrar bem-sucedido declarado -> dano nível+Força integral, sem bônus de dano de qualquer tipo (H1 p.64).",
    fonte: "H1 p. 64" }),
  "kaguya:sawarabiNoMai": (x) => P({ ataque: "cd", area: true,
    danoBase: atr(x, "vigor"),
    resistencia: atr(x, "vigor") >= 18
      ? R("prontidao", 9 + atr(x, "vigor"), "Prontidão") : null,
    condicoes: atr(x, "vigor") >= 18 ? [c("desprevenido", 1)] : [],
    nota: `Sawarabi no Mai: lanças dano base = Vigor, dureza ${2 * atr(x, "vigor")}, Dif dos testes 9+Vigor; Vigor 18+ = Lança Nv9 (Prontidão ou desprevenido) (H1 p.17; LB p.99).`,
    fonte: "H1 p. 17" }),
  "kibakuNendo:nendoBunshinVolatil": (x) => P({ area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Nendo Bunshin Volátil explodiu: dano padrão Kibaku Nendo nos marcados na área que falharam (mesa declara gatilho/defesa); por faísca CD do criador, por técnica acerto automático com dano da técnica pela metade (H2 p.77-80).",
    fonte: "H2 p. 77-80" }),
  "rinnegan:ningendo": (x) => P({
    resistencia: R("esp", 9 + atr(x, "concentracao"), "Espírito"),
    danoFixo: atr(x, "concentracao"),
    nota: "Ningendō: só indefeso, concentração; Espírito Dif 9+Concentração/turno, dano fixo = Concentração/turno; 4º turno Vigor Dif 9 ou morte e fato específico — turnos/morte são da cena (H1 p.68).",
    fonte: "H1 p. 68" }),
  "rinnegan:gedoNarakaMaior": (x) => P({
    curaVitalidade: Math.min(atr(x, "espirito"),
      3 * Math.max(0, Math.trunc(Number(x.custoChakra)) || 0)),
    nota: "Naraka Maior: corpo reanimado marcado recupera 3 Vitalidade por chakra pago, máx. Espírito; manter na boca por concentração repete por turno (H1 p.75).",
    fonte: "H1 p. 75" }),
  "choujuGiga:desenhosRastreadores": (x) => P({ area: true,
    resistencia: nv(x) >= 7 ? null
      : R("furtividade", difPadrao(x), "Furtividade"),
    nota: `Desenhos Rastreadores: até Arte desenhos, alcance ${nv(x) >= 7 ? 50 : 20}m, varredura ${nv(x) >= 7 ? 2 : 5} rodadas; escondido testa Furtividade Dif comum ou encontrado${nv(x) >= 7 ? " (Nv7 sem direito ao teste)" : ""}; usuário desprevenido ao conectar a visão (H2 pp.25-26).`,
    fonte: "H2 pp. 25-26" }),
  "shouton:cristalizacao": (x) => P({ ajusteGrau: 1, completa: true,
    nota: "Cristalização: ação livre, 4 chakra, +1 grau de dano (máx. Grau 4) na técnica Shouton com teste de acerto que atingir alvo que sofreu Congelamento na rodada anterior — armada no HUD e consumida no cálculo de dano do ataque (H2 p.123-124; decisão Ricardo 2026-12-27).",
    fonte: "H2 p. 123-124" }),
  // Lote LB 2026-12-27 — restritos sem plano (47): núcleo fechado,
  // cena honesta no resto. Dif padrão LB p.91 onde o texto manda testar.
  "yamanaka:shintenshin": (x) => P({ condicoes: [c("controlado")],
    condicoesUsuario: ["indefeso"],
    nota: `Shintenshin: controle total por 1 dia/nível (alcance ${5 + atr(x, "inteligencia")}m, até 100x p/ o corpo); alvo livre/fascinado testa Agi/Prontidão como reação Dif ${difYamanaka(x, -3)} (padrão-3) ou a mente se perde e o usuário fica inconsciente até o próximo turno; vítima testa Int Dif ${difYamanaka(x)} no 2º turno p/ expulsar (capanga/animal irracional não testa; inconsciente só ao despertar); ação contrária à natureza dá novo teste Dif ${difYamanaka(x, -2)}, 3 testes forçados cancelam; corpo do usuário indefeso, dano no controlado reflete como mental sem dureza/Duro de Matar (cena) (LB p.196-198).`,
    fonte: "LB p. 196-198" }),
  "yamanaka:shindenshin": (x) => P({ area: true,
    resistencia: R("int", difYamanaka(x), "Inteligência"),
    nota: `Shindenshin: contato telepático com até ${nv(x)} alvo(s) (alcance ${10 + 2 * atr(x, "inteligencia")}m, concentração, máx. 1 cena); quem não quer testa Int Dif ${difYamanaka(x)} ou recebe (capanga falha sempre); Sensor de Mentes é sentido próprio (LB p.196, 199).`,
    fonte: "LB p. 199" }),
  "yamanaka:shintenBunshin": (x) => P({ area: true,
    condicoes: [c("controlado")], condicoesUsuario: ["indefeso"],
    nota: `Shinten Bunshin: 2 corpos inanimados/animais controlados por ${10 * nv(x)} min, usuário indefeso; ações dos corpos são da cena (LB p.199-200).`,
    fonte: "LB p. 199-200" }),
  "yamanaka:shinranshin": (x) => P({ completa: true, area: nv(x) >= 8,
    resistencia: R("int", difYamanaka(x), "Inteligência"),
    condicoes: [c("controlado")], concentracaoUsuario: true,
    vinculoUsuario: true,
    nota: `Shinranshin: Int Dif ${difYamanaka(x)} (capanga falha sempre) ou corpo controlado sob concentração do usuário (sem penalidade de mente fora do corpo; Nv8 até 3 alvos, dano deles metade com 2+); ações da vítima no fim do turno do Yamanaka são da cena (LB p.200).`,
    fonte: "LB p. 200" }),
  "yamanaka:shintenKugutsuJuin": () => P({ condicoes: [c("controlado")],
    condicoesUsuario: ["indefeso"], concentracaoUsuario: true,
    nota: "Shinten Kugutsu Juin: boneco acertou/sofreu dano (mesa declara) -> mente da vítima no boneco sem teste, usuário no corpo dela, concentração; boneco precisões -3, dureza 0, absorção 35 (LB p.200-201).",
    fonte: "LB p. 200-201" }),
  "nara:kageManeShuriken": (x) => P({ ataque: "cd", condicoes: [c("indefeso", 2)],
    concentracaoUsuario: true, vinculoUsuario: true,
    escapeNara: escapeNara(x),
    nota: "Kage Mane Shuriken: parcial de preparação (+ sacar) transfere o Mane p/ arma projétil de material especial condutor de chakra (ex.: Aian Nakkuru), arremesso padrão na sombra provado no fluxo CD (-2 Esquiva/Antecipar se não sabia a intenção) -> paralisado como Shibari, concentração máx.2 turnos; Mane no mesmo alvo vira ação livre pagando custo (LB p.170-171).",
    fonte: "LB p. 170-171" }),
  "nara:kageyose": (x) => P({ ataque: "cd", area: true, condicoes: [c("impedido")],
    concentracaoUsuario: true, escapeNara: escapeNara(x),
    nota: `Kageyose: máx.${2 * nv(x)} filamentos (2/nível usado) segurando/apanhando objetos pequenos; reunir todos num ponto = ação padrão; lançar projétil apanhado usa precisão CD. Algema de Sombra = Algemar Nv6 (1 alvo/2 filamentos), dureza ${nv(x) + Math.ceil(atr(x, "inteligencia") / 2)} (nível+½Int), libertar Dif do Kage Mane (LB p.171-172).`,
    fonte: "LB p. 171-172" }),
  "nara:kageNui": (x) => P({ ataque: "cd", area: true, danoBase: 1,
    nota: `Kage Nui: máx.${2 * nv(x)} agulhas (quantidade do Kageyose), cada agulha 1 de dano base nos atingidos no fluxo, alcance/regras do Mane sem ser técnica lenta; Costurar completa grau3+ -> impedido sustentado (Algemar), repetir no mesmo alvo qualquer grau -> paralisado concentração, sem Escapar (mesa declara grau); ao se livrar, livre de todas as condições mesmo com uso duplo (LB p.172).`,
    fonte: "LB p. 172" }),
  "senju:nittenSuishu": () => P({ condicoes: [c("inconsciente")],
    concentracaoUsuario: true,
    nota: "Nitten Suishu: padrão (manobra Preparar), alcance médio 10+2/Espírito, concentração — dez pilares suprimem o chakra bijuu; no fim da rodada Jinchuuriki desativado e inconsciente 10 min. Segue Selar Chakra: só inferior ao seu Mokuton (Nv9 igual ou inferior), fora de controle, sem acerto, Espírito Dif 7 + 2x nível Jinchuuriki do alvo, falha paga novamente o custo (mesa declara alvo/rodada) (LB p.179).",
    fonte: "LB p. 179" }),
  // Flechas Nv9: 9 projéteis, 2 de dano base cada, bônus 1x por
  // alvo (LB p.96) — aqui +1 Mokuton e +1 Potencializar via
  // Maximizar; distribuição dos projéteis e bônus Senjutsu à
  // escolha são da mesa. 5 é Chakra Senjutsu, não chakra comum.
  "senju:senpouShinSusenju": () => P({ ataque: "cd", area: true,
    danoBase: 4,
    nota: "Shin Susenju (só PdM, Senjutsu 13/Mokuton 13/Maximizar): Modo Eremita ativo + Golem Nv10, gastando 5 pontos de Chakra Senjutsu (não chakra comum) o golem vira tamanho incrível e usa Flechas Nv9 — 9 projéteis, dano base 4 por projétil atingido (2 +1 Mokuton +1 Potencializar do Maximizar, bônus 1x por alvo; área/alcance dobrados pelo Maximizar; bônus de Chakra Senjutsu à escolha é da mesa; refazer defesa Nv9 causa dano integral). Distribuir os 9 projéteis entre alvos é da cena (LB p.179).",
    fonte: "LB p. 179" }),
  "uchiha:hipnoseSharingan": (x) => P({ completa: true,
    resistencia: R("int", 8 + atr(x, "inteligencia"), "Inteligência"),
    condicoes: [c("controlado")],
    nota: "Hipnose Sharingan (5 chakra, 9m, 1 criatura, sem selos; regras Magen, Dif 8+Int com Ilusão Profunda inclusa): falhou na Inteligência, efeito escolhido — Conseguir Informação (1 rodada, contínua, transe responde), Alterar Atitude (1 rodada, contínua, só capanga, qualquer escala), Nocautear (padrão, instantânea, só capanga), Paralisar (requer Int 10, padrão, contínua, como Magen Paralisar no nível máximo da campanha, custo de chakra correspondente ao nível do efeito além dos 5), Controlar Mente (padrão, contínua, só capanga), Controlar Bijuu (padrão, permanente, só PdM, Kuchiyose Comum), Roubar Técnica (completa, instantânea, alvo desprevenido, +chakra do jutsu roubado), Falsa Morte (movimento, instantânea, sem resistência/testes, escapa pelo deslocamento, 1 vez por cena), Sobrepor Genjutsu (padrão, instantânea, como Kai à distância com teste de Inteligência); núcleo controlado, escolha/cena da mesa (LB pp.186-187).",
    fonte: "LB p. 186" }),
  "uchiha:kamui": (x) => P({ danoFixo: atr(x, "espirito"),
    sangrando: 5, condicoes: [c("amputado")],
    nota: "Kamui Abdução Ofensiva (padrão + concentração, 10 chakra, 2 visão, 18m; LM no fim de cada turno do usuário, 3 acertos consecutivos ou não ou 1 crítico; sair do alcance ou bloquear a visão descarta os acertos; a 1m sem penalidade): acerto declarado pela mesa -> dano fixo = Espírito, amputa braço à escolha, sangrando x5; amputado sem arma de duas mãos/selos salvo Mestre dos Selos + Prestidigitação 14 (LB p.190). Subações/custos no executor próprio.",
    fonte: "LB p. 190" }),
  "akimichi:nikudanHariSensha": (x) => derrubarCC(x, "LB p. 152"),
  "aburame:mushiBunshin": () => P({
    nota: "Mushi Bunshin: clone drena chakra = insetos nele ao atacar/ser atacado desarmado (quantidade da cena, teto metade dos kikaichuus); clone é ator da cena (LB p.148-149).",
    fonte: "LB p. 148-149" })

};
// Fatigado resto da cena só nos 64/128 pontos; os 32 pontos
// só atordoam (LB pp.161-162).
function hakke(x, porGolpe, fatiga = true) {
  return P({ drenoChakra: 3 * porGolpe,
    resistencia: R("vig", 7 + 2 * nv(x), "Vigor"),
    condicoes: [c("atordoado", 1), ...(fatiga ? [c("fatigado")] : [])],
    nota: `Hakke: 3 golpes bem-sucedidos declarados pela mesa → vítima perde ${3 * porGolpe} de chakra (${porGolpe}/golpe) e testa Vigor Dif 7+2×nível de Juuken ou atordoado até fim do próximo turno${fatiga ? " + fatigado resto da cena" : ""} (LB p.161-162).`,
    fonte: "LB p. 161-162" });
}
function derrubarCC(x, fonte, extra = {}) {
  return P({ ataque: "cc", completa: true,
    resistencia: R("vig", 2 + atr(x, "cc"), "Vigor"),
    condicoes: [c("caido")],
    nota: `Atropelar/investida: atingido testa Vigor Dif 2+CC ou derrubado (${fonte}).`,
    ...(extra.danoBase > 0 ? { danoMesmoResistindo: true } : {}),
    fonte, ...extra });
}
// Nível do poder comprado (escala/bônus do livro falam do poder,
// não do nível usado da técnica): teto 10 como nv().
const nivelPoder = (x) => Math.min(10, Math.max(1,
  Math.trunc(Number(x?.comprado)) || nv(x)));
// Garras Shikakyu: (Força ÷ 2) p/ cima (LB p.26) + dano de arma
// pela escala do poder (LB p.165, helper em config.mjs).
const danoGarrasShikakyu = (x) =>
  Math.ceil(atr(x, "forca") / 2) + danoArmaShikakyu(nivelPoder(x));
function danoArea(x, fonte) {
  return P({ area: true, ataque: "cd", completa: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2) + 2,
    nota: `Explosão Bakuton: dano nível do poder+½Espírito+2 nos marcados atingidos no fluxo (metade na área é do fluxo) (${fonte}).`,
    fonte });
}
/** Cristalização (H2 p.123-124; Ricardo 2026-12-27): armada
 * antes, consumida só no acerto de técnica Shouton com teste de
 * acerto contra quem sofreu Congelamento na rodada anterior. */
export function cristalizacaoElegivel({ armada = false, poderId = "",
  testeAcerto = false, congelamentoRodada = null,
  rodadaAtual = null, combatIdAtual = null } = {}) {
  // P1-4: só carimbo {combatId, round} do mesmo combate vale
  // (rodada+1 de combate novo não é a rodada seguinte; número
  // legado sem combatId é justamente o risco — não vale).
  const carimbo = congelamentoRodada
    && typeof congelamentoRodada === "object"
    ? congelamentoRodada : null;
  const rodadaCongelamento = carimbo?.round ?? null;
  return armada === true && poderId === "shouton"
    && testeAcerto === true
    && Number.isInteger(rodadaCongelamento)
    && Number.isInteger(rodadaAtual)
    && rodadaAtual === rodadaCongelamento + 1
    && !!carimbo?.combatId && carimbo.combatId === combatIdAtual;
}
export function grauComCristalizacao(grau) {
  // P1-4: +1 com teto Grau 4, mas nunca REDUZ grau já maior
  // (5 por ajuste/piso virava 4; 4.5 truncava).
  const g = Math.max(0, Math.min(5, Number(grau) || 0));
  return Math.max(g, Math.min(4, Math.floor(g) + 1));
}
/** Conexão-Boneco (H2 p.46-47): todo dano ao boneco vai integral
 * à vítima (ignora Dureza de Corpo dela); absorção é a vida do
 * boneco — zerou, quebrou e o ritual encerra. */
export function danoBonecoJashin({ dano = 0, absorcaoAtual = 0 } = {}) {
  const d = Math.max(0, Math.trunc(Number(dano)) || 0);
  const absorcaoRestante = Math.max(0,
    (Math.trunc(Number(absorcaoAtual)) || 0) - d);
  return { danoVitima: d, absorcaoRestante,
    quebrado: d > 0 && absorcaoRestante <= 0 };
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
  vinculoDano: false, danoArmaDesarmado: 0,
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
    nota: `Aceleração-Vapor sustentada: acelerado, sem penalidade de armadura pesada${nv(x) >= 8 ? "; Nv8 +3 Agilidade somado em testes/deslocamento" : ""} (GAS p.103-105). Custo não muda (R6).`,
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
    condicoesUsuario: ["desprevenido"], custoChakra: 2,
    alcanceMetros: typeof x?.rastrear === "number"
      && Number.isFinite(x.rastrear)
      ? 50 * Math.max(0, Math.trunc(x.rastrear)) : null,
    nota: "Esfera de Cristal concentração custo 2: observa à distância criatura de assinatura conhecida (50m/nível de Rastrear), desprevenido enquanto usa (H2 p.125).",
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
  "hyuuga:juukenNv1": (x) => B({
    nota: `Juuken postura contínua custo 0: golpes com as mãos letal, dano base ½Destreza + dano de arma ${nv(x) >= 6 ? 4 : nv(x) === 5 ? 3 : nv(x) === 4 ? 2 : 1}, aceita aptidão de manobra (LB p.159).`,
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
    // Segue Barreira (LB p.149): dureza comum com Lidar no lugar
    // do Espírito (p.147-148); Nv6 redoma total, Nv9 dureza +2
    // (evolução da Barreira, LB p.98).
    durezaImaginaria: nv(x) + Math.ceil(lidarKikai(x) / 2)
      + (nv(x) >= 9 ? 2 : 0),
    nota: `Mushi Kame = Barreira Ninpou: dureza comum do poder (Lidar com Animais no lugar do Espírito) ao redor do usuário${nv(x) >= 6 ? "; redoma total sem aberturas (Barreira Nv6)" : ""}${nv(x) >= 9 ? "; dureza +2 (Barreira Nv9)" : ""} (LB pp.98, 147-149).`,
    fonte: "LB p. 149" }),
  "bakuton:bakushou": (x) => B({ completa: true, expiraFimTurno: true,
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Bakushou: barreira dureza nível do poder+½Espírito, Defender com Técnica usando CC c/ Bakuton (H2 p.20-21).",
    fonte: "H2 p. 20-21" }),
  // Shouton (H2 p.124): +2 dureza em toda criação entra no
  // comum; +1 Dif de resistência nos testes dos alvos.
  "shouton:prisma": (x) => dur(B({
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2) + 2,
    barreiraRegenerativaVezes: 2, custoBaseChakra: 7,
    nota: "Prisma concentração = Barreira (dureza comum Shouton, Regenerativa até 2× no mesmo prisma); 1×/turno livre ataque Canhão da ponta, custo 7+ataques — ataque é da cena (H2 pp.124-125).",
    fonte: "H2 p. 125" }), "concentracao", nv(x)),
  "shouton:aprimorarTecnica": (x) => dur(B({
    pilares: 5,
    durezaPilar: nv(x) + Math.ceil(atr(x, "espirito") / 2) + 2,
    nota: "Aprimorar Técnica sustentada: 5 pilares de dureza comum Shouton delimitam círculo de tamanho comum; técnica do usuário e de criaturas amistosas/prestativas na área ganha Técnica Poderosa + 1 melhoramento de Potencializar à escolha do jogador, enquanto os pilares estiverem intactos — área/escolha são da cena; custo de chakra não consta no bloco (H2 pp.124-125).",
    fonte: "H2 p. 125" }), "sustentada", nv(x)),
  "shouton:labirinto": (x) => dur(B({ completa: true,
    camuflagemAlem1m: "total", camuflagemAte1m: "total",
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2) + 2 + 3,
    difNavegar: difPadrao(x, 1), difByakugan: difPadrao(x, 1),
    sucessosParaSair: 2,
    nota: `Labirinto sustentado: domo meia-esfera de diâmetro comum, dureza comum+3 (comum Shouton já com +2), camuflagem total dentro (clones de cristal inclusos); Byakugan Percepção Dif ${difPadrao(x, 1)} nega a camuflagem até o fim do turno; preso navega com ação completa/turno + Rastrear Dif ${difPadrao(x, 1)} (2 sucessos ou 1 crítico sai) ou quebra toda a dureza — navegação é da cena; custo de chakra não consta no bloco (H2 pp.124,126).`,
    fonte: "H2 p. 126" }), "sustentada", nv(x)),
  "shouton:suishouBunshin": (x) => B({ duracaoTipo: "continua",
    custoChakraPorClone: 1,
    vitalidadeClone: typeof x?.vitalidade === "number"
      && Number.isFinite(x.vitalidade)
      ? Math.ceil(Math.max(0, x.vitalidade) / 5) : null,
    nota: "Suishou Bunshin contínuo custo 1/clone: Vitalidade do clone = 1/5 da do usuário (p/ cima, LB p.27), funde com cristais como Imergir (Doton), só Rinnegan/Byakugan diferenciam do usuário — clone é ator da cena (H2 pp.126-127).",
    fonte: "H2 p. 126-127" }),
  "senju:mokujoheki": (x) => B({ completa: true,
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: `Mokujoheki = Barreira de madeira (sólida, permanente) de metade do tamanho comum, dureza comum ${nv(x) + Math.ceil(atr(x, "espirito") / 2)} (nível usado +½Espírito; +2 se Barreira Nv9 escolhida); movimento, na defensiva exige Ler Movimento (Barreira: LM +2, custo antes do teste); destruída, excedente no usuário (LB p.179, Barreira pp.97-98).`,
    fonte: "LB p. 179" }),
  "senju:shichuro": (x) => B({
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: `Shichuro: prisão de pilares de madeira contínua, alcance médio 10+2/Espírito, parâmetros da Barreira Nv6 do Ninpou (largura/altura/comprimento e dureza comum ${nv(x) + Math.ceil(atr(x, "espirito") / 2)}; enjaular da Barreira Nv6 é padrão CD -2 — cena declara quem ficou preso) (LB p.180).`,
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
  // Chave não é arma: sem criaArma (criava "Arma Criada Mediana").
  "senju:aikagi": () => B({ completa: true,
    nota: "Aikagi: chave de madeira crescida do dedo indicador e moldada na fechadura p/ destrancar (padrão, pessoal, instantânea, custo 1; abrir é da cena) (LB p.178).",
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
  // R17: pool é a absorção (dureza zero), não dureza comum —
  // forma inicial incompleta 2xEsp; completo 3xEsp (LB p.192).
  "uchiha:susanoo": (x) => dur(B({
    durezaImaginaria: 2 * atr(x, "espirito"),
    absorcaoIncompleto: 2 * atr(x, "espirito"),
    absorcaoCompleto: 3 * atr(x, "espirito"),
    nota: `Susanoo sustentado (10 chakra, visão 2 +1 por turno adicional, sem selos): barreira de chakra dureza zero, absorção ${2 * atr(x, "espirito")} incompleto / ${3 * atr(x, "espirito")} completo (2x/3x Espírito); absorção em 10 ou menos restaura tudo com ação de movimento, evoluir/regressar ajusta ±Espírito (executor/cena); evolução 4 turnos (costelas+braço, esqueleto, musculatura/pele, armadura completa), conjurar incompleto e evoluir são parciais, regressar livre; dentro move/levita, outros entram/saem, completo intocável salvo destruir a barreira/técnica, incompleto pode ser puxado p/ fora; tamanho Imenso sem bônus de Vigor; armas de chakra do completo pesadas, 1 ataque/padrão, dano base Espírito; incompleto usa técnicas à distância, completo só as que não partem dele; Forma Perfeita (Int ou Espírito 18): pernas/asas, Voo 18, Colossal (LB pp.192-193).`,
    fonte: "LB pp. 192-193" }), "sustentada", nv(x)),
  "inuzuka:sotorou": () => B({
    nota: "Sotorou contínuo 3 chakra/turno: fusão c/ companheiro, única criatura (inclusive contra ataques mentais), ficha do usuário tamanho Enorme (bônus/penalidades do tamanho); danos na Vitalidade e custos de Chakra retirados do Inuzuka; Golpear básico ou agarrando gera ataque corporal extra no mesmo alvo com metade do dano base normal, sem manobras/aptidões (LB p.166-167).",
    fonte: "LB p. 166-167" }),
  "inuzuka:santorou": () => B({
    nota: "Santorou contínuo 4 chakra/turno: fusão usuário+companheiro+clone (matilha pode entrar no lugar do clone), única criatura (inclusive contra ataques mentais), ficha do usuário tamanho Imenso (bônus/penalidades do tamanho); danos na Vitalidade e custos de Chakra retirados do Inuzuka; Golpear básico ou agarrando gera ataque corporal extra no mesmo alvo com metade do dano base normal, sem manobras/aptidões (LB p.167).",
    fonte: "LB p. 167" }),
  "aburame:senro": () => B({
    nota: "Senro contínuo: inseto fêmea no alvo (toque c/ defesa declarada), macho rastreia o odor até 50m com deslocamento em voo de 15m (LB p.150).",
    fonte: "LB p. 150" }),
  "senju:transmissor": () => B({
    nota: "Transmissor contínuo: clone se desfaz em sementes (implantar na roupa ou fazer ingerir); só o usuário detecta as transmissões, regras da aptidão Sensor só p/ quem carrega a semente (LB p.176).",
    fonte: "LB p. 176" }),
  "senju:soushinki": () => B({
    nota: "Soushinki contínuo custo 2: clone se desfaz em sementes (implantar na roupa ou fazer ingerir); só o usuário detecta, regras de Sensor só p/ quem carrega a semente (LB p.180).",
    fonte: "LB p. 180" }),
  "gorudogumo:kumoSoukei": () => B({
    nota: "Kumo Soukei: teia detecta aproximação/toque na área, mesmo dormindo (H2 p.37).",
    fonte: "H2 p. 37" }),
  "jiton2:areiaDeFerroVenenosa": () => B({
    nota: "Areia de Ferro Venenosa: 2 doses/compartimento, 2 min/compartimento, 1 mês, um veneno por vez; 3 compartimentos = Manto envenena contato. Veneno é o estruturado do GAS (Venefício, GAS p.51-86) escolhido na ficha — categoria não consta aqui, mesa aplica o veneno gravado (H2 p.65-69).",
    fonte: "H2 p. 65-69" }),
  "jashin:conexaoCorpo": () => dur(B({ vinculoDano: true, vinculoTipo: "corpo", completa: true,
    nota: "Conexão-Corpo sustentada: todo dano ao usuário também vai à vítima do ritual ignorando Dureza de Corpo; círculo/sangue/saída do círculo são da cena (H2 pp.45-46).",
    fonte: "H2 p. 45-46" }), "sustentada", 1),
  "jashin:conexaoBoneco": (x) => dur(B({ vinculoDano: true,
    vinculoTipo: "boneco", completa: true,
    bonecoAbsorcaoMax: 3 * atr(x, "mecanismos"),
    bonecoAbsorcaoAtual: 3 * atr(x, "mecanismos"),
    nota: `Conexão-Boneco sustentada: dano ao boneco também vai integral à vítima ignorando Dureza de Corpo; absorção do boneco = Mecanismos x3 = ${3 * atr(x, "mecanismos")}, círculo/sangue da cena (H2 p.46-47; decisão Ricardo 2026-12-27).`,
    fonte: "H2 p. 46-47" }), "sustentada", 1),
  "nintaijutsu:forcaBruta": (x) => B({
    danoArmaDesarmado: atr(x, "forca") >= 12 ? 4
      : atr(x, "forca") >= 10 ? 3 : atr(x, "forca") >= 8 ? 2 : 1,
    nota: "Força Bruta: benefícios do Punho de Ferro no ataque (dano de arma desarmado pela Força, letal/não-letal à escolha), sem dano comum; aceita bônus de dano e aptidão de manobra (H1 p.62; LB p.58-60).",
    fonte: "H1 p. 62" }),
  "kaguya:sawarabiNoMai": (x) => B({
    durezaImaginaria: 2 * atr(x, "vigor"),
    nota: `Sawarabi no Mai: lanças dureza ${2 * atr(x, "vigor")} (2xVigor), área diâmetro = Vigor; usuário move dentro das lanças como Imergir Nv4 (H1 p.17).`,
    fonte: "H1 p. 17" }),
  "senju:golem": (x) => dur(B({
    nota: `Golem contínuo concentração: mesmos atributos (Força=Espírito ${atr(x, "espirito")}, modificadores de tamanho em Força/Vigor normais), ${nv(x) >= 10 ? "Colossal, ataques corporais comuns com Selar Chakra grátis" : "Imenso"}, dureza 0, metade da Vitalidade do usuário; Habilidades de Combate iguais (Especialista/Maestria/Reflexos/Intuição/Acuidade), perícias 0, ataque corporal = dano comum do poder. Parceiro controlado diretamente (sem passar instruções), sem mente (imune a genjutsu); sem concentração fica imóvel como objeto, concentração não conta p/ divisão de dano de parceiros, 1 golem/cena; ações próprias e técnicas Mokuton pelo golem (ações dele), nenhuma outra técnica/aptidão; Senjutsu aplica bônus exceto energia, sem acumular com tamanho; curar até metade da Vit total dele = movimento + metade do custo; ator da cena (LB p.177).`,
    fonte: "LB p. 177" }), "concentracao", nv(x)),
  "senju:mokujin": (x) => dur(B({
    nota: `Mokujin contínuo concentração: segue regras do Golem (Força=Espírito ${atr(x, "espirito")}, ${nv(x) >= 10 ? "Colossal + Selar Chakra grátis nos ataques corporais" : "Imenso"}, dureza 0, metade da Vit, parceiro direto sem mente/genjutsu, 1/cena; avatar de madeira, ator da cena) (LB p.179).`,
    fonte: "LB p. 179" }), "concentracao", nv(x)),
  "senju:mokuBunshin": (x) => B({
    custoChakraPorClone: 1,
    vitalidadeClone: typeof x?.vitalidade === "number"
      && Number.isFinite(x.vitalidade)
      ? Math.ceil(Math.max(0, x.vitalidade) / 5) : null,
    nota: "Moku Bunshin contínuo 1 chakra/clone: Vitalidade 1/5 da Vit do usuário (p/ cima), telepatia, funde com árvores/plantas (Imergir Nv2 Doton grátis, sem custo); só Rinnegan original (não transplantado) diferencia do usuário. Clone Verdadeiro: 1 único capaz de jutsus básicos/poderes/aptidões incl. Mokuton (não outro restrito), Imergir Nv4 pagando custo normal, custos retirados do personagem; ator da cena (LB p.178).",
    fonte: "LB p. 178" }),
  "uchiha:mimicaSharingan": (x) => B({
    nota: `Mímica Sharingan (custo zero, exceto Anular): analisar é completa sem teste, anunciada ao usar, em qualquer turno; reutilizar 1 semana, limite ${Math.min(5, Math.floor(atr(x, "inteligencia") / 4))} técnica(s) (1/4 Int completos, máx.5, esquecer outra ao lotar), parâmetros do momento da cópia sem bonificação de aptidão/poder restrito; 1 memorizada fora do limite e sem prazo, permanente por 2 pontos de poder como aptidão (não serve de pré-requisito; NC 8+ inicial pode começar com 1 memorizada e permanentes a critério do Mestre); Anular Técnica sem contra-técnica, pagando o custo do adversário; só efeito de poder/aptidão shinobi/manobra ou Nível 1 de poder comum, nível mais baixo possível, nunca Hijutsu ou de Clã, dentro do Limite de Poder e com pré-requisitos atendidos, afinidade dos 5 básicos mesmo sem possuir; Novo Elemento: +1 afinidade elemental — técnica copiada é escolha da cena (LB pp.185-186).`,
    fonte: "LB p. 185" }),
  "inuzuka:juujinBunshin": () => B({
    nota: "Juujin Bunshin contínuo toque: companheiro vira cópia do usuário (tamanho/atributos/habilidades/perícias dele, Vit/Chakra do animal, ainda Parceiro; itens copiados mas explosivos, efeitos especiais de armas especiais e itens dependentes de chakra não podem ser usados); cancela livre, inconsciente ou >metade Vit cancela e não repete na cena; vários companheiros pagando o custo por cada um; ator da cena (LB p.165-166).",
    fonte: "LB p. 165-166" }),
  "aburame:mushiBunshin": () => B({
    nota: "Mushi Bunshin contínuo 1 chakra/clone: drena chakra = insetos no clone em contato corporal; quantidade/ator da cena (LB p.148-149).",
    fonte: "LB p. 148-149" }),
  "aburame:interferencia": (x) => dur(B({
    // Área: círculo 30m + 3m/Lidar de diâmetro, alcance 1m,
    // 1 kikaichuu espalhado (LB p.148); Dif comum com Lidar.
    alcanceMetros: 1, areaDiametroMetros: 30 + 3 * lidarKikai(x),
    nota: `Interferência sustentada: círculo de ${30 + 3 * lidarKikai(x)}m de diâmetro (30+3xLidar com Animais), alcance 1m; Sensor na área testa Rastrear Dif comum ${difKikai(x)} ou assinaturas indistinguíveis (LB p.148).`,
    fonte: "LB p. 148" }), "sustentada", nv(x))
};
export function planoBuffRestrito(origemId, efeitoId, ctx = {}) {
  const fn = BUFF[`${origemId}:${efeitoId}`];
  if (!fn) return null;
  return { efeitoId, origemId, nivelUsado: nv(ctx), ...fn(ctx ?? {}) };
}

/** P1 (2026-12-27): seletores de passiva com consumidor no plano.
 * difResistencia delta soma na Dif rolada (Peso do Ouro H2 p.63-64,
 * Sacrifício H2 p.17, Souma H2 p.128-129, Bastão H2 p.136);
 * gatilhos ganham Dif calculada (padrão-2 ou absoluta do livro);
 * danoFixo soma onde já há dano fixo. Valor forjado preso em faixa. */
export function ajustarPlanoComPassivas(plano, passivas = {}, ctx = {}) {
  if (!plano) return plano;
  const totais = passivas?.totais ?? {};
  const faixa = (v, min, max) => typeof v === "number" && Number.isFinite(v)
    ? Math.min(max, Math.max(min, Math.trunc(v))) : 0;
  const delta = faixa(totais.difResistencia, -5, 5);
  const p = { ...plano,
    resistencia: plano.resistencia ? { ...plano.resistencia,
      dif: plano.resistencia.dif + delta } : plano.resistencia,
    tick: plano.tick ? { ...plano.tick,
      resistencia: plano.tick.resistencia
        ? { ...plano.tick.resistencia,
          dif: plano.tick.resistencia.dif + delta }
        : plano.tick.resistencia } : plano.tick,
    sufocamento: plano.sufocamento ? { ...plano.sufocamento,
      dif: plano.sufocamento.dif + delta } : plano.sufocamento,
    danoFixo: plano.danoFixo > 0
      ? plano.danoFixo + faixa(totais.danoFixo, 0, 20) : plano.danoFixo,
    gatilhos: (passivas?.gatilhos ?? []).map((g) => ({ ...g,
      ...(g.tipo === "resistencia" ? { dif: g.difAbsoluta
        ?? difPadrao(ctx, g.difDelta ?? 0) } : {}) })) };
  if (delta) p.nota = `${p.nota} Dif ${delta > 0 ? "+" : ""}${delta} das passivas do usuário.`;
  return p;
}
/** Dureza de criação da passiva (Ouro Pegajoso +2 H2 p.33-34,
 * Sawarabi 2xVigor H1 p.17) entra no buff consumido; sem buff do
 * efeito, cria estado mínimo — dureza de item nunca entra aqui. */
export function ajustarBuffComPassivas(buff, passivas = {}, ctx = {}) {
  const dureza = typeof passivas?.totais?.dureza === "number"
    ? Math.min(30, Math.max(0, Math.trunc(passivas.totais.dureza))) : 0;
  if (!dureza) return buff;
  const base = buff ?? { efeitoId: ctx.efeitoId ?? "", origemId: ctx.origemId ?? "",
    nivelUsado: nv(ctx), ...B({}), nota: "", fonte: "" };
  return { ...base,
    durezaImaginaria: (base.durezaImaginaria ?? 0) + dureza,
    nota: `${base.nota} Dureza da criação +${dureza} (passiva do usuário).`.trim() };
}

/** Imunidades do ALVO sobre o plano de consequência (2026-12-28):
 * sub-regras que viviam só em nota ganham consumidor puro — quem
 * aplica (documents) passa as passivas provadas do alvo e o
 * elemento/tipo do ataque; sem prova, nada muda.
 * - Suika (H1 p. 10-12): imune a dano Suiton (secundários ficam)
 *   e a sufocamento de afogamento declarado; metade do dano BASE
 *   Katon/fogo (p/ cima, LB p. 27), dobro do dano base Raiton/
 *   elétrico. Dano fixo não entra: o livro fala dano base.
 * - Sensibilidade Auditiva (H2 p. 48) e surdo (H2 p. 50-51):
 *   imunes a efeito EXCLUSIVO de Ototon — consequência inteira.
 * - Armadura Óssea (H1 p. 15): imune a fraturas (veto; o sistema
 *   não tem condição fratura — preventivo, registrado).
 * - Shuradō (H1 p. 67): com os braços, não flanqueado defendendo
 *   por Bloqueio (veto condicionado à cena declarada).
 * - Transmissão Visual (H1 p. 73-74): sem flanqueio/finta se um
 *   vinculado vê a origem, exceto finta super-acelerada (veto).
 * ctx: {passivasAlvo:[ids], origemId, efeitoId, elemento,
 * tipoDano ("fogo"|"eletrico"|"afogamento"), sufocamentoAfogamento,
 * alvoSurdo, defesaBloqueio, bracosShurado, transmissaoVisualAtiva,
 * vinculadoVeOrigem, fintaSuperAcelerada} — flags só true. */
const EXCLUSIVOS_OTOTON = new Set(["sonsDeGuizo", "explosaoSonora",
  "badalarDoSino"]);
export function ajustarConsequenciaPorImunidades(plano, ctx = {}) {
  if (!plano) return plano;
  const passivas = new Set(Array.isArray(ctx?.passivasAlvo)
    ? ctx.passivasAlvo.filter((x) => typeof x === "string") : []);
  const elemento = typeof ctx?.elemento === "string"
    ? ctx.elemento.toLowerCase() : "";
  const tipo = typeof ctx?.tipoDano === "string"
    ? ctx.tipoDano.toLowerCase() : "";
  const aplicadas = [];
  let p = { ...plano, condicoes: [...(plano.condicoes ?? [])] };
  const exclusivoOtoton = ctx?.origemId === "jingokuon"
    && EXCLUSIVOS_OTOTON.has(ctx?.efeitoId ?? plano.efeitoId);
  if (exclusivoOtoton
    && (passivas.has("sensibilidadeAuditiva") || ctx?.alvoSurdo === true)) {
    aplicadas.push(passivas.has("sensibilidadeAuditiva")
      ? "Sensibilidade Auditiva: imune a efeito exclusivo de Ototon (H2 p. 48)"
      : "Surdo: imune a efeito exclusivo de Ototon (H2 p. 50-51)");
    p = { ...p, condicoes: [], condicoesSucesso: [], resistencia: null,
      danoBase: 0, danoFixo: 0, drenoChakra: 0, tick: null,
      sufocamento: null, sangrando: 0 };
  }
  if (passivas.has("suika")) {
    if (elemento === "suiton" || ctx?.origemId === "hozuki") {
      if (p.danoBase || p.danoFixo || p.tick?.danoFixo) {
        aplicadas.push("Suika: imune a dano de técnica Suiton; efeitos secundários mantidos (H1 p. 10-12)");
        p = { ...p, danoBase: 0, danoFixo: 0,
          tick: p.tick ? { ...p.tick, danoFixo: 0 } : p.tick };
      }
    } else if (elemento === "katon" || tipo === "fogo") {
      if (p.danoBase) {
        aplicadas.push("Suika: metade do dano base Katon/fogo (H1 p. 10-12)");
        p = { ...p, danoBase: Math.ceil(p.danoBase / 2) };
      }
    } else if (elemento === "raiton" || tipo === "eletrico") {
      if (p.danoBase) {
        aplicadas.push("Suika: dobro do dano base Raiton/elétrico (H1 p. 10-12)");
        p = { ...p, danoBase: p.danoBase * 2 };
      }
    }
    if ((ctx?.sufocamentoAfogamento === true || tipo === "afogamento")
      && p.sufocamento) {
      aplicadas.push("Suika: imune a dano por sufocamento em afogamento (H1 p. 10-12)");
      p = { ...p, sufocamento: null,
        condicoes: p.condicoes.filter((c) => c.id !== "sufocamento") };
    }
  }
  const vetos = new Set();
  if (passivas.has("armaduraOssea")) vetos.add("fratura");
  if (passivas.has("shurado") && ctx?.defesaBloqueio === true
    && ctx?.bracosShurado === true) vetos.add("flanqueado");
  if (passivas.has("transmissaoVisual")
    && ctx?.transmissaoVisualAtiva === true
    && ctx?.vinculadoVeOrigem === true) {
    vetos.add("flanqueado");
    if (ctx?.fintaSuperAcelerada !== true) vetos.add("fintado");
  }
  if (vetos.size && p.condicoes.some((c) => vetos.has(c.id))) {
    aplicadas.push("Imunidade do alvo vetou condição "
      + "(Armadura Óssea H1 p. 15 / Shuradō H1 p. 67 / "
      + "Transmissão Visual H1 p. 73-74)");
    p = { ...p, condicoes: p.condicoes.filter((c) => !vetos.has(c.id)) };
  }
  if (!aplicadas.length) return plano;
  return { ...p, imunidadesAplicadas: aplicadas,
    nota: `${p.nota ?? ""} ${aplicadas.join("; ")}.` };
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

/** Lote LB 2026-12-27: passiva executável (fórmula/gate em
 * planoPassivasH1H2) tem executor fechado no descritor — débito,
 * não assistido; estado da passiva segue "executavel" (sem inflar
 * p/ aplicado). */
export const PASSIVA_EXECUTAVEL_IDS = new Set([
  "estiloDaLotus", "presaDePrata", "vontadeDoFogo", "maximizar",
  "kikaichuuNv1", "kikaichuuNv2", "shokaichuu", "kidaichuu",
  "rinkaichuu", "tenketsuByakugan", "companheiroAnimal",
  "nidanSharingan", "sandanSharingan", "regeneracao", "milClones"]);
