// R36 Frente 2 — H1 pp.57-62: Kamijutsu completo (Kami Ninpou
// pp.57-58, Anjo Nv5/Julgamento Nv6/Emissario Nv10 pp.59-60,
// Shikigami no Mai Nv1-2 pp.60-61) + Nintaijutsu container e
// Forca Bruta Nv1 (pp.61-62). Para na p.63 (Elbow). GAS nao revisa
// (so lista Kamijutsu em Projetar/Repelir/Cegante, GAS pp.49-51);
// H2 nao cita o bloco.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const kami = cfg.efeitosDeHijutsu("kamijutsu");
const ef = (id) => kami.find((e) => e.id === id);
const det = (id) => cfg.HIJUTSU_DETALHES.find((h) => h.id === id);
const lote = (id, o) => aut.planoLote4H1H2("kamijutsu", id, o);
const linhas = (p) => (p?.linhas ?? []).join(" ");

// H1 pp.58/60: com Shikigami no Mai, Kami ganha Algemar/Orbe/
// Barreira/Prisao de Agua (Suiton) — derivados do catalogo comum,
// marcados so-com-Shikigami (gate estruturado p/ Frente 1).
check("Kami: extras do Shikigami presentes com nivel do catalogo comum (Algemar 6, Orbe 2, Barreira 3, Prisao de Agua 3)",
  ef("algemar")?.nivel === 6 && ef("orbe")?.nivel === 2
  && ef("barreira")?.nivel === 3 && ef("prisaoDeAgua")?.nivel === 3);
check("Kami: extras marcados so com Shikigami no Mai + requerAptidaoId (H1 pp.58/60)",
  ["algemar", "orbe", "barreira", "prisaoDeAgua"].every((id) =>
    /Shikigami/.test(ef(id)?.descricao ?? "")
    && ef(id)?.requerAptidaoId === "shikigamiNoMaiNivel1"));
check("Kami: base H1 p.58 (10 efeitos) + GAS Projetar/Repelir/Cegante, sem duplicar",
  ["canhao", "criarArma", "raio", "flechas", "soproDestrutivo", "coluna",
    "lanca", "missil", "ricochete", "correnteza", "projetar", "repelir",
    "cegante"].every((id) => kami.filter((e) => e.id === id).length === 1));
check("planoLote4 Kami extra (Orbe): nao retorna null, custo nivel usado e +1/+1 do Shikigami na linha",
  (() => { const p = lote("orbe", { nivelUsado: 4, espirito: 6 });
    return p && p.subAcoes.some((s) => s.custoChakra === 4)
      && /Shikigami/.test(linhas(p)); })());

// Containers: mecanica/pre-requisitos fechados (padrao R35).
check("Container Kamijutsu: mecanica completa (alcance/tamanho/+1/desvantagem Katon/material/Trabalho Duro/PK) e pre-req Shikigami",
  /10m \+2m/.test(det("kamijutsu").mecanica) && /Katon/.test(det("kamijutsu").mecanica)
  && /Trabalho Duro/.test(det("kamijutsu").mecanica)
  && /Kami Ninpou 4/.test(det("kamijutsu").preRequisitos));
check("Container Nintaijutsu: pre-req Forca 2/Velocista/Ataque em Movimento; mecanica dano/Dif 7/toque/avanco 10m/restricoes",
  /Força 2/.test(det("nintaijutsu").preRequisitos)
  && /Velocista/.test(det("nintaijutsu").preRequisitos)
  && /7 \+ nível/.test(det("nintaijutsu").mecanica)
  && /10m/.test(det("nintaijutsu").mecanica)
  && /Toque/.test(det("nintaijutsu").mecanica));

// H1 p.60: Shikigami soma +1 dano/+1 Dif CUMULATIVO ao +1 do Kami.
// Julgamento exige Shikigami Nv2: dano fixo = comum+2, Dif comum+1.
check("Julgamento (H1 p.59): dano fixo comum+2 e Dif comum+1 (Kami +1 e Shikigami +1/+1 cumulativos)",
  (() => { const p = lote("julgamento", { nivelUsado: 6, espirito: 6 });
    return p.custoChakra === 6 && /dano fixo = dano base comum 11/.test(linhas(p))
      && /Dif comum 19/.test(linhas(p)); })());
check("Julgamento com Arte (pericia-chave opcional H1 p.58): parametros pela Arte",
  (() => { const p = lote("julgamento",
      { nivelUsado: 6, espirito: 2, arte: 10, usarArte: true });
    return /dano base comum 13/.test(linhas(p)) && /Dif comum 21/.test(linhas(p)); })());
check("Kami Ninpou com Shikigami Nv2: sem desvantagem Katon e +2 dano/+1 Dif na linha (H1 pp.60-61)",
  (() => { const p = lote("kamiNinpou",
      { nivelUsado: 6, espirito: 6, nivelShikigami: 2 });
    return /sem desvantagem/.test(linhas(p)) && /\+2 de dano/.test(linhas(p)); })());
check("Shikigami Nv1 com Arte: PK maximo 3xArte (H1 p.60)",
  /PK máximo 30/.test(linhas(lote("shikigamiNoMaiNivel1",
    { espirito: 4, arte: 10, usarArte: true }))));
check("Anjo de Papel com Arte: Voo = Arte; Voo Rapido 1 PK acao nao consta (livro silente); Flechas custo 3",
  (() => { const p = lote("anjoDePapel",
      { nivelUsado: 5, espirito: 4, arte: 9, usarArte: true });
    const vr = p.subAcoes.find((s) => s.id === "vooRapido");
    return /Voo nível 9/.test(linhas(p)) && vr?.custoPk === 1
      && vr?.acao === "ver texto"
      && p.subAcoes.find((s) => s.id === "flechas")?.custoChakra === 3
      && p.subAcoes.find((s) => s.id === "voar")?.custoPk === 2; })());
check("Emissario Divino com Arte: area triplo do tamanho comum pela Arte, dano 2x nivel, estagios 10/12/0 PK",
  (() => { const p = lote("emissarioDivino",
      { nivelUsado: 10, espirito: 4, arte: 8, usarArte: true });
    return /diâmetro 24 m/.test(linhas(p)) && /dano 20/.test(linhas(p))
      && p.subAcoes.map((s) => s.custoPk).join(",") === "10,12,0"; })());

// Planos puros novos delegando helpers (parcial honesto sem
// consumidor novo, padrao planoJitonH1/planoJuuinkaH1).
check("planoKamijutsuH1: parametros, permitidos base/extras, PK e dano delegando planoDanoKami",
  typeof aut.planoKamijutsuH1 === "function" && (() => {
    const p = aut.planoKamijutsuH1({ nivel: 6, espirito: 6, nivelShikigami: 1 });
    return p.alcanceMetros === 22 && p.tamanhoMaximoMetros === 6
      && p.danoAdicional === 2 && p.difAdicional === 1
      && p.efeitosPermitidos.length === 10
      && p.efeitosComShikigami.includes("prisaoDeAgua")
      && p.pontosKamiMaximo === 18 && p.desvantagemContraKaton === true
      && p.danoKami(5, 20, "fogo").pkGasto
        === aut.planoDanoKami({ dano: 5, pkAtual: 20, nivelShikigami: 1, tipoDano: "fogo" }).pkGasto; })());
check("planoNintaijutsuH1: dano/Dif com 1/2 Forca cima, avanco, restricoes, Forca Bruta custo 0",
  typeof aut.planoNintaijutsuH1 === "function" && (() => {
    const p = aut.planoNintaijutsuH1({ nivel: 5, forca: 7 });
    return p.danoComum === 9 && p.difResistencia === 16
      && p.alcance === "toque" && p.avancoRapido.distanciaMinimaMetros === 10
      && p.forcaBruta.custoChakra === 0 && p.forcaBruta.usaDanoComum === false
      && p.preRequisitos.forca === 2; })());

// Ja correto conferido numero a numero.
check("planoDanoKami: fogo dobra PK so no Nv1; Nv2 sem dobra; resto na Vitalidade (H1 pp.60-61)",
  aut.planoDanoKami({ dano: 5, pkAtual: 20, nivelShikigami: 1, tipoDano: "katon" }).pkGasto === 10
  && aut.planoDanoKami({ dano: 5, pkAtual: 20, nivelShikigami: 2, tipoDano: "katon" }).pkGasto === 5
  && aut.planoDanoKami({ dano: 5, pkAtual: 3, nivelShikigami: 2 }).danoVitalidade === 2);
check("Nintaijutsu Forca Bruta (H1 p.62): custo 0, Punho de Ferro sem dano comum; container dano/Dif fechados",
  (() => { const fb = aut.planoLote4H1H2("nintaijutsu", "forcaBruta",
      { nivelUsado: 1, forca: 6 });
    const cont = aut.planoLote4H1H2("nintaijutsu", "nintaijutsuPoder",
      { nivelUsado: 5, forca: 7 });
    return fb.subAcoes.some((s) => s.custoChakra === 0)
      && /Punho de Ferro/.test(linhas(fb))
      && /Nv 5 = 9/.test(linhas(cont)) && /= 16/.test(linhas(cont)); })());
check("Catalogo exclusivos: Anjo 5/Julgamento 6/Emissario 10/Shikigami pre-reqs no texto (H1 pp.59-61)",
  ef("anjoDePapel")?.nivel === 5 && ef("julgamento")?.nivel === 6
  && ef("emissarioDivino")?.nivel === 10
  && /Kami Ninpou 4; Arte ou Espírito 9/.test(ef("shikigamiNoMaiNivel1")?.descricao ?? "")
  && /Fuuinjutsu 8/.test(ef("emissarioDivino")?.descricao ?? ""));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
