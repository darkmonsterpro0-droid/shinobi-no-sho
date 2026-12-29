// Frente 2 livros 2026-12-28 — reproduz bugs de passiva (absoluto
// somado como delta / gate sem a compra do livro) antes da correção.
// Fontes: Demolição H2 p.19; Brisa/Capacidade H2 p.131-132;
// Demônio do Vento H1 p.7; Artesão de Ossos H1 p.14-15;
// Usar Armas de Jashin H2 p.43-44; Kyoumei Supika H2 p.49-50.
import assert from "node:assert";
import { planoPassivasH1H2, contextoPassivasH1H2 } from "./module/automacao.mjs";
import { ARMAS_ESPECIAIS_H2 } from "./module/catalogo-equipamentos-livros.mjs";

let ok = 0, total = 0;
const t = (n, f) => { total++; try { f(); ok++; console.log("ok", n); }
  catch (e) { console.log("FAIL", n, String(e.message).slice(0, 160)); } };

const ator = (efeitos, equipamentos = [], extra = []) => ({ items: [
  ...efeitos.map(([origem, id, tipo = "hijutsu"]) => tipo === "cla"
    ? { type: "hijutsu", system: { claId: origem, efeitosEscolhidos: [id] } }
    : { type: "hijutsu", system: { hijutsuId: origem, efeitosEscolhidos: [id] } }),
  ...equipamentos.map((id) => ({ type: "equipamento",
    system: { equipada: true, armaId: id, equipamentoId: id } })),
  ...extra ] });
const passivas = (a, uso) =>
  planoPassivasH1H2(a, contextoPassivasH1H2(a, uso));

// Demolição: dureza de corpo só com Nível 2 comprado (Bakuton 8
// apenas permite comprar de novo — H2 p.19).
t("demolicao corpo sem Nv2 nao ignora", () => {
  const a = ator([["bakuton", "demolicao"]]);
  const p = passivas(a, { origemId: "bakuton", nivelUsado: 8,
    alvo: { tipo: "corpo" } });
  assert.equal(p.totais.ignoraDureza ?? 0, 0);
});
t("demolicao corpo com Nv2 ignora 3", () => {
  const a = ator([["bakuton", "demolicao"]], [],
    [{ type: "talento", system: { aptidaoId: "demolicao", nivel: 2 } }]);
  const p = passivas(a, { origemId: "bakuton", nivelUsado: 8,
    alvo: { tipo: "corpo" } });
  assert.equal(p.totais.ignoraDureza, 3);
});
t("demolicao objeto Bakuton 7 ignora 3 sem Nv2", () => {
  const a = ator([["bakuton", "demolicao"]]);
  const p = passivas(a, { origemId: "bakuton", nivelUsado: 7,
    alvo: { tipo: "objeto" } });
  assert.equal(p.totais.ignoraDureza, 3);
});

// Capacidade dos Ventos: dano de arma do leque afiado 4 -> 5.
// Base do leque na tabela = +2 e o +4 do Afiar nao entra no motor,
// logo o delta sobre a base montada e +3 (total dano de arma 5).
t("capacidade dos ventos delta +3 sobre base do leque", () => {
  const a = ator([["tessenjutsu", "capacidadeDosVentos"]],
    ["lequeGigante"]);
  const p = passivas(a, { cena: { lequeAfiado: true } });
  assert.equal(p.totais.danoBase, 3);
});

// Brisa de Navalha (decisao 5): antes de Fuuton 7 usa a
// aptidao sem cena; 7+ padrao sem mudanca, nem com cena.
// Fuuton 6/Esp 10: total 15, base montada 6+2, delta +7.
t("brisa nao soma no Fuuton 7 comum nem com cena", () => {
  const a = ator([["tessenjutsu", "brisaDeNavalha"]], [],
    [{ type: "jutsu", system: { poderId: "fuuton", nivelComprado: 7 } }]);
  const p = passivas(a, { origemId: "fuuton", efeitoId: "laminaDeVento",
    nivelUsado: 7, espirito: 10, cena: { brisaNavalha: true } });
  assert.equal(p.totais.danoBase ?? 0, 0);
});
t("brisa Fuuton 6 sem cena delta Esp10 = +7", () => {
  const a = ator([["tessenjutsu", "brisaDeNavalha"]], [],
    [{ type: "jutsu", system: { poderId: "fuuton", nivelComprado: 6 } }]);
  const p = passivas(a, { origemId: "fuuton", efeitoId: "laminaDeVento",
    nivelUsado: 6, espirito: 10 });
  assert.equal(p.totais.danoBase, 7);
});

// Demônio do Vento: dano base = Destreza (substitui Des/2 + arma).
// Des 12, Fuuma Lâmina Reta danoArma +3: base comum 6+3=9,
// delta = 12-9 = +3 (não +12).
t("demonio do vento delta substitui base", () => {
  const a = ator([["fuuma", "demonioDoVento", "cla"]],
    ["fuumaLaminaReta"]);
  const p = passivas(a, { destreza: 12 });
  assert.equal(p.totais.danoBase, 3);
});

// Item já conta o dano de arma: passiva não soma de novo.
t("artesao de ossos nao dobra dano do item", () => {
  const a = ator([["kaguya", "artesaoDeOssos", "cla"]], [],
    [{ type: "equipamento", system: { equipada: true,
      snsId: "sns.arma-osso.katana", categoria: "Mediana" } }]);
  const p = passivas(a, { cena: { armaOsso: true } });
  assert.equal(p.totais.danoBase ?? 0, 0);
});
t("usar armas jashin nao dobra dano da lanca", () => {
  const a = ator([["jashin", "usarArmasDeJashin"]], ["lancaRetratil"]);
  const p = passivas(a, {});
  assert.equal(p.totais.danoBase ?? 0, 0);
});
// Kyoumei: nao ha item-equipamento alto-falante no compendio,
// a passiva +2 e o unico caminho do dano de arma (H2 p.49-50).
t("kyoumei soma +2 (sem item no compendio)", () => {
  const a = ator([["jingokuon", "kyoumeiSupika"]],
    ["altoFalanteRessonante"]);
  const p = passivas(a, {});
  assert.equal(p.totais.danoBase, 2);
});

t("alto-falante ressonante existe no catalogo H2 sem dobrar dano", () => {
  const e = ARMAS_ESPECIAIS_H2.find((x) => x.id === "altoFalanteRessonante");
  assert.ok(e); assert.equal(e.danoArma, 0); assert.equal(e.preco, 500);
});
console.log(`${ok}/${total}`);
if (ok < total) process.exit(1);
