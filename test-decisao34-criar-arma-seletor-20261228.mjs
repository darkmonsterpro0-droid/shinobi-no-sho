// Decisão 34 (2026-12-28): Criar Arma pela aba Poderes escolhe a
// arma da tabela ao usar (LB pp.95-96), em vez de item genérico
// dano 0 criado no Aplicar do cartão.
import { readFileSync } from "node:fs";
import * as config from "./module/config.mjs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const dlg = readFileSync(new URL("./module/dialogo-uso-poder.mjs", import.meta.url), "utf8");
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));
const chave = (o, k) => k.split(".").reduce((a, p) => a?.[p], o);

// Opções do seletor: tabela manda, bloqueada nomeia o motivo.
const opcoes = config.opcoesCriarArma?.({ nivelPoder: 2 });
const porId = Object.fromEntries((opcoes ?? []).map((o) => [o.id, o]));
t("seletor lista armas da tabela com dano/categoria",
  porId.katana?.bloqueada === false && porId.katana?.danoArma > 0
  && !!porId.katana?.categoria && !!porId.kunai);
t("pesada bloqueada no Nv2 com motivo, libera no Nv6",
  porId.espadaGrande?.bloqueada === true && /Nv 6/.test(porId.espadaGrande?.motivo ?? "")
  && config.opcoesCriarArma({ nivelPoder: 6 })
    .find((o) => o.id === "espadaGrande")?.bloqueada === false);
t("disparo/explosivo/excluída bloqueadas com motivo",
  porId.bestaLeve?.bloqueada === true && porId.tarjaExplosivaTabela?.bloqueada === true
  && porId.lequeGigante?.bloqueada === true
  && [porId.bestaLeve, porId.lequeGigante].every((o) => (o?.motivo ?? "").length > 10));
t("arco longo só com Ouro Pegajoso",
  porId.arcoLongoGas?.bloqueada === true
  && config.opcoesCriarArma({ nivelPoder: 2, temOuroPegajoso: true })
    .find((o) => o.id === "arcoLongoGas")?.bloqueada === false);
t("munição liberada (preenche compartimento)",
  porId.flechas?.bloqueada === false);
t("ataque desarmado não é arma criável",
  !porId.ataqueDesarmado);

// Uso pela aba Poderes: seletor antes de debitar, executor completo.
const trechoUsar = doc.slice(doc.indexOf("async usar(opts"),
  doc.indexOf("async usar(opts") + 26000);
t("item.usar intercepta Criar Arma e abre seletor",
  /efeito\.id === "criarArma"/.test(trechoUsar)
  && /abrirDialogoCriarArma/.test(trechoUsar));
t("cancelar não debita (retorna antes do executor)",
  /if \(!armaEscolhida\) return false/.test(trechoUsar));
t("chama rollCriarArma com armaId escolhido",
  /rollCriarArma\([^)]*armaId: armaEscolhida/.test(trechoUsar));
t("diálogo: busca sem acento, opção bloqueada com motivo, sem página",
  /abrirDialogoCriarArma/.test(dlg) && /normalize\("NFD"\)/.test(dlg)
  && /disabled/.test(dlg) && !/LB p\.|pág/.test(
    dlg.slice(dlg.indexOf("abrirDialogoCriarArma"))));
t("i18n do seletor pt=en",
  ["SHINOBI.Loc.CriarArmaEscolher", "SHINOBI.Loc.CriarArmaBuscar",
    "SHINOBI.Loc.CriarArmaCusto"].every((k) =>
    typeof chave(pt, k) === "string" && typeof chave(en, k) === "string"));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
