// Frente 1 R12 2026-12-28 — gancho R11 + vizinhos sem trava.
// Reproduz antes:
// 1. Aburame (LB pp.147-150): helper lidarKikai existe (R11) mas
//    documents não passa lidarComAnimais no ctxRestrito nem no
//    ctx do _consequenciaRestritaFluxo — Mushidama/Mushi Kame/
//    Interferência caem no Espírito no clique real.
// 2. Executores com gate mas sem trava anti-duplo-clique:
//    usarCanhaoRestrito/usarEfeitoClaHijutsu (pagam chakra/meta,
//    duplo clique paga 2x), rollNikudanSensha/rollChoudanBakugeki/
//    rollMembrosDeFerro (pagam + rolam ataque 2x), usarOlfato
//    (paga + sussurra 2x), rollPrestarAjuda (grava bônus 2x),
//    rollAtrasarIniciativa (grava tracker/flag + card 2x),
//    rollLancarProjetil (consome mira/projétil 2x).
// 3. rollIniciativa sem gate nem trava: estranho rola iniciativa
//    alheia, grava flag/combatente; duplo clique re-rola.
// 4. rollCuraIryou sem gate do médico nem trava: dono do paciente
//    chama médico alheio e cura sem pagar (custo mora no usar()
//    do item); duplo clique cura 2x por um custo.
import { readFileSync } from "node:fs";
import { planoConsequenciaRestrito, planoBuffRestrito }
  from "./module/restritos-consequencia.mjs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const trecho = (ini, fim) => {
  const a = doc.indexOf(ini); if (a < 0) return "";
  const b = doc.indexOf(fim, a + ini.length);
  return b < 0 ? doc.slice(a) : doc.slice(a, b);
};

// 1. ctxRestrito (Aplicar efeito) passa a perícia real da ficha
// Decisao 13: ctx mora na fonte unica _planoBuffDoCard.
const aplicar = trecho("static _planoBuffDoCard(origem, f",
  "static async aplicarEfeitoPoderChat");
t("ctxRestrito passa lidarComAnimais da ficha (lidarAnimais)",
  /lidarComAnimais:\s*origem\.pericia\?\.\("lidarAnimais"\)/.test(aplicar));
// ctx do fluxo (consequência só no acerto) idem
const fluxo = trecho("async _consequenciaRestritaFluxo(defensor, ataque)",
  "async _consequenciasResistenciaFluxo");
t("ctx do fluxo passa lidarComAnimais da ficha",
  /lidarComAnimais:\s*this\.pericia\?\.\("lidarAnimais"\)/.test(fluxo));

// Valores R11 com o ctx que documents passa (Esp 4/Lidar 12/Nv4):
// Mushidama dano 10, Mushi Kame dureza 10, Interferência Dif 18.
const ctx = { nivelUsado: 4, comprado: 10, espirito: 4,
  lidarComAnimais: 12 };
t("mushidama dano usa Lidar (10, não Espírito 6)",
  planoConsequenciaRestrito("aburame", "mushidama", ctx).danoBase === 10);
t("mushi kame dureza usa Lidar (10)",
  planoBuffRestrito("aburame", "mushiKame", ctx).durezaImaginaria === 10);
t("interferência Dif usa Lidar (18)",
  /Dif comum 18/.test(planoBuffRestrito("aburame", "interferencia",
    { ...ctx, nivelUsado: 3 }).nota));
// Fallback sem Lidar no ctx não quebra (cai no Espírito, R11)
t("sem lidar no ctx, fallback Espírito (6) sem quebrar",
  planoConsequenciaRestrito("aburame", "mushidama",
    { nivelUsado: 4, comprado: 10, espirito: 4 }).danoBase === 6
  && planoBuffRestrito("aburame", "mushiKame",
    { nivelUsado: 4, comprado: 10, espirito: 4 }).durezaImaginaria === 6);
// Lidar forjado (string/NaN) não cunha número: fallback Espírito
t("lidar string/NaN cai no Espírito",
  planoConsequenciaRestrito("aburame", "mushidama",
    { ...ctx, lidarComAnimais: "99" }).danoBase === 6
  && planoConsequenciaRestrito("aburame", "mushidama",
    { ...ctx, lidarComAnimais: NaN }).danoBase === 6);

// 2. Travas (wrapper público; interno preserva o corpo)
const trava = (nome, ini, fim, grupo) =>
  t(`${nome} com trava anti-duplo-clique`,
    trecho(ini, fim).includes(`_comTravaAtor("${grupo}"`));
trava("usarCanhaoRestrito", "async usarCanhaoRestrito(",
  "async _usarCanhaoRestritoInterno", "canhao-restrito");
trava("usarEfeitoClaHijutsu", "async usarEfeitoClaHijutsu(",
  "async _usarEfeitoClaHijutsuInterno", "efeito-cla-hijutsu");
trava("rollNikudanSensha", "async rollNikudanSensha(",
  "async _rollNikudanSenshaInterno", "rollNikudanSensha");
trava("rollChoudanBakugeki", "async rollChoudanBakugeki(",
  "async _rollChoudanBakugekiInterno", "rollChoudanBakugeki");
trava("rollMembrosDeFerro", "async rollMembrosDeFerro(",
  "async _rollMembrosDeFerroInterno", "rollMembrosDeFerro");
trava("usarOlfato", "async usarOlfato(",
  "async _usarOlfatoInterno", "usar-olfato");
trava("rollPrestarAjuda", "async rollPrestarAjuda(",
  "async _rollPrestarAjudaInterno", "rollPrestarAjuda");
trava("rollAtrasarIniciativa", "async rollAtrasarIniciativa(",
  "async _rollAtrasarIniciativaInterno", "rollAtrasarIniciativa");
trava("rollLancarProjetil", "async rollLancarProjetil(",
  "async _rollLancarProjetilInterno", "rollLancarProjetil");

// 3. rollIniciativa gate + trava
const inic = trecho("async rollIniciativa()",
  "_flagAptidao(nome)");
t("rollIniciativa com gate dono/mestre",
  inic.includes("_motivoGateUso"));
t("rollIniciativa com trava anti-duplo-clique",
  inic.includes('_comTravaAtor("iniciativa"'));

// 4. rollCuraIryou gate do médico + trava
const cura = trecho("async rollCuraIryou(",
  "async rollInyuShoumetsu");
t("rollCuraIryou com gate dono/mestre do médico",
  cura.includes("_motivoGateUso"));
t("rollCuraIryou com trava anti-duplo-clique",
  cura.includes('_comTravaAtor("cura-iryou"'));

t("diligente não consome 1x/cena se iniciativa não rolou",
  trecho("async refazerIniciativaDiligente()",
    "async rollCambalhota").includes("if (!roll)"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
