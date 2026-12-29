// R38 Frente 2 — H1 pp.69-75: Chikushodo + criaturas (pp.69-71,
// contra GAS pp.46-48 listas opcionais do narrador), Tendo
// (pp.71-73), Gedo (pp.73-75). Para no Samurai p.75 (gancho R39).
// LB p.27: divisao p/ cima.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const esp = (id) => cfg.ESPECIES_KUCHIYOSE.find((e) => e.id === id);
const efR = (id) => cfg.efeitosDeHijutsu("rinnegan").find((e) => e.id === id);
const loteR = (id, o) => aut.planoLote4H1H2("rinnegan", id, o);
const linhas = (p) => (p?.linhas ?? []).join(" ");
const ctx = { nivelUsado: 8, espirito: 15, concentracao: 12, cd: 4 };

// Ja correto: catalogo Tendō/Gedō fiel numero a numero.
check("Catalogo pp.69-75: fontes e numeros (descanso 5, +4, tabela atrair, 6 corpos, 30km, 200)",
  /Ocultismo 16; Rinne Ninpou 7/.test(efR("chikushodo")?.descricao ?? "")
  && /cada 5 pontos/.test(efR("tendoLevitarAcelerar")?.descricao ?? "")
  && /\+4 de bônus/.test(efR("tendoRepelir")?.descricao ?? "")
  && /Imenso \+9/.test(efR("tendoAtrair")?.descricao ?? "")
  && /até 6 cadáveres/.test(efR("gedoReanimacao")?.descricao ?? "")
  && /30 km/.test(efR("gedoReanimacao")?.descricao ?? "")
  && efR("gedoMazo")?.custoChakra === 10
  && /200 de absorção/.test(efR("gedoMazo")?.descricao ?? ""));
check("Especies H1: 8 rinnegan, min Enorme, atributos/pericias do livro",
  cfg.ESPECIES_KUCHIYOSE.filter((e) => e.rinnegan).length === 8
  && cfg.ESPECIES_KUCHIYOSE.filter((e) => e.rinnegan)
    .every((e) => e.tamanhoMinimo === "Enorme" && e.quantidadeMaxima === 1)
  && esp("camaleaoQuimera").aptidoes.includes("Sensor (duração contínua)")
  && esp("centopeia").tecnicas.includes("Kinobori"));

// Bug 1: Crustaceo trazia a lista OPCIONAL da Tartaruga (GAS p.48,
// "caso deseje o narrador pode permitir") no lugar da lista do H1 p.71.
check("Crustaceo: aptidoes do H1 p.71 (Acuidade/Maestria/Resistencia Maior Vigor), nao a opcional GAS",
  (() => { const a = esp("crustaceo").aptidoes;
    return a.includes("Acuidade") && a.includes("Maestria")
      && a.includes("Resistência Maior (Vigor)")
      && !a.includes("Combate Defensivo") && !a.includes("Trespassar")
      && /opcional|narrador pode permitir/i.test(esp("crustaceo").notas); })());
// Bug 2: fontes GAS erradas (Touro/Rinoceronte/Crustaceo = p.48; Passaro = p.46).
check("Fontes GAS: Passaro p.46; Touro/Rinoceronte/Crustaceo p.48 nas notas/fonte",
  /GAS p\. 46(?!–47)/.test(esp("passaro").fonte)
  && /GAS p\. 48/.test(esp("touro").notas + esp("touro").fonte)
  && /GAS p\. 48/.test(esp("rinoceronte").notas + esp("rinoceronte").fonte)
  && /GAS p\. 48/.test(esp("crustaceo").notas + esp("crustaceo").fonte));

// Bug 3: container rinnegan desatualizado (pre-req Chikushodo/Tendo/
// Gedo "ver descricoes", todo apontando p/ R38).
check("Container rinnegan: pre-req 16/7, 16/8, 18/18 + Maiores 20/20; mecanica dos 3 caminhos; todo sem R38",
  (() => { const d = cfg.HIJUTSU_DETALHES.find((h) => h.id === "rinnegan");
    return /Chikushōdō: Rinnegan, Ocultismo 16, Rinne Ninpou 7/.test(d.preRequisitos)
      && /Tendō: Rinnegan, Ocultismo 16, Rinne Ninpou 8/.test(d.preRequisitos)
      && /Gedō: Rinnegan, Ocultismo 18, Espírito 18/.test(d.preRequisitos)
      && /Ocultismo 20, Espírito 20/.test(d.preRequisitos)
      && /8 criaturas/.test(d.mecanica) && /Shinra Tensei|Repelir/.test(d.mecanica)
      && /6 cadáveres|Reanimação/.test(d.mecanica)
      && !/fica p\/ R38|conferência R38/.test(d.todo + d.preRequisitos); })());

// Bug 4: planoRinneganH1 parava no Gakido (pp.65-69).
check("planoRinneganH1 chikushodo: Kuchiyose gratis=nivel Rinne Ninpou, 8 unicas, min Enorme, numerosa capangas, divisao ate Medio, acido metade cima",
  (() => { const p = aut.planoRinneganH1({ ...ctx, nivelCriatura: 7 }).chikushodo;
    return p?.preRequisitos?.ocultismo === 16 && p?.preRequisitos?.rinneNinpou === 7
      && p.kuchiyoseGratisNivelIgualRinneNinpou === true
      && p.criaturas.length === 8 && p.tamanhoMinimo === "enorme"
      && p.invocacaoNumerosaCapangas === true
      && p.divisaoAnimal.tamanhoMinimo === "medio"
      && p.crustaceoAcido.dano === 7 + 8; })()); // 1/2 Esp 15 p/ cima = 8
check("planoRinneganH1 tendo: descanso ceil(chakra/5), levitar 1m/Esp, repelir +4 sucesso auto, atrair tabela+alcance",
  (() => { const t = aut.planoRinneganH1(ctx).tendo;
    return t?.preRequisitos?.rinneNinpou === 8
      && t.descansoTurnos(1) === 1 && t.descansoTurnos(5) === 1
      && t.descansoTurnos(6) === 2 && t.descansoTurnos(0) === 0
      && t.levitar.alturaMaximaMetros === 15 && t.levitar.horizontal === false
      && t.repelirOfensivo.bonusDano === 4
      && t.repelirOfensivo.sucessoAutomatico === true
      && t.atrair.alcanceMetros === 40
      && t.atrair.custoPorTamanho.imenso === 9
      && t.atrair.difImpedirTecnica === 13 && t.atrair.difImpedirForca === 9; })());
check("planoRinneganH1 gedo: receptor/obstruir, 6 corpos -3 30km, chibaku 75/100 dif, naraka 3x1, vida, mazo 200",
  (() => { const g = aut.planoRinneganH1(ctx).gedo;
    return g?.preRequisitos?.ocultismo === 18 && g?.preRequisitos?.espirito === 18
      && g.receptor.danoArma === 2 && g.receptor.dureza === 15
      && g.obstruir.custoChakra === 8 && g.obstruir.difVigorSair === 24
      && g.reanimacao.corposMaximo === 6 && g.reanimacao.penalidadePrecisao === -3
      && g.reanimacao.distanciaMaximaKm === 30
      && g.chibakuTensei.custoChakra === 10 && g.chibakuTensei.alturaMetros === 75
      && g.chibakuTensei.alcanceMetros === 100 && g.chibakuTensei.difResistir === 15
      && g.chibakuTensei.absorcaoEsfera === 75 && g.chibakuTensei.absorcaoPlanetoide === 150
      && g.narakaMaior.vitalidadePorChakra === 3
      && g.caminhoDaVida.chakraMinimo === 1
      && g.mazo.absorcao === 200 && g.mazo.custoChakra === 10; })());

// Bug 5: linha Atrair nao declarava que o "+" da tabela nao tem base
// no texto (custo cobrado = valor da tabela, base nao consta).
check("Atrair linha: declara base do '+' nao consta; alcance 40m e Difs calculadas",
  (() => { const t = linhas(loteR("tendoAtrair", { ...ctx, tamanhoAlvo: "medio" }));
    return /40 m/.test(t) && /Dif 13/.test(t) && /Dif 9/.test(t)
      && /não consta/.test(t); })());
check("Descanso Tendo na linha com teto p/ cima (LB p.27): 1 chakra ja gera 1 turno",
  /p\/ cima|arredond/.test(linhas(loteR("tendoLevitarAcelerar", ctx))));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
