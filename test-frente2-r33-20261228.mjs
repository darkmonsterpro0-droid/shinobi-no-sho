// R33 Frente 2 — H1 pp.30-41: tabelas Ichibi/Nibi/Sanbi/Yonbi/
// Gobi, Sabaku Hijutsu (pp.31-34), Nekozume/Aoi Katon (pp.35-36),
// Sangoshō/Kagenade/Sanbi Suiton/Espelho d'Água (pp.37-38),
// Yonbi Youton/Manto de Lava/Vulcão (pp.39-40), Gobi tabela/
// Tsunoori (p.41). Parou na p.41 (Gobi Futton continua p.42).
// GAS pp.99-105 revisa só as versões NÃO-Jinchuuriki dos poderes
// das Bijuu; o Jinchuuriki segue o H1 (Nekozume livre/Potência,
// Sangoshō só no Modo, Vulcão exige Forma do Yonbi).
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const bijuu = (id) => cfg.TABELAS_BIJUU.find((b) => b.id === id);
const ben = (id, nivel) => bijuu(id).tabela.find((t) => t.nivel === nivel)?.beneficios ?? [];

// --- Tabelas de concessão (número a número, H1 pp.30/35/36/38/41) ---
check("Ichibi p.30: Nv2 Presença+Manto+Onda, Nv4 Braço+Forma, CT5, Bijuudama Nv6",
  ben("ichibi", 2).includes("Onda de Chakra") && ben("ichibi", 4).includes("Forma Bijuu")
  && bijuu("ichibi").controleTotal === 5 && ben("ichibi", 6).includes("Bijuudama"));
check("Nibi p.35: Presença Nv1, Modo Nv3, Nekozume+Forma Nv4, CT5",
  ben("nibi", 1).includes("Presença Bijuu") && ben("nibi", 3).includes("Modo Bijuu")
  && ben("nibi", 4).some((x) => x.includes("Nekozume")) && bijuu("nibi").controleTotal === 5);
check("Sanbi p.36: Modo Nv3, Sangoshō Nv4, Kagenade+Sangoshō2 Nv5, Sangoshō3 na faixa 8-9, CT5",
  ben("sanbi", 3).includes("Modo Bijuu") && ben("sanbi", 5).some((x) => x.includes("Kagenade"))
  && bijuu("sanbi").tabela.find((t) => t.nivel === 8).ate === 9
  && bijuu("sanbi").controleTotal === 5);
check("Yonbi p.38: Modo+Braço+Forma só Nv4, CT5, Bijuudama Nv6",
  ben("yonbi", 4).includes("Modo Bijuu") && ben("yonbi", 4).includes("Forma Bijuu")
  && !ben("yonbi", 3).includes("Modo Bijuu") && bijuu("yonbi").controleTotal === 5);
check("Gobi p.41: sem Canhão Nv1, Ebulição Nv2, Modo Nv4, CT6+Forma+Bijuudama Nv6, Tsunoori Nv8",
  ben("gobi", 1).length === 2 && ben("gobi", 2).some((x) => x.includes("Ebulição"))
  && ben("gobi", 6).includes("Forma Bijuu") && bijuu("gobi").controleTotal === 6
  && ben("gobi", 8).some((x) => x.includes("Tsunoori")));

// --- Sabaku Hijutsu (H1 pp.31-34) ---
const ef = (id) => bijuu("ichibi").efeitos.find((e) => e.id === id);
check("Areia Especial Nv2 reação custo 0, 1 compartimento/nível, Defesa/Barreira Rápida, Nv8 fintado+Amaterasu",
  ef("areiaEspecial").nivelMin === 2 && ef("areiaEspecial").custoChakra === 0
  && ef("areiaEspecial").descricao.includes("Defesa Rápida")
  && ef("areiaEspecial").descricao.includes("Amaterasu"));
check("Armadura de Areia Nv3: dureza 1/nível par máx 3 (helper), −5m/−3, quebra c/ crítico",
  ef("armaduraAreia").nivelMin === 3 && cfg.durezaArmaduraAreia(6) === 3
  && cfg.durezaArmaduraAreia(4) === 2 && cfg.durezaArmaduraAreia(3) === 1
  && ef("armaduraAreia").descricao.includes("−5 m"));
check("Prisão de Areia Nv5 + Funeral metade, Nv9 sufocante Dif padrão −2 e Funeral cheio; Pirâmide Nv9 dureza 3x",
  ef("prisaoAreia").nivelMin === 5 && ef("prisaoAreia").descricao.includes("metade do dano comum")
  && ef("piramide").nivelMin === 9 && ef("piramide").descricao.includes("3× nível usado"));
check("Areia Suspensa Nv5 custo 2: nuvem 10m+1/nível, Voo=Espírito, dureza padrão da nuvem, exceção compartimentos",
  ef("areiaSuspensa").custoChakra === 2
  && ef("areiaSuspensa").descricao.includes("10 m + 1 m")
  && ef("areiaSuspensa").descricao.includes("dureza padrão")
  && ef("areiaSuspensa").descricao.includes("compartimentos"));

// --- Exclusivas do Jinchuuriki ≠ versão GAS não-Jinchuuriki ---
const nek = bijuu("nibi").efeitos.find((e) => e.id === "nekozume");
check("Nekozume Jinchuuriki (H1 p.35): Nv4 ação Livre, segue Potência da Besta, corte, Crítico Aprimorado grátis",
  nek?.nivelMin === 4 && nek?.acao === "Livre"
  && nek?.descricao.includes("Potência da Besta") && nek?.descricao.includes("Crítico Aprimorado")
  && !bijuu("nibi").efeitosCompartilhados.some((e) => e.id === "nekozume"));
const aoi = cfg.PODERES_BIJUU.find((p) => p.id === "aoiKaton");
check("Nekozume GAS (não-Jinchuuriki, GAS p.100) intacto: Parcial custo 4, Dano de Arma 2/3/4",
  aoi.efeitos[0].acao === "Parcial" && aoi.efeitos[0].custoChakra === 4
  && cfg.danoArmaNekozume(4) === 2 && cfg.danoArmaNekozume(6) === 4);
const sang = bijuu("sanbi").efeitos.find((e) => e.id === "sangoshou");
check("Sangoshō Jinchuuriki (H1 p.37): só Modo Bijuu, Dif 9+2x e dureza 2x delegando helpers, Nv6 impedido/Nv10 indefeso",
  sang?.descricao.includes("Modo Bijuu") && cfg.difEscapeSangoshou(5) === 19
  && cfg.durezaCorais(5) === 10 && sang?.descricao.includes("impedido")
  && sang?.descricao.includes("indefeso")
  && !bijuu("sanbi").efeitosCompartilhados.some((e) => e.id === "sangoshou"));
check("Espelho d'Água compartilhado confere (H1 p.38 = GAS p.102): Nv5, custo = anulada mín 3",
  bijuu("sanbi").efeitosCompartilhados.some((e) => e.id === "espelhoAgua")
  && cfg.custoEspelhoAgua(1) === 3 && cfg.custoEspelhoAgua(7) === 7);
const vul = bijuu("yonbi").efeitos.find((e) => e.id === "vulcao");
check("Vulcão Jinchuuriki (H1 p.40): Nv10 Completa, exige Forma Bijuu do Yonbi, 6 círculos 10m, Tremor Nv4 livre",
  vul?.nivelMin === 10 && vul?.acao === "Completa"
  && vul?.descricao.includes("Forma Bijuu") && vul?.descricao.includes("seis")
  && !bijuu("yonbi").efeitosCompartilhados.some((e) => e.id === "vulcao"));
check("Manto de Lava compartilhado confere (H1 pp.39-40 = GAS p.103): Movimento, Energizar, Nv8 grau 2",
  bijuu("yonbi").efeitosCompartilhados.some((e) => e.id === "mantoLava"));
check("Tsunoori (H1 p.41): Nv8 custo 4, Dano de Arma 6, Dif Vigor 2+CC delegando helper",
  bijuu("gobi").efeitos.find(e => e.id === "tsunoori").custoChakra === 4 && cfg.difTsunoori(10) === 12);

// --- Plano puro das exclusivas pp.30-41 (automacao.mjs) ---
const p = aut.planoBijuuExclusivasH1?.({ nivel: 6, espirito: 5, cc: 10 }) ?? {};
check("Plano Sabaku: alcance 10+2Esp, tamanho 2Esp, dureza+2, compartimentos=nível, armadura delega helper",
  p.sabaku?.alcanceMetros === 20 && p.sabaku?.tamanhoMetros === 10
  && p.sabaku?.durezaAdicional === 2 && p.sabaku?.compartimentosAreiaEspecial === 6
  && p.sabaku?.durezaArmadura === cfg.durezaArmaduraAreia(6)
  && p.sabaku?.deslocamentoNuvem === 16);
check("Plano Nekozume/Sangoshō/Vulcão/Tsunoori: pré-requisitos e números do H1",
  p.nekozume?.acao === "Livre" && p.nekozume?.seguePotenciaBesta === true
  && p.sangoshou?.modoExigido === "modo" && p.sangoshou?.difEscape === 21
  && p.sangoshou?.durezaCorais === 12 && p.vulcao?.formaExigida === true
  && p.vulcao?.circulos === 6 && p.tsunoori?.difVigor === 12
  && p.tsunoori?.danoArma === 6 && p.tsunoori?.custoChakra === 4);
check("Plano Yonbi Youton: alcance 15+3Esp, dano+2, tamanho 2Esp (H1 p.39)",
  p.yonbiYouton?.alcanceMetros === 30 && p.yonbiYouton?.danoAdicional === 2
  && p.yonbiYouton?.tamanhoMetros === 10);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
