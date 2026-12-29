// R35 Frente 2 — H1 pp.53-57: Jiton (pp.53-54) + Juuinka
// (pp.54-57). Para na p.57 (Kamijutsu). GAS nao revisa o bloco
// (so cita Jiton); H2 pp.63-69 Jiton II SUBSTITUI o Jiton do H1
// (nao usar os dois) — conferir o H1 contra o substituto vigente.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const jiton = cfg.efeitosDeHijutsu("jiton2");
const ef = (id) => jiton.find((e) => e.id === id);
const det = (id) => cfg.HIJUTSU_DETALHES.find((h) => h.id === id);

// Jiton H1 p.53 x Jiton II H2 pp.65/67: Sabaku exclusivos menos
// Armadura de Areia/Piramide (Sakin) e menos tambem Terceiro
// Olho (Satetsu). Areia Especial tem compra OBRIGATORIA.
check("Jiton: Areia Especial presente Nv2 custo 0 compra obrigatoria (H1 p.53; H2 pp.65/67)",
  ef("areiaEspecial")?.nivel === 2 && ef("areiaEspecial")?.custoChakra === 0
  && /obrigat/i.test(ef("areiaEspecial")?.descricao ?? ""));
check("Jiton: Prisao de Areia Nv5 e Areia Suspensa Nv5 custo 2 presentes (Sabaku H1 pp.33-34)",
  ef("prisaoAreia")?.nivel === 5 && ef("areiaSuspensa")?.nivel === 5
  && ef("areiaSuspensa")?.custoChakra === 2);
check("Jiton: Terceiro Olho Nv3 so Sakin (Satetsu exclui, H2 p.67; H1 p.53 idem)",
  ef("terceiroOlho")?.nivel === 3
  && /Sakin/.test(ef("terceiroOlho")?.descricao ?? "")
  && /Satetsu/.test(ef("terceiroOlho")?.descricao ?? ""));
check("Jiton: Armadura de Areia e Piramide fora nas duas vertentes (H1 p.53; H2 pp.65/67)",
  !ef("armaduraAreia") && !ef("piramide"));
check("Jiton: fonte unica Sabaku (descricao vem do Ichibi, sem copia divergente)",
  (() => { const ichi = cfg.TABELAS_BIJUU.find((b) => b.id === "ichibi")
      .efeitos.find((e) => e.id === "prisaoAreia");
    return (ef("prisaoAreia")?.descricao ?? "").includes(ichi.descricao.slice(0, 60)); })());
check("Jiton: Areia Selada Nv3 pre-req Int6+Areia Especial alcancavel (H1 pp.53-54; H2 pp.65-66)",
  ef("areiaSelada")?.nivel === 3 && !!ef("areiaEspecial")
  && cfg.planoAreiaSelada(5, 0).preRequisitoInteligencia === 6
  && cfg.planoAreiaSelada(5, 0).custoChakra === 5
  && cfg.planoAreiaSelada(5, 5).acaoUso === "liberar");
check("Jiton: Projetil Venenoso do H1 (Nv5 Veneficio 8) nao coexiste com Jiton II; Areia de Ferro Venenosa Nv6 Veneficio 12 no lugar (H2 p.69)",
  !ef("projetilVenenoso") && ef("areiaDeFerroVenenosa")?.nivel === 6
  && /Venefício 12/.test(ef("areiaDeFerroVenenosa")?.descricao ?? ""));
check("Jiton: restricao de elemento so Fuuton/Doton (H1 p.53; H2 pp.65/67)",
  JSON.stringify(cfg.RESTRICOES_ELEMENTO.jiton2.permitidos) === '["doton","fuuton"]');
check("Jiton: mecanica do container completa (vertente, Areia Especial obrigatoria, Genialidade 5/1 Especial, Fuuton+Doton gratis 1 Canhao pelo Jiton)",
  /Areia Especial/.test(det("jiton2").mecanica)
  && /Genialidade/.test(det("jiton2").mecanica)
  && /Fuuton/.test(det("jiton2").mecanica) && /Doton/.test(det("jiton2").mecanica));
check("planoJitonH1: vertentes/exclusoes/genialidade/elementos delegando planoAreiaSelada",
  typeof aut.planoJitonH1 === "function" && (() => {
    const p = aut.planoJitonH1({ nivel: 5, espirito: 6 });
    return p.substituidoPorJitonII === true
      && p.sakin.sabakuExcluidos.includes("armaduraAreia")
      && !p.sakin.sabakuExcluidos.includes("terceiroOlho")
      && p.satetsu.sabakuExcluidos.includes("terceiroOlho")
      && p.genialidade.aptidoes.length === 5
      && p.genialidade.aptidoesEspeciaisMaximas === 1
      && p.fuutonDotonGratis === 1 && p.areiaEspecialObrigatoria === true
      && p.areiaSelada.custoChakra === cfg.planoAreiaSelada(5, 0).custoChakra
      && p.projetilVenenosoH1.nivelMin === 5
      && p.projetilVenenosoH1.preRequisitoVeneficio === 8
      && p.projetilVenenosoH1.danoPorProjetil === 2; })());
check("planoLote4 jiton2 prisaoAreia/areiaEspecial: linhas do Sabaku, nao generico Sakin",
  (() => { const a = aut.planoLote4H1H2("jiton2", "areiaEspecial", { nivelUsado: 5, espirito: 6 });
    const b = aut.planoLote4H1H2("jiton2", "prisaoAreia", { nivelUsado: 5, espirito: 6 });
    return (a?.linhas ?? []).join(" ").includes("compartimento")
      && (b?.linhas ?? []).join(" ").includes("Funeral"); })());

// Juuinka H1 pp.54-57
const juu = cfg.efeitosDeHijutsu("juuinka");
const jef = (id) => juu.find((e) => e.id === id);
check("Juuin Jutsu (H1 p.55): Padrao 50m custo 10, Fuuinjutsu10/Ocultismo20/Medicina20, 4h soma 24+",
  jef("juuinJutsu")?.custoChakra === 10
  && /Fuuinjutsu 10, Ocultismo 20, Medicina 20/.test(jef("juuinJutsu").descricao)
  && /24 ou mais/.test(jef("juuinJutsu").descricao));
check("Juuinka Ichi/Ni (H1 pp.56-57): Vit 8/4, Esp/Vig 8/10, 2 bonus, Acelerado+Chakra20 trocaveis",
  jef("juuinkaIchi")?.custoVitalidade === 8 && jef("juuinkaNi")?.custoVitalidade === 4
  && aut.planoJuuinka({ estagio: 2, escolhidos: ["forca", "durezaCorpo"] }).chakraCena === 20
  && aut.planoJuuinka({ estagio: 1, escolhidos: ["forca", "danoBase"] }).totais.forca === 4);
check("Juuinka: mecanica do container com incompatibilidade Senninka/Senjutsu (H1 p.54)",
  /Senninka/.test(det("juuinka").mecanica) && /Senjutsu/.test(det("juuinka").mecanica));
check("planoJuuinkaH1: aquisicao/incompatibilidade/pre-reqs/sem-controle/Ceu/Terra (H1 pp.54-57)",
  typeof aut.planoJuuinkaH1 === "function" && (() => {
    const p = aut.planoJuuinkaH1({ selo: "ceu" });
    const t = aut.planoJuuinkaH1({ selo: "terra" });
    return p.incompativelCom.includes("senninka") && p.incompativelCom.includes("senjutsu")
      && p.juuinJutsu.custoChakra === 10 && p.juuinJutsu.alcanceMetros === 50
      && p.juuinJutsu.somaMinimaAdaptacao === 24 && p.juuinJutsu.horasInconsciente === 4
      && p.ichi.custoVitalidade === 8 && p.ichi.preRequisitoEspOuVig === 8
      && p.ni.custoVitalidade === 4 && p.ni.preRequisitoEspOuVig === 10
      && p.semControle.exaustoMinutos === 30 && p.aoDesativar.fatigadoMinutos === 30
      && p.seloExtra.vooNivel === 2 && p.seloExtra.deslocamentoExtraMetros === 3
      && p.seloExtra.asas.danoArma === 3
      && t.seloExtra.precisaoAgilidade === 1 && t.seloExtra.cauda.danoArma === 5
      && t.seloExtra.cauda.forcaMinima === 12; })());

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
