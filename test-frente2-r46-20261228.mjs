// R46 Frente 2 — H2 pp.38-42: Hebinomichi (Hebi Ninpou pp.38-40,
// Infligir Medo pp.39-40, Bracos de Serpente p.40, Possessao p.41,
// Yamata pp.41-42, Sojasosai p.42). GAS: sem revisao do bloco; lista
// Hebi Ninpou nos efeitos novos Dano Continuo/Projetar/Purificar/
// Repelir/Cegante (GAS pp.48-52, ja em NINPOU_NOVOS_POR_ORIGEM).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const P = await import("./module/automacao-planos.mjs");
const cfg = await import("./module/config.mjs");
const det = (id) => cfg.HIJUTSU_DETALHES.find((d) => d.id === id);
const efeitos = cfg.efeitosDeHijutsu("hebinomichi");
const porId = Object.fromEntries(efeitos.map((e) => [e.id, e]));
const srcConfig = readFileSync(new URL("./module/config.mjs", import.meta.url), "utf8");

// Ja correto conferido (numero a numero).
check("Catalogo: 5 entradas restritas, niveis/acoes/custos do livro (H2 pp.39-42)",
  porId.infligirMedo.nivel === 2 && porId.infligirMedo.acao === "Padrão"
  && porId.bracosDeSerpente.nivel === 4 && porId.bracosDeSerpente.acao === "Parcial"
  && porId.bracosDeSerpente.custoChakra === 4
  && porId.yamataNoJutsu.custoChakra === 5
  && porId.sojasosaiNoJutsu.custoChakra === 10
  && porId.sojasosaiNoJutsu.acao === "Padrão"
  && porId.possessaoDaSerpenteBranca.nivel === null);
check("GAS efeitos novos do Hebi: Dano Continuo/Projetar/Purificar/Repelir/Cegante (GAS pp.48-52)",
  ["danoContinuo", "projetar", "purificar", "repelir", "cegante"]
    .every((id) => porId[id])
  && cfg.NINPOU_NOVOS_POR_ORIGEM.hebinomichi.length === 5);
check("Planos base: Medo Dif/custo/condicao, Bracos 6m/3, Possessao, Yamata, Sojasosai",
  P.planoInfligirMedo(2, 1).ajusteDif === -2
  && P.planoInfligirMedo(5, 3).ajusteDif === -4
  && P.planoInfligirMedo(7, 1).condicao === "aterrorizado"
  && P.planoInfligirMedo(2, 1).custoChakra === 2
  && P.planoBracosDeSerpente().alcanceMetros === 6
  && P.planoBracosDeSerpente().danoArma === 3
  && P.planoPossessaoSerpenteBranca().compartimentosSemPenalidade === 4
  && P.planoYamataNoJutsu(2).tamanho === "imenso"
  && P.planoYamataNoJutsu(2).custoChakra === 7
  && P.planoSojasosai().custoChakra === 10);
check("Compartimentos: estomago capacidade 1 e limite sem penalidade 4 (H2 p.41)",
  cfg.resumoCompartimentos([{ type: "talento", system: { aptidaoId: "possessaoDaSerpenteBranca" } }]).limite === 4);

// Divergencias R46 (reproduzem antes).
check("Efeitos permitidos Hebi: 17 do livro incl. Venenoso 5 (Fuuton) e Algemar 6 (H2 p.39)",
  ["canhao", "orbe", "raio", "restringente", "imergir", "barreira",
    "flechas", "lanca", "ricochete", "coluna", "nuvem", "soproDestrutivo",
    "correnteza", "missil", "ondaExplosiva", "venenoso", "algemar"]
    .every((id) => porId[id])
  && porId.venenoso.nivel === 5 && porId.algemar.nivel === 6
  && porId.imergir.nivel === 2);
check("Container Hebinomichi completo: pre-reqs, mecanica pp.38-42, todo honesto",
  /Ocultismo 2/.test(det("hebinomichi").preRequisitos)
  && /Possessão da Serpente Branca/.test(det("hebinomichi").preRequisitos)
  && /Hebi Ninpou 5/.test(det("hebinomichi").preRequisitos)
  && /5m \+ 1m/.test(det("hebinomichi").mecanica)
  && /Venenoso/.test(det("hebinomichi").mecanica)
  && /Yamata/.test(det("hebinomichi").mecanica)
  && /Sōjasōsai|Soja/.test(det("hebinomichi").mecanica)
  && det("hebinomichi").todo.length > 0);
check("Fontes exatas: Yamata pp.41-42 no modo e no comentario (nao pp.40-41)",
  !/yamataNoJutsu", nome: "Yamata no Jutsu", fonte: "H2 p\. 40–41"/.test(srcConfig)
  && !/Yamata no Jutsu \(H2 p\. 40–41\): forma Enorme/.test(srcConfig));
check("planoHebiNinpou: curto 5+1/Esp, tamanho 1m/Esp, Dif +1, 17 permitidos, pre Possessao (H2 p.39)",
  typeof P.planoHebiNinpou === "function"
  && P.planoHebiNinpou(8).alcanceMetros === 13
  && P.planoHebiNinpou(8).tamanhoMaximoMetros === 8
  && P.planoHebiNinpou(8).difAdicional === 1
  && P.planoHebiNinpou(8).efeitosPermitidos.length === 17
  && P.planoHebiNinpou(8).efeitosPermitidos.includes("venenoso")
  && P.planoHebiNinpou(8).efeitosPermitidos.includes("algemar")
  && P.planoHebiNinpou(8).preRequisito === "possessaoDaSerpenteBranca"
  && P.planoHebiNinpou(-5).alcanceMetros === 5);
check("Infligir Medo completado: incompativel Ilusao Profunda, sem Magen, Yamata Intimidar (H2 p.40)",
  P.planoInfligirMedo(2, 1).incompativelIlusaoProfunda === true
  && P.planoInfligirMedo(2, 1).segueRegrasMagen === false
  && P.planoInfligirMedo(2, 1).yamataBonusIntimidarNaDif === true
  && P.planoInfligirMedo(2, 1).testeResistencia === "inteligencia");
check("Bracos completado: bloqueia, Des no dano, extensao, Guerreiro nao Lutador, veneno livre (H2 p.40)",
  P.planoBracosDeSerpente().bloqueiaArmadoEnergizado === true
  && P.planoBracosDeSerpente().substituiForcaPorDestreza === true
  && P.planoBracosDeSerpente().extensaoDosBracos === true
  && P.planoBracosDeSerpente().qualificaLutador === false
  && P.planoBracosDeSerpente().qualificaGuerreiro === true
  && P.planoBracosDeSerpente().empunhaArmas === false
  && P.planoBracosDeSerpente().venenoCorrenteSanguineaAcao === "livre");
check("Possessao completada: saque rapido, preservado, outros Kawarimi melhorados (H2 p.41)",
  P.planoPossessaoSerpenteBranca().saqueRapidoEstomago === true
  && P.planoPossessaoSerpenteBranca().itemPreservado === true
  && P.planoPossessaoSerpenteBranca().outrosUsosKawarimiMelhorados === true);
check("Yamata completado: pre Possessao, sem armas, sem penalidade proximo, Nv2 pre-reqs (H2 pp.41-42)",
  P.planoYamataNoJutsu(1).preRequisitoPossessao === true
  && P.planoYamataNoJutsu(1).usaArmas === false
  && P.planoYamataNoJutsu(1).penalidadeCombateProximo === false
  && P.planoYamataNoJutsu(2).nivel2PreRequisitoOcultismo === 15
  && P.planoYamataNoJutsu(2).nivel2PreRequisitoHebiNinpou === 7);
check("Sojasosai completado: adjacente, agarrado, ambos morrem, cancela ao interromper (H2 p.42)",
  P.planoSojasosai().adjacente === true
  && P.planoSojasosai().alvoAgarrado === true
  && P.planoSojasosai().ambosMorrem === true
  && P.planoSojasosai().cancelaSeAgarramentoInterrompido === true
  && P.planoSojasosai().duracaoRodadas === 2);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
