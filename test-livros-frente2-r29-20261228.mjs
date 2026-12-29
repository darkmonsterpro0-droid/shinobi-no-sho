// R29 Frente 2 — LB p.273 Camuflagem (cobertura fora por decisão),
// pp.274-275 Dureza/Quebra/Absorção + tabela de objetos, p.275
// Dano de Queda, pp.275-278 Condições Prejudiciais. Guia Avançado
// não revisa o bloco (só regra opcional de crítico GAS pp.96-97,
// decisão vigente do Sangrando — não reaberta). Surdo -3 iniciativa
// e Aterrorizado: pendências de Ricardo, intocados. Plano sem
// consumidor = parcial honesto.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const cond = (id) => cfg.condicaoPorId(id);

// --- Já correto conferido (consumidor existente) ---
check("Névoa/camuflagemDoAlvo: parcial 1d8<=2, total <=4, sensor ignora (LB p.273)",
  cfg.camuflagemDoAlvo(5, 2).falhaMax === 2
  && cfg.camuflagemDoAlvo(5, 5).falhaMax === 4
  && cfg.camuflagemDoAlvo(5, 5, { sensor: true }).ignora === true
  && cfg.camuflagemDoAlvo(5, 5, { avisadoPorSensor: true }).precisaLocalizar === false);
check("danoComDureza: base -dureza, fixo -2x dureza, ignorar reduz (LB pp.274-275)",
  cfg.danoComDureza(9, 7).base === 2
  && cfg.danoComDureza(0, 3, { danoFixo: 10 }).fixo === 4
  && cfg.danoComDureza(9, 7, { ignorarDureza: 2 }).base === 4);
check("Queda: 1 fixo/m teto 2xVigor, amortecer -1m/2 acima de 9 (LB p.275)",
  aut.danoDeQueda({ alturaM: 10, vigor: 3 }).danoFixo === 6
  && aut.danoDeQueda({ alturaM: 10, vigor: 9, resultadoTeste: 13 }).danoFixo === 8);
check("Estabilizar/Morrendo/Confuso já fechados (LB pp.276-278)",
  aut.planoEstabilizar("vigor").dif === 18 && aut.planoEstabilizar("medicina").dif === 16
  && aut.estadoMorrendo(-15).perdaPorTurno === 2
  && aut.estadoMorrendo(-15, { estavel: true }).perdaPorTurno === 0
  && aut.resultadoConfuso(4).id === "atacaProximo");
check("Penalidades ataque/teste: teto -3 é de limitarPenalidade (LB p.276)",
  cfg.limitarPenalidade([-3, -2, -1]) === -3
  && cfg.penalidadesCondicaoAtaqueTeste(["sns-exausto"], "ataque-cc")[0].valor === -3
  && cfg.penalidadesCondicaoAtaqueTeste(["sns-fatigado", "sns-exausto"], "ataque-cc").length === 1);

// --- Catálogo CONDICOES: descrições divergentes do livro ---
check("Impedido: sem Esquiva ou Antecipar contra área, defesa fixa 9 (LB p.278)",
  cond("impedido").efeito.includes("sem Esquiva ou Antecipar contra ataques em área")
  && cond("impedido").efeito.includes("defesa fixa")
  && !cond("impedido").efeito.includes("Esquiva com valor fixo"));
check("Cego: penalidades de camuflagem visual total (LB p.277)",
  cond("cego").efeito.includes("camuflagem visual total"));
check("Caído: cobertura parcial só contra distância de outros tipos; levantar é movimento (LB p.277)",
  cond("caido").efeito.includes("outros tipos")
  && cond("caido").efeito.includes("Levantar"));
check("Fatigado/Exausto: lento, números e evolução (LB p.277)",
  cond("fatigado").efeito.includes("Lento") && cond("fatigado").efeito.includes("exausto")
  && cond("exausto").efeito.includes("Lento") && cond("exausto").efeito.includes("inconsciente"));
check("Estável/Morrendo: faixa -11..-20 e cura do sangramento (LB pp.277-278)",
  cond("estavel").efeito.includes("−11") && cond("morrendo").efeito.includes("estável"));
check("Fascinado: ameaça potencial novo teste, óbvia quebra (LB p.277)",
  cond("fascinado").efeito.includes("ameaça potencial"));
check("Indefeso: sucesso automático, golpe de misericórdia, pode testar p/ se livrar (LB p.278)",
  cond("indefeso").efeito.includes("misericórdia")
  && cond("indefeso").efeito.includes("se livrar"));
check("Sangrando: estabilizar Vigor 18/Medicina 16, 1 nível por teste (LB p.278)",
  cond("sangrando").efeito.includes("18") && cond("sangrando").efeito.includes("16"));
check("Sufocamento: Dif +1/turno, dano padrão = NC, Vit 0 inconsciente (LB p.278)",
  cond("sufocamento").efeito.includes("+1") && cond("sufocamento").efeito.includes("NC"));
check("Tonto: pode trocar padrão por menores/movimento/parcial (LB p.278)",
  cond("tonto").efeito.includes("trocar"));
check("Assustado/Amedrontado: acaba fora da presença da fonte (LB p.276)",
  cond("assustado").efeito.includes("presença da fonte")
  && cond("amedrontado").efeito.includes("presença da fonte"));
check("Flanqueado: defesa debilitada -1 contra o par (LB pp.263,277)",
  cond("flanqueado").efeito.includes("-1") || cond("flanqueado").efeito.includes("−1"));

// --- Fatigado/Exausto são lento: deslocamento derivado metade ---
check("Deslocamento: fatigado/exausto metade como lento (LB p.277)",
  cfg.deslocamentoComCondicoes(12, ["sns-fatigado"]).valor === 6
  && cfg.deslocamentoComCondicoes(12, ["sns-exausto"]).valor === 6
  && cfg.deslocamentoComCondicoes(12, ["sns-lento", "sns-fatigado"]).valor === 6
  && cfg.deslocamentoComCondicoes(12, ["sns-impedido", "sns-fatigado"]).valor === 0);
check("Derivadas: fatigado/exausto=>lento, agarrado=>impedido (LB pp.276-278)",
  cfg.condicoesDerivadas(["sns-fatigado"]).some((d) => d.id === "lento")
  && cfg.condicoesDerivadas(["sns-exausto"]).some((d) => d.id === "lento")
  && cfg.condicoesDerivadas(["sns-agarrado"]).some((d) => d.id === "impedido")
  && cfg.condicoesDerivadas(["sns-lento", "sns-fatigado"]).filter((d) => d.id === "lento").length === 0);
check("Assustado sem poder se afastar: debilitado -1 só com contexto declarado (LB p.276)",
  cfg.penalidadesCondicaoAtaqueTeste(["sns-assustado"], "ataque-cc").length === 0
  && cfg.penalidadesCondicaoAtaqueTeste(["sns-assustado"], "ataque-cc",
    { assustadoSemAfastar: true })[0].valor === -1
  && cfg.penalidadesCondicaoAtaqueTeste(["sns-assustado"], "ataque-cc",
    { assustadoSemAfastar: "true" }).length === 0);

// --- Sufocamento: Dif sobe +1 por turno (LB p.278) ---
check("planoSufocamento: dif + turnos, dano padrão NC, sem dif não cunha",
  aut.planoSufocamento({ dif: 12, nc: 7 }).dif === 12
  && aut.planoSufocamento({ dif: 12, nc: 7, turnosSufocando: 3 }).dif === 15
  && aut.planoSufocamento({ dif: 12, nc: 7 }).danoFixo === 7
  && aut.planoSufocamento({ nc: 7, turnosSufocando: 3 }).dif === null
  && aut.planoSufocamento({ dif: 12, turnosSufocando: "3" }).dif === 12);

// --- Plano Camuflagem geral (LB p.273; cobertura fora) ---
const camP = aut.planoCamuflagemLB?.({ tipo: "parcial" });
check("Camuflagem parcial: 25%, 1d8<=2 depois do acerto, crítico dispensa (p.273)",
  camP?.percentualFalha === 25 && camP?.falhaMax === 2
  && camP?.momento === "depoisDoAcerto"
  && aut.planoCamuflagemLB?.({ tipo: "parcial", critico: true })?.dispensaErro === true);
const camT = aut.planoCamuflagemLB?.({ tipo: "total" });
check("Camuflagem total: 50%, <=4, sem localizar falha automática e sem técnica de posição (p.273)",
  camT?.percentualFalha === 50 && camT?.falhaMax === 4
  && camT?.precisaLocalizar === true && camT?.podeAtacar === false
  && camT?.tecnicaSemAcertoPrecisaPosicaoPermitida === false
  && aut.planoCamuflagemLB?.({ tipo: "total", localizouAproximado: true })?.podeAtacar === true);
check("Sensor ignora erro; avisado por sensor ataca mas sofre erro (p.273)",
  aut.planoCamuflagemLB?.({ tipo: "total", sensor: true })?.ignoraErro === true
  && aut.planoCamuflagemLB?.({ tipo: "total", avisadoPorSensor: true })?.podeAtacar === true
  && aut.planoCamuflagemLB?.({ tipo: "total", avisadoPorSensor: true })?.dispensaErro === false);
check("Área >=25% parcial / >=50% total dispensa erro, mas exige localização aproximada (p.273)",
  aut.planoCamuflagemLB?.({ tipo: "parcial", ataqueEmArea: true, percentualAreaCamuflagem: 25 })?.dispensaErro === true
  && aut.planoCamuflagemLB?.({ tipo: "parcial", ataqueEmArea: true, percentualAreaCamuflagem: 24 })?.dispensaErro === false
  && aut.planoCamuflagemLB?.({ tipo: "total", ataqueEmArea: true, percentualAreaCamuflagem: 50 })?.podeAtacar === false
  && aut.planoCamuflagemLB?.({ tipo: "total", ataqueEmArea: true, percentualAreaCamuflagem: 50, localizouAproximado: true })?.dispensaErro === true);
check("Acumulação: ambiente+ambiente 1 dado; escuridão e individual somam dado (p.273)",
  aut.planoCamuflagemLB?.({ tipo: "parcial", origem: "ambiente",
    fontesAdicionais: [{ tipo: "parcial", origem: "ambiente" }] })?.dadosErro.length === 1
  && aut.planoCamuflagemLB?.({ tipo: "parcial", origem: "ambiente",
    fontesAdicionais: [{ tipo: "total", origem: "escuridao" }] })?.dadosErro.length === 2
  && aut.planoCamuflagemLB?.({ tipo: "total", origem: "individual",
    fontesAdicionais: [{ tipo: "parcial", origem: "ambiente" }] })?.dadosErro.length === 2);
check("Não ver o inimigo que ataca = desprevenido; forjado não cunha (p.273)",
  aut.planoCamuflagemLB?.({ tipo: "nenhuma", defensorNaoVeAtacante: true })?.defensorDesprevenido === true
  && aut.planoCamuflagemLB?.({ tipo: "quase" })?.ok === false
  && aut.planoCamuflagemLB?.({ tipo: "parcial", percentualAreaCamuflagem: "50", ataqueEmArea: true })?.ok === false
  && aut.planoCamuflagemLB?.({ tipo: "parcial", fontesAdicionais: [{ tipo: "x", origem: "ambiente" }] })?.ok === false);

// --- Plano Dureza/Quebra/Absorção (LB pp.274-275) ---
check("Tabela de objetos p.275 conferida (9 linhas, tamanho+dureza)",
  cfg.DUREZA_OBJETOS_EXEMPLOS_LB?.length === 9
  && cfg.DUREZA_OBJETOS_EXEMPLOS_LB.find((o) => o.id === "corrente")?.dureza === 10
  && cfg.DUREZA_OBJETOS_EXEMPLOS_LB.find((o) => o.id === "portaFerro")?.tamanhoId === "grande"
  && cfg.DUREZA_OBJETOS_EXEMPLOS_LB.find((o) => o.id === "pote")?.dureza === 0);
const obj1 = aut.planoDurezaObjetoLB?.({ alvo: "objeto", estadoObjeto: "imovel", dureza: 5, danoBase: 5 });
check("Objeto: imóvel Dif 5, movimento Dif 9, carregado = desarmar; dano=dureza quebra (p.274)",
  obj1?.difAcertar === 5 && obj1?.quebra === true
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", estadoObjeto: "movimento", dureza: 5, danoBase: 4 })?.difAcertar === 9
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", estadoObjeto: "carregado", dureza: 5, danoBase: 4 })?.difAcertar === null
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", dureza: 5, danoBase: 4 })?.quebra === false);
check("Danificado sem quebrar: dureza -2; arma dureza 10+5x dano (p.274)",
  aut.planoDurezaObjetoLB?.({ alvo: "objeto", dureza: 5, danoBase: 4 })?.durezaApos === 3
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", danoArma: 3, danoBase: 1 })?.dureza === 25);
check("Barreira: resto passa com grau do teste; fixo compara dureza x2 separado (p.274)",
  aut.planoDurezaObjetoLB?.({ alvo: "barreira", dureza: 7, danoBase: 9 })?.danoRestanteBase === 2
  && aut.planoDurezaObjetoLB?.({ alvo: "barreira", dureza: 7, danoBase: 9 })?.quebra === true
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", dureza: 5, danoBase: 0, danoFixo: 10 })?.comparacaoFixo?.quebra === true
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", dureza: 5, danoBase: 0, danoFixo: 9 })?.danoRestanteFixo === 0);
check("Corpo: maior fonte vence, não diminui; ignorar só o maior (pp.274-275)",
  aut.planoDurezaObjetoLB?.({ alvo: "corpo", fontesDureza: [1, 3, 2], danoBase: 5 })?.dureza === 3
  && aut.planoDurezaObjetoLB?.({ alvo: "corpo", fontesDureza: [3], danoBase: 5 })?.danoRestanteBase === 2
  && aut.planoDurezaObjetoLB?.({ alvo: "corpo", fontesDureza: [3], danoBase: 5 })?.durezaApos === 3
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", dureza: 8, danoBase: 5, ignorarDurezas: [2, 5, 1] })?.durezaEfetiva === 3);
check("Imaginária: padrão 1, não protege dano, área explosão/vento dissipa no zero (pp.274-275)",
  aut.planoDurezaObjetoLB?.({ alvo: "imaginaria", danoBase: 9 })?.dureza === 1
  && aut.planoDurezaObjetoLB?.({ alvo: "imaginaria", dureza: 4, danoBase: 9 })?.protegeDano === false
  && aut.planoDurezaObjetoLB?.({ alvo: "imaginaria", dureza: 4, danoBase: 4, ataqueAreaExplosaoOuVento: true })?.dissipa === true
  && aut.planoDurezaObjetoLB?.({ alvo: "imaginaria", dureza: 4, danoBase: 2, ataqueAreaExplosaoOuVento: true })?.durezaApos === 2
  && aut.planoDurezaObjetoLB?.({ alvo: "imaginaria", dureza: 4, danoBase: 9 })?.dissipa === false);
check("Absorção: grau aplicado, subtrai total, zero destrói; multi reduz antes de dividir (p.275)",
  aut.planoDurezaObjetoLB?.({ alvo: "absorcao", absorcao: 10, danoBase: 3, grauDano: 2 })?.absorcaoApos === 4
  && aut.planoDurezaObjetoLB?.({ alvo: "absorcao", absorcao: 6, danoBase: 3, grauDano: 2 })?.destruido === true
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", dureza: 3, danoBase: 8, multiAtaque: true })?.reduzAntesDivisao === true);
check("Dureza forjada não cunha (string/negativo/alvo inventado)",
  aut.planoDurezaObjetoLB?.({ alvo: "objeto", dureza: "5", danoBase: 5 })?.ok === false
  && aut.planoDurezaObjetoLB?.({ alvo: "objeto", dureza: -1, danoBase: 5 })?.ok === false
  && aut.planoDurezaObjetoLB?.({ alvo: "parede", dureza: 5, danoBase: 5 })?.ok === false);

// --- Plano regras gerais das condições (LB p.276) ---
const ger = aut.planoCondicoesGeraisLB?.({ condicoes: ["fatigado", "exausto", "sangrando", "sangrando"],
  penalidadesPrecisao: [-1, -3, -1] });
check("Gerais: soma teto -3, um teste por condição repetida, mais grave substitui (p.276)",
  ger?.penalidadePrecisaoTotal === -3 && ger?.testesParaLivrar === 4
  && ger?.penalidadeDaPropriaNoTesteLivrar === false
  && ger?.paresMaisGrave?.some((p) => p.menosGrave === "fatigado" && p.maisGrave === "exausto"));
check("Cadeias mais grave do livro (pp.276-278)",
  cfg.CONDICAO_MAIS_GRAVE_LB?.assustado === "amedrontado"
  && cfg.CONDICAO_MAIS_GRAVE_LB?.amedrontado === "aterrorizado"
  && cfg.CONDICAO_MAIS_GRAVE_LB?.aterrorizado === "indefeso"
  && cfg.CONDICAO_MAIS_GRAVE_LB?.atordoado === "indefeso"
  && cfg.CONDICAO_MAIS_GRAVE_LB?.impedido === "indefeso"
  && cfg.CONDICAO_MAIS_GRAVE_LB?.lento === "fatigado"
  && cfg.CONDICAO_MAIS_GRAVE_LB?.fatigado === "exausto"
  && cfg.CONDICAO_MAIS_GRAVE_LB?.exausto === "inconsciente"
  && cfg.CONDICAO_MAIS_GRAVE_LB?.tonto === "atordoado");
check("Gerais forjado não cunha (id inventado/penalidade string)",
  aut.planoCondicoesGeraisLB?.({ condicoes: ["inventada"] })?.ok === false
  && aut.planoCondicoesGeraisLB?.({ condicoes: ["fatigado"], penalidadesPrecisao: ["-3"] })?.ok === false);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
