// R40 Frente 2 — H1 pp.82-92 Armas Especiais (fim do H1):
// regras gerais pp.82-83 + Gunbai 83-84, Hiramekarei 84-85,
// Kabutowari 85-86, Kiba 86-87, Kubikiribocho 87-88, Kusanagi
// 88-89, Nuibari 89-90, Samehada 90-92, Shibuki 92.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const aut = await import("./module/automacao.mjs");
const ctx = { forca: 13, destreza: 12, espirito: 13, inteligencia: 10, chakraTotal: 60 };
const plano = (a) => aut.planoArmaEspecialH1(a, ctx);
const tec = (a, id) => plano(a).tecnicas.find((t) => t.id === id);
const nota = (a, id) => tec(a, id)?.nota ?? "";

// Ja correto: custos fechados e contas derivadas.
check("Custos fechados: Rebatida 4, Espada Explosiva 0, resto null",
  tec("gunbai", "rebatidaDoLeque").custoChakra === 4
  && tec("shibuki", "espadaExplosiva").custoChakra === 0
  && tec("hiramekarei", "armaGigante").custoChakra === null);
check("Contas: Gigante Esp+metade For, Extensa alcance/dano, Gemeas metades, Onda raio/Dif, Kusanagi 5+Int, Raspar metade Esp, teto metade total, Shibuki Dif 7+Esp",
  tec("hiramekarei", "armaGigante").linhas.join(" ").includes("20")
  && tec("hiramekarei", "armaExtensa").linhas.join(" ").includes("9 m")
  && tec("hiramekarei", "espadasGemeas").linhas.join(" ").includes("7")
  && tec("kabutowari", "ondaDeChoque").linhas.join(" ").includes("Dif 20")
  && tec("kusanagi", "expansaoDeLamina").linhas.join(" ").includes("15 m")
  && tec("samehada", "rasparOChakra").linhas.join(" ").includes("7")
  && tec("samehada", "armazenarChakra").linhas.join(" ").includes("30")
  && tec("shibuki", "espadaExplosiva").linhas.join(" ").includes("Dif 20"));

// Divergencias R40 (reproduzem antes da correcao).
check("Regras gerais pp.82-83 completas: aquisicao livre/aprovacao criacao, unica, perder, preco qualquer, dureza nao ignoravel, Energizar/semelhantes, proficiencia -3 basico/bloqueio",
  /aquisição livre/i.test(plano("gunbai").regrasGerais)
  && /aprovação do Mestre/i.test(plano("gunbai").regrasGerais)
  && /única/i.test(plano("gunbai").regrasGerais)
  && /não pode ser ignorada/i.test(plano("gunbai").regrasGerais)
  && /semelhantes/i.test(plano("gunbai").regrasGerais));
check("Plano delega tabela do catalogo e traz tipo/pre-requisito do livro",
  plano("gunbai").tabela?.danoArma === 3 && plano("kiba").tabela?.danoArma === 2
  && plano("kubikiribocho").tabela?.danoArma === 6
  && plano("nuibari").tabela?.alcance === "15 m"
  && /Longa/.test(plano("gunbai").tipoEspecial)
  && /Espírito 12/.test(plano("samehada").preRequisito)
  && /Raiton 5/.test(plano("kiba").preRequisito)
  && /Ataque em Movimento/.test(plano("nuibari").preRequisito));
check("Gunbai: Escudo anula secundarios; Rebatida so Maestria (Fuuton) de bonus de precisao",
  /secundários/i.test(nota("gunbai", "escudoDoLeque"))
  && /Maestria/.test(nota("gunbai", "rebatidaDoLeque")));
check("Kabutowari: Cortar e Esmagar (Ambidestria) gateia Destruir Absorcao/Defesa",
  /Ambidestria/.test(nota("kabutowari", "destruirAbsorcao"))
  && /Ambidestria/.test(nota("kabutowari", "destruirDefesa")));
check("Kiba Espada de Raios: origens Ninpou/Raiton/Katon e Meteoros exige Raiton 9",
  /Meteoros.*Raiton 9|Raiton 9.*Meteoros/.test(nota("kiba", "espadaDeRaios")));
check("Kubikiribocho Fragilidade: dureza nao diminui, quebrada dano +3",
  /não diminui|não é diminuída/.test(nota("kubikiribocho", "fragilidade"))
  && /\+3/.test(nota("kubikiribocho", "fragilidade")));
check("Kusanagi Corte Perfeito: arma comum bloqueada por voce tambem destruida",
  /bloqueada por você|que você bloqueia|bloqueio seu/.test(nota("kusanagi", "cortePerfeito")));
check("Samehada tem Cheiro do Chakra (Sensor so Chakra Expandido)",
  !!tec("samehada", "cheiroDoChakra")
  && /Chakra Expandido/.test(nota("samehada", "cheiroDoChakra")));
check("Samehada Morder arremessada nao impede; Fusao esconder apaga presenca de sensor",
  /arremess/.test(nota("samehada", "morderOChakra"))
  && /sensor/i.test(nota("samehada", "fusaoDoCorpo")));
check("Absorcao de Sangue sem estado = absorcao cheia (50), nao 10",
  aut.transicaoArmaEspecialH1("kubikiribocho", "absorcaoDeSangue", {}, ctx).estado.absorcao === 50);
check("Transferir Chakra 1x/rodada alem de 4x/dia",
  (() => { const r1 = aut.transicaoArmaEspecialH1("samehada", "transferirChakra",
      { chakraArmazenado: 30 }, { ...ctx, rodada: 3, quantidade: 5 });
    const r2 = aut.transicaoArmaEspecialH1("samehada", "transferirChakra",
      r1.estado, { ...ctx, rodada: 3, quantidade: 5 });
    const r3 = aut.transicaoArmaEspecialH1("samehada", "transferirChakra",
      r1.estado, { ...ctx, rodada: 4, quantidade: 5 });
    return r1.ok && !r2.ok && r3.ok; })());
check("Limites ja corretos: Hiramekarei 3+3 bloqueia Gemeas; Shibuki recarga; Replicacao 1x",
  !aut.transicaoArmaEspecialH1("hiramekarei", "espadasGemeas", { usosGigante: 3, usosExtensa: 3 }, ctx).ok
  && !aut.transicaoArmaEspecialH1("shibuki", "espadaExplosiva", { ultimaExplosaoRodada: 2 }, { ...ctx, rodada: 3 }).ok
  && !aut.transicaoArmaEspecialH1("kusanagi", "replicacao", { replicacaoUsada: true }, ctx).ok);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
