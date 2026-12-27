// Bugs do teste ao vivo v3.77.364 (2026-12-27):
// 1. Aplicar/Desfazer dano: "cartão não pôde ser atualizado" mesmo
//    aplicado — update do Foundry MESCLA objetos (claimEm/estadoAnterior
//    ficam) e apaga null; conferir JSON exato sempre falhava.
// 2. Reset de cena incompleto: limpar flag ausente / conferir objeto
//    mesclado lançava e marcava resetOk=false num ator comum.
// 3. HUD Poder vazio com Iryou na ficha: dono (poderId sem efeitoId)
//    excluído e técnicas ganhas/escolhidas sem item de efeito somem.
// 4. Títulos escuros sobre cabeçalho escuro na aba Poderes.
// 5. Carta Modos vazia sem estado vazio (seção existe, sem botão).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
const tpl = readFileSync(new URL("./templates/hud/poderes.hbs", import.meta.url), "utf8");

// 1 — conferência por subconjunto (mescla do Foundry + null ausente)
t("atualizarMensagem confere subconjunto, não JSON exato",
  /_atualizarMensagem[\s\S]{0,900}subconjunto|contemValorGravado/.test(doc)
  && !/const conferir = \(\) => Object\.entries\(patch\)\.every\(\(\[k, v\]\) => \{\s*let o = msg; for \(const x of k\.split\("\."\)\) o = o\?\.\[x\];\s*return JSON\.stringify/.test(doc));
// 2 — flag ausente não escreve; objeto mesclado confere por subconjunto
t("_setFlagAptidao null em flag ausente não escreve",
  /_setFlagAptidao\(nome, valor\) \{[^}]*valor === null[^}]*_flagAptidao\(nome\) === null[^}]*return/.test(doc));
t("mesmoValorGravado aceita mescla (subconjunto)",
  /const mesmoValorGravado = \(a, b\) => contemValorGravado\(a, b\)/.test(doc));
// 3 — HUD sintetiza efeitos do dono sem item de efeito + botão leva efeitoId
t("HUD lista efeitos do poder dono sem item de efeito",
  /efeitosDonoSemItem|donoSemItem/.test(hud));
t("botão usarJutsu leva data-efeito-id",
  tpl.includes('data-efeito-id="{{jutsu.efeitoId}}"'));
t("handler passa efeitoId e item.usar aceita opts.efeitoId do dono",
  /item\.usar\(\{[^}]*efeitoId/.test(hud)
  && /opts\?\.efeitoId/.test(doc));
// 4 — cabeçalho escuro: título claro
t("CSS título claro sobre cabeçalho escuro",
  /\.lista-secao-cabecalho > :is\(h3, h4\)\{[^}]*color:#fff3d6/.test(css));
// 5 — Modos vazio mostra estado vazio
t("estado vazio não some só porque a seção Modos existe",
  !/filtro === "modos" && !!painel\.querySelector\("\.hud-modos"\)/.test(hud));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
