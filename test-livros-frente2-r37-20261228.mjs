// R37 Frente 2 — H1 pp.63-69: Nintaijutsu efeitos (Elbow Nv2,
// Straight Nv3, Lariat Nv4, Hell Stab Nv5, Guillotine Nv7, Linger
// Nv9, Reverse Chop Nv10, Armadura de Raios pp.64-65) + Rinnegan
// aptidao (pp.65-67), Shurado/Jigokudo/Ningendo/Gakido (pp.67-69).
// Para antes do Chikushodo (p.69). GAS nao revisa o bloco (so cita
// criaturas do Caminho Animal, GAS p.46 — fica p/ R38); H2 so
// Rinbo (p.119). Arredondamento LB p.27: divisao p/ cima.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const efN = (id) => cfg.efeitosDeHijutsu("nintaijutsu").find((e) => e.id === id);
const efR = (id) => cfg.efeitosDeHijutsu("rinnegan").find((e) => e.id === id);
const det = (id) => cfg.HIJUTSU_DETALHES.find((h) => h.id === id);
const loteN = (id, o) => aut.planoLote4H1H2("nintaijutsu", id, o);
const loteR = (id, o) => aut.planoLote4H1H2("rinnegan", id, o);
const linhas = (p) => (p?.linhas ?? []).join(" ");
const ctx = { nivelUsado: 5, forca: 7, espirito: 15, concentracao: 12 };

// Catalogo ja correto (nivel/acao/fonte numero a numero).
check("Catalogo Nintaijutsu pp.63-65: niveis/acoes/custos Armadura 4/6/8 e fontes",
  efN("elbow")?.nivel === 2 && efN("elbow")?.acao === "Padrão"
  && efN("straight")?.nivel === 3 && efN("straight")?.acao === "Completa"
  && efN("lariat")?.nivel === 4 && efN("hellStab")?.nivel === 5
  && efN("guillotineDrop")?.nivel === 7 && efN("lingerBomb")?.nivel === 9
  && efN("reverseChop")?.nivel === 10
  && efN("armaduraDeRaiosNivel1")?.custoChakra === 4
  && efN("armaduraDeRaiosNivel2")?.custoChakra === 6
  && efN("armaduraDeRaiosNivel3")?.custoChakra === 8);
check("Catalogo Rinnegan pp.65-69: Ningendo custo 7 completa; demais aptidao sem custo inventado",
  efR("ningendo")?.custoChakra === 7 && efR("gakido")?.custoChakra === null
  && /Ocultismo 14/.test(efR("gakido")?.descricao ?? "")
  && /10%/.test(efR("rinneganAptidao")?.descricao ?? ""));

// Bug 1: linha generica contradiz efeito especifico (H1 pp.62-64).
check("Forca Bruta: linha nao diz custo nivel usado nem dano comum (custo 0, Punho de Ferro)",
  (() => { const t = linhas(loteN("forcaBruta", ctx));
    return !/Custo = nível usado/.test(t) && !/dano comum 9/.test(t)
      && /custo zero/.test(t); })());
check("Elbow: ataque desarmado com Forca Bruta sem manobra, sem dano comum na linha; Vigor Dif padrao+2",
  (() => { const t = linhas(loteN("elbow", ctx));
    return !/dano comum 9/.test(t) && /Força Bruta/.test(t)
      && /sem.*manobra/i.test(t) && /Dif 18/.test(t) && /12 m/.test(t); })());
check("Linger Bomb: linha so dano especifico nivel+Forca integral, sem dano comum generico",
  (() => { const t = linhas(loteN("lingerBomb", { ...ctx, nivelUsado: 9 }));
    return !/dano comum 13/.test(t) && /16 \(nível\+Força\)/.test(t)
      && /sem bônus de dano/.test(t); })());
check("Reverse Chop: linha completa como Guillotine (Vigor, atordoado+caido 1 turno, grau min 3)",
  (() => { const t = linhas(loteN("reverseChop", { ...ctx, nivelUsado: 10 }));
    return /Vigor Dif 21/.test(t) && /atordoado e caído por 1 turno/.test(t)
      && /Grau 3/.test(t); })());
check("Hell Stab Nv9: linha da remissao Lamina (ignora dureza, Critico Aprimorado, Dominio do Raio)",
  (() => { const t = linhas(loteN("hellStab", { ...ctx, nivelUsado: 9 }));
    return /ignora/.test(t) && /Crítico Aprimorado/.test(t)
      && /Domínio do Raio/.test(t) && /Armadura de Raios/.test(t); })());
check("Lariat Nv8 com distancia informada: bonus evolucao +1/5m teto +3 calculado, soma c/ +1 base nao decidida",
  (() => { const t = linhas(loteN("lariat",
      { ...ctx, nivelUsado: 8, distanciaAntesMetros: 17 }));
    return /\+3/.test(t) && /17 m/.test(t); })());
check("Armadura Nv2: linha Energizar Raiton + dureza elemental + Defesa Ativa Especialista",
  (() => { const t = linhas(loteN("armaduraDeRaiosNivel2", ctx));
    return /Energizar/.test(t) && /Raiton/.test(t) && /Especialista/.test(t); })());

// Bug 2: Gakido metade do Espirito p/ baixo (LB p.27 manda cima).
check("Gakido Esp 15: absorve tecnica ate 8 e chakra 8/turno (metade p/ cima, LB p.27)",
  (() => { const t = linhas(loteR("gakido", ctx));
    return /até 8/.test(t) && /8\/turno/.test(t); })());
check("Shurado: linha duracao cena, Arsenal requer Rinne Ninpou 6, dano metade p/ cima",
  (() => { const t = linhas(loteR("shurado", ctx));
    return /cena/.test(t) && /Rinne Ninpou 6/.test(t) && /cima/.test(t); })());

// Containers completos (padrao R35/R36), sem todo vencido.
check("Container Nintaijutsu: pre-req Armadura Nv1-3 e efeitos na mecanica, sem gancho R37 vencido",
  /Nintaijutsu 8/.test(det("nintaijutsu").preRequisitos)
  && /Espírito 14/.test(det("nintaijutsu").preRequisitos)
  && /Elbow/.test(det("nintaijutsu").mecanica)
  && !/ficam p\/ R37/.test(det("nintaijutsu").todo));
check("Container Rinnegan: pre-req Caminhos pp.67-69 e mecanica (permanente -10%, Rinne Ninpou parcial)",
  /Ocultismo 12/.test(det("rinnegan").preRequisitos)
  && /Ocultismo 14/.test(det("rinnegan").preRequisitos)
  && /Rinne Ninpou/.test(det("rinnegan").mecanica)
  && /10%/.test(det("rinnegan").mecanica));

// Planos puros completos delegando helpers; forjado nao cunha.
check("planoNintaijutsuH1 completo: efeitos pp.63-64 + Armadura, delegando planoElbow",
  (() => { const p = aut.planoNintaijutsuH1({ nivel: 8, forca: 7,
      distanciaAntesMetros: 17 });
    return p.efeitos?.elbow?.difVigor === 21
      && p.efeitos?.elbow?.distanciaArremesso === 12
      && p.efeitos?.straight?.distanciaArremesso === 24
      && p.efeitos?.lariat?.bonusEvolucaoNv8 === 3
      && p.efeitos?.lingerBomb?.dano === 15
      && p.efeitos?.reverseChop?.grauMinimo === 3
      && p.armaduraDeRaios?.niveis?.[2]?.custoChakra === 8
      && p.armaduraDeRaios?.defesaAtiva?.custoChakra === 2; })());
check("planoRinneganH1 pp.65-69: -10%, troca parcial, Caminhos c/ pre-req e Gakido metade cima",
  typeof aut.planoRinneganH1 === "function" && (() => {
    const p = aut.planoRinneganH1({ espirito: 15, concentracao: 12 });
    return p.chakraTotalPercentual === -10
      && p.transformacoesNatureza?.acaoTroca === "parcial"
      && p.shurado?.preRequisitos?.mecanismos === 12
      && p.jigokudo?.invocar?.custoChakra === 6
      && p.ningendo?.difEspirito === 21 && p.ningendo?.custoChakra === 7
      && p.gakido?.absorverTecnicaCustoMaximo === 8
      && p.gakido?.absorverChakraPorTurno === 8; })());
check("Forjado/ausente nao cunha: planoLote origem/efeito desconhecido = null; plano puro sem ctx nao inventa bonus",
  aut.planoLote4H1H2("nintaijutsu", "inventado", ctx) === null
  && aut.planoLote4H1H2("rinnegan", "inventado", ctx) === null
  && aut.planoNintaijutsuH1({ nivel: 8, forca: 7 })
    .efeitos?.lariat?.bonusEvolucaoNv8 === null);

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
