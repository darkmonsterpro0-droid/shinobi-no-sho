import assert from "node:assert/strict";
import { resolverEscolhaAptidao, valoresEscolhaAptidao, temAptidaoId,
  efeitoClaHijutsuVisivel, avisosEscolhasAptidoes } from "./module/config.mjs";
import { readFileSync } from "node:fs";
let ok=0,total=0; const t=(n,f)=>{total++;try{f();ok++;}catch(e){console.error("FALHA",n,e.message);}};
const talento=(aptidaoId,escolha={})=>({type:"talento",name:aptidaoId,system:{aptidaoId,restrita:true,escolha}});
const mestre=talento("mestreDeManobras",{tipo:"aptidoesManobra",valor:"ataquePoderoso",valor2:"golpeAtemi"});
t("mestre resolve 2",()=>{const r=resolverEscolhaAptidao(mestre);assert.equal(r.pendente,false);assert.deepEqual(r.valores,["ataquePoderoso","golpeAtemi"]);});
t("valores achatam",()=>assert.deepEqual(valoresEscolhaAptidao([mestre],"mestreDeManobras"),["ataquePoderoso","golpeAtemi"]));
t("manobra escolhida conta posse",()=>{assert.equal(temAptidaoId([mestre],"ataquePoderoso"),true);assert.equal(temAptidaoId([mestre],"voadora"),false);});
t("mestre 1 escolha pendente",()=>assert.equal(resolverEscolhaAptidao(talento("mestreDeManobras",{tipo:"aptidoesManobra",valor:"voadora"})).pendente,true));
t("mestre repetida pendente",()=>assert.equal(resolverEscolhaAptidao(talento("mestreDeManobras",{tipo:"aptidoesManobra",valor:"voadora",valor2:"voadora"})).pendente,true));
const sadico=talento("combatenteSadico",{tipo:"tecnicaSadico",valor:"bastiaoInsano"});
t("sadico resolve",()=>assert.equal(resolverEscolhaAptidao(sadico).pendente,false));
t("tecnica escolhida libera, outra nao",()=>{
  assert.equal(efeitoClaHijutsuVisivel({id:"bastiaoInsano",acao:"Parcial"},{talentos:[sadico]}),true);
  assert.equal(efeitoClaHijutsuVisivel({id:"avancoOfensivo",acao:"Parcial"},{talentos:[sadico]}),false);});
t("segunda compra libera outra",()=>{
  const s2=talento("combatenteSadico",{tipo:"tecnicaSadico",valor:"avancoOfensivo"});
  assert.equal(efeitoClaHijutsuVisivel({id:"avancoOfensivo",acao:"Parcial"},{talentos:[sadico,s2]}),true);});
t("sem escolha nao libera",()=>assert.equal(efeitoClaHijutsuVisivel({id:"bastiaoInsano",acao:"Parcial"},{talentos:[talento("combatenteSadico")]}),false));
t("aviso duplicada entre compras",()=>{
  const a=avisosEscolhasAptidoes([mestre,talento("mestreDeManobras",{tipo:"aptidoesManobra",valor:"ataquePoderoso",valor2:"voadora"})]);
  assert.ok(a.some(x=>/diferentes|repetid/i.test(x)),a.join(";"));});
const docs=readFileSync(new URL("./module/documents.mjs",import.meta.url),"utf8");
const hud=readFileSync(new URL("./module/hud/combat-hud.mjs",import.meta.url),"utf8");
const sheet=readFileSync(new URL("./module/sheets/item-sheet.mjs",import.meta.url),"utf8");
const tpl=readFileSync(new URL("./templates/item/aptidao-restrita.hbs",import.meta.url),"utf8");
t("ativacao exige armado p/ concedida",()=>assert.match(docs,/Mestre de Manobras.*armado|armado.*Mestre de Manobras/s));
t("hud esconde concedida desarmado",()=>assert.match(hud,/valoresEscolhaAptidao.*mestreDeManobras/s));
t("ficha grava valor2 validado",()=>{assert.match(tpl,/system\.escolha\.valor2/);assert.match(sheet,/system\.escolha\.valor2/);});
console.log(`${ok}/${total}`); if(ok!==total)process.exit(1);
