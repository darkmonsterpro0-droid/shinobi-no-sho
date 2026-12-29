// Caça-quebras lote 2026-12-28 (plano PLANO-CACA-QUEBRAS): reproduz
// as quebras confirmadas antes da correção.
// 3a: executor grava modo {ativo:true}; sentidos exigiam ===true.
// 3b: _gravarModos sem deleção -=; Foundry mescla e modo ressuscita.
// Tile: custo restrito do HUD divergia do executor (34 efeitos).
import { readFileSync } from "node:fs";
import { sentidosDoAtor } from "./module/sensores.mjs";
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHOU:", n); };

const s = sentidosDoAtor({
  rastrear: 5, espirito: 5,
  posse: { byakugan: true, sharingan: true, senjutsu: true, papeis: true },
  modos: { byakugan: { ativo: true }, sharingan: { ativo: true },
    modoEremita: { ativo: true }, shikigamiNoMai: { ativo: true } },
  estado: {}, statuses: [], sentidosAnulados: []
});
const ligado = (frag) => s.find((x) => x.snsId.includes(frag))?.ligado;
t("Byakugan {ativo:true} ligado", ligado("byakugan") === true);
t("Sharingan {ativo:true} ligado", ligado("sharingan") === true);
const s2 = sentidosDoAtor({
  rastrear: 5, espirito: 5, posse: { byakugan: true },
  modos: { byakugan: { ativo: false } }, estado: {}, statuses: [],
  sentidosAnulados: [] });
t("Byakugan {ativo:false} desligado",
  s2.find((x) => x.snsId.includes("byakugan"))?.ligado === false);

const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const gravar = docs.slice(docs.indexOf("_gravarModosInterno") >= 0
  ? docs.indexOf("_gravarModosInterno") : docs.indexOf("async _gravarModos"),
  docs.indexOf("async _gravarModos") + 3000);
t("_gravarModos deleta chave removida com -=",
  /modos\.-=/.test(docs));

const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
t("tile restrito usa cadeia completa de custo (lote4 incluído)",
  /custoBaseEfeitoRestrito|custoTileEfeitoRestrito/.test(hud));
// Escopo: Modos/Equipamentos têm painel próprio; subaba de ação
// aponta o painel genérico, que é o painel dela (frente 3).
const trecho = (ini, fim) => hud.slice(hud.indexOf(ini), hud.indexOf(fim));
t("aria-controls Modos/Equipamentos não força painel genérico",
  !/setAttribute\("aria-controls", "shinobi-hud-painel"\)/.test(
    trecho("_aplicarSubAbaModos() {", "_aplicarDivisaoAcaoHud() {") +
    trecho("_aplicarDivisaoEquipamentosHud() {", "sincronizarRodada(rodada")));
t("#onModo renderiza aptidoes (Sensors)", /"aptidoes"/.test(
  hud.slice(hud.indexOf("static async #onModo(event"), hud.indexOf("static async #onModo(event") + 6000)));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
