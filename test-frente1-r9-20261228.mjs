// Frente 1 R9 2026-12-28 — ganchos R8 + recorte novo (regiões).
// Reproduz antes:
// (b) Energizar em arma arremessável sem consumo de projéteis
//     (lança/sai em CD, minProjeteis null) não marca
//     projetilArremessado — Energizar não encerra no turno
//     seguinte (LB p.100; GAS p.52). Só a baixa de estoque marcava.
// Recorte novo: executores de região sem gate dono/mestre —
//     criarRegiaoAreaEfemera (região forjada em nome alheio
//     alimenta tick da Nuvem e dano em área do outro),
//     criarRegiaoKumoSoukei e recolherKumoSoukei (cria/apaga
//     região em todas as cenas em nome alheio; espelho do
//     removerRegioesAreaEfemeras corrigido na R8). Kumo também
//     aceitava x/y NaN no shape.
// (a) Nuvem sem Aplicar: decisão de fluxo registrada no
//     relatório R9 (padrão dos buffs LB) — sem mudança aqui.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// (b) Energizar arremessável sem consumo
const preparo = trecho(doc, "_prepararAtaque(habilidadeId", "async _consumirModosAtaque");
t("preparo CD sem poder carrega o item da arma arremessada",
  /armaItemId/.test(preparo));
t("preparo saneado do fluxo preserva armaItemId (string presa)",
  /armaItemId/.test(trecho(doc, "static _sanearPreparoFluxo",
    "static _preparoSeguroFluxo")));
const consumir = trecho(doc, "async _consumirModosAtaque(preparo)",
  "async _consumirModosDefesa");
t("consumo do ataque marca Energizar da arma arremessada em CD",
  /_marcarEnergizarArremessado|armaItemId/.test(consumir));
t("marcação revalida: item equipado do inventário + id no AE",
  /armasEnergizadasIds/.test(trecho(doc, "_marcarEnergizarArremessado",
    "Valida as ferramentas"))
  && /equipada === true/.test(trecho(doc, "_marcarEnergizarArremessado",
    "Valida as ferramentas")));
t("arma de Disparo não marca (arco não é arremessado)",
  /Disparo/.test(trecho(doc, "_marcarEnergizarArremessado",
    "Valida as ferramentas")));
t("fonte única de marcação: baixa de projétil usa o mesmo helper",
  trecho(doc, "async _consumirProjeteis(preparo)", "Valida as ferramentas")
    .includes("_marcarProjetilEnergizado"));

// Recorte novo: gate nas regiões
t("criarRegiaoAreaEfemera com gate dono/mestre",
  trecho(doc, "async criarRegiaoAreaEfemera(", "async removerRegioesAreaEfemeras")
    .includes("usuarioPodeControlarAtor"));
t("criarRegiaoKumoSoukei com gate dono/mestre",
  trecho(doc, "async criarRegiaoKumoSoukei(", "async recolherKumoSoukei")
    .includes("usuarioPodeControlarAtor"));
t("recolherKumoSoukei com gate dono/mestre",
  trecho(doc, "async recolherKumoSoukei(", "async ativarBunbunBaika")
    .includes("usuarioPodeControlarAtor"));
t("Kumo Soukei: x/y NaN/forjado não entra no shape",
  /Number\.isFinite/.test(trecho(doc, "_criarRegiaoKumoSoukeiInterno",
    "async recolherKumoSoukei")));

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
