import assert from "node:assert";
import { readFileSync } from "node:fs";
import * as LB from "./module/lb-onda2.mjs";
let ok=0,total=0; const t=(n,f)=>{total++;try{f();ok++;console.log("ok",n)}catch(e){console.log("FAIL",n,String(e.message).slice(0,160))}};
// Suporte simultâneo LB p.86-87 (inverso do gate Energizar já existente)
t("gate suporte energizar x juuken/bisturi",()=>{
  assert.equal(LB.gateSuporteSimultaneo({ativo:"energizar",novo:"juuken"}).ok,false);
  assert.equal(LB.gateSuporteSimultaneo({ativo:"energizar",novo:"bisturi"}).ok,false);
  assert.equal(LB.gateSuporteSimultaneo({ativo:"juuken",novo:"bisturi"}).ok,false);
  assert.equal(LB.gateSuporteSimultaneo({ativo:"energizar",novo:"energizar"}).ok,true);
  assert.equal(LB.gateSuporteSimultaneo({ativo:"",novo:"juuken"}).ok,true);
  assert.match(LB.gateSuporteSimultaneo({ativo:"energizar",novo:"juuken"}).motivo,/86/);});
t("duas tecnicas de toque / cc+toque",()=>{
  assert.equal(LB.gateTecnicaToque({toqueAtiva:"laminaDeRaios",novaToque:"rasenganBasico"}).ok,false);
  assert.equal(LB.gateTecnicaToque({toqueAtiva:"laminaDeRaios",ataqueCC:true}).ok,false);
  assert.equal(LB.gateTecnicaToque({toqueAtiva:"",novaToque:"rasenganBasico"}).ok,true);
  assert.equal(LB.gateTecnicaToque({toqueAtiva:"laminaDeRaios",novaToque:"laminaDeRaios"}).ok,true);});
// Aéreo/montaria/objeto LB p.269-271,274
t("perturbacao voo grau3 dif e critico",()=>{
  const p=LB.planoPerturbacaoVoo({grauDano:3,precisaoAtaque:12,alado:true});
  assert.equal(p.exigeTeste,true); assert.equal(p.dif,16); assert.equal(p.teste,"acrobacia");
  assert.equal(LB.planoPerturbacaoVoo({grauDano:2,precisaoAtaque:12,alado:true}).exigeTeste,false);
  const c=LB.planoPerturbacaoVoo({grauDano:3,precisaoAtaque:12,alado:true,critico:true});
  assert.equal(c.falhaAutomatica,true);
  const q=LB.planoPerturbacaoVoo({grauDano:3,precisaoAtaque:12,alado:true,sucesso:false,vigor:7});
  assert.equal(q.cai,true); assert.equal(q.danoFixoQueda,7); assert.equal(q.condicao,"caido");});
t("montaria grau3 e susto dif12",()=>{
  const p=LB.planoMontaria({grauDano:3,precisaoAtaque:10,montado:true});
  assert.equal(p.exigeTeste,true); assert.equal(p.dif,14); assert.equal(p.danoQueda,0);
  assert.equal(LB.planoMontaria({susto:true}).difSusto,12);
  assert.equal(LB.planoMontaria({susto:true,tipo:"comum"}).testesSusto.join(","),"lidarAnimais,acrobacia");});
t("alcance metade chao->alado so distancia",()=>{
  assert.equal(LB.alcanceContraAlado({alcance:20,atacanteAlado:false,alvoAlado:true}).alcanceEfetivo,10);
  assert.equal(LB.alcanceContraAlado({alcance:15,atacanteAlado:false,alvoAlado:true}).alcanceEfetivo,8);
  assert.equal(LB.alcanceContraAlado({alcance:20,atacanteAlado:true,alvoAlado:false}).alcanceEfetivo,20);
  assert.equal(LB.alcanceContraAlado({alcance:20,atacanteAlado:false,alvoAlado:false}).alcanceEfetivo,20);});
t("objeto dif5/9 dureza-2 quebra",()=>{
  assert.equal(LB.planoAtacarObjeto({movimento:"imovel",dureza:5,danoBase:4}).dif,5);
  assert.equal(LB.planoAtacarObjeto({movimento:"movel",dureza:5,danoBase:4}).dif,9);
  const d=LB.planoAtacarObjeto({movimento:"imovel",dureza:5,danoBase:4});
  assert.equal(d.quebra,false); assert.equal(d.novaDureza,3);
  const q=LB.planoAtacarObjeto({movimento:"imovel",dureza:5,danoBase:5});
  assert.equal(q.quebra,true); assert.equal(q.excedente,0);
  const f=LB.planoAtacarObjeto({movimento:"imovel",dureza:5,danoFixo:9});
  assert.equal(f.quebra,false); // dureza x2 contra fixo: 9<10
  assert.equal(LB.planoAtacarObjeto({movimento:"imovel",dureza:5,danoFixo:10}).quebra,true);});
// Perícias LB p.37-53
t("usos pericia dif tabela",()=>{
  const usos=LB.USOS_PERICIA_LB;
  const dif=(per,id)=>usos.find(u=>u.pericia===per&&u.id===id)?.dif;
  assert.equal(dif("acrobacia","equilibrioCorda"),16);
  assert.equal(dif("acrobacia","levantarRapido"),18);
  assert.equal(dif("arte","avaliarComum"),8);
  assert.equal(dif("arte","avaliarRaro"),16);
  assert.equal(dif("atletismo","escalarArvore"),12);
  assert.equal(dif("atletismo","natacaoTempestuosa"),16);
  assert.equal(dif("cultura","decifrarIntrincado"),24);
  assert.equal(dif("ocultismo","decifrarSimples"),16);
  assert.equal(dif("concentracao","distracaoCiclone"),8);
  assert.equal(dif("escapar","algemas"),24);
  assert.equal(dif("lidarAnimais","manejar"),8);
  assert.equal(dif("mecanismos","operarMedia"),16);
  assert.equal(dif("mecanismos","fechaduraSuperior"),24);
  assert.equal(dif("prestidigitacao","truqueObjetos"),16);
  assert.equal(dif("procurar","portaSecretaEscondida"),24);
  assert.equal(dif("rastrear","sobrevivenciaDeserto"),20);
  assert.ok(usos.every(u=>u.fonte&&Number.isFinite(u.dif)));});
t("penalidade sem kit arte-5 mecanismos-4",()=>{
  assert.equal(LB.planoUsoPericia("arte","avaliarComum",{temKit:false}).bonus,-5);
  assert.equal(LB.planoUsoPericia("arte","avaliarComum",{temKit:true}).bonus,0);
  assert.equal(LB.planoUsoPericia("mecanismos","fechaduraSimples",{temKit:false}).bonus,-4);
  assert.equal(LB.planoUsoPericia("mecanismos","fechaduraSimples",{temKit:true}).dif,16);
  assert.equal(LB.planoUsoPericia("acrobacia","equilibrioMuro",{temKit:false}).bonus,0);
  assert.equal(LB.planoUsoPericia("arte","inexistente",{}).ok,false);});
t("dialogo pericia existe e ficha/hud shift",()=>{
  const dlg=readFileSync(new URL("./module/dialogo-pericia.mjs",import.meta.url),"utf8");
  assert.match(dlg,/abrirDialogoUsoPericia/); assert.match(dlg,/rollPericia/);
  assert.equal(LB.KIT_PERICIA_LB.arte.kitId,"kitArtesao");
  assert.equal(LB.KIT_PERICIA_LB.mecanismos.kitId,"kitFerramentas");
  const sheet=readFileSync(new URL("./module/sheets/actor-sheet.mjs",import.meta.url),"utf8");
  const hud=readFileSync(new URL("./module/hud/combat-hud.mjs",import.meta.url),"utf8");
  assert.match(sheet,/abrirDialogoUsoPericia/); assert.match(hud,/abrirDialogoUsoPericia/);});
console.log(`${ok}/${total}`); if(ok<total)process.exit(1);
