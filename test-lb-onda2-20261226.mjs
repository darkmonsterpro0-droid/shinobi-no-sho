// Segunda onda LB 2026-12-26: buffs estado, concentração/sustentada,
// aptidões parciais e regras gerais. Antes: FALHA. Depois: passa.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let m = null;
try { m = await import("./module/lb-onda2.mjs"); } catch { /* falta reproduzida */ }
check("módulo lb-onda2 existe", !!m);
if (m) {
  const { planoBuffLB, resumoBuffsLB, transicaoBuffLB, cadeiaCansaco,
    planoKitUsos, planoPilulaPendente, pilulaDevida, planoSensorLB,
    validarTecnicaAceleradaLB, planoGolpeCarate, consumoPrestarAjuda } = m;
  // Buffs (descrição primeiro; custo/duração do catálogo LB)
  check("Energizar sustentada, dano Esp, bloqueio projétil (LB p.97)",
    planoBuffLB("energizar", { nivelUsado: 4, espirito: 10 })?.duracaoTipo === "sustentada"
    && planoBuffLB("energizar", {}).danoEsp === true
    && planoBuffLB("energizar", {}).bloqueioProjetil === true);
  check("Pele de Pedra dureza comum+2 Doton até fim do turno (LB p.104)",
    planoBuffLB("peleDePedra", { nivelUsado: 6, espirito: 10, poderId: "doton" })?.durezaCorpo === 13
    && planoBuffLB("peleDePedra", {}).expiraFimTurno === true);
  check("Afiar ignora 1, margem -1, dano Esp (LB p.105-106)",
    planoBuffLB("afiar", {})?.ignoraDureza === 1
    && planoBuffLB("afiar", {}).margemCriticoDelta === -1);
  check("Arma Elétrica ignora 1 sustentada (LB p.109-110)",
    planoBuffLB("armaEletrica", {})?.ignoraDureza === 1
    && planoBuffLB("armaEletrica", {}).duracaoTipo === "sustentada");
  check("Névoa Nv2 parcial além 1m; Nv5 total além (LB p.111)",
    planoBuffLB("nevoa", { nivelUsado: 2 })?.camuflagemAlem1m === "parcial"
    && planoBuffLB("nevoa", { nivelUsado: 5 }).camuflagemAlem1m === "total"
    && planoBuffLB("nevoa", { nivelUsado: 5 }).camuflagemAte1m === "parcial");
  check("Imergir contínua, Perito Furtividade, visão 10m (LB p.103)",
    planoBuffLB("imergir", {})?.duracaoTipo === "continua"
    && planoBuffLB("imergir", {}).peritoFurtividade === true
    && planoBuffLB("imergir", {}).visaoMaxM === 10);
  check("Criar Arma cria item; Inflamável combustão +2 (LB p.95/107)",
    planoBuffLB("criarArma", {})?.criaArma === true
    && planoBuffLB("inflamavel", {}).combustaoDanoDelta === 2);
  check("resumoBuffsLB lê AE flags e ignora expirado",
    resumoBuffsLB([{ flags: { "shinobi-no-sho": { buffLB: planoBuffLB("afiar", {}) } } },
      { disabled: true, flags: { "shinobi-no-sho": { buffLB: planoBuffLB("energizar", {}) } } }])
      .ignoraDureza === 1);
  // Concentração/sustentada p.88-89
  check("concentração: dano sem sucesso quebra; Dif 9+2Nv",
    transicaoBuffLB({ duracaoTipo: "concentracao", nivelUsado: 3 },
      { tipo: "dano", sucesso: false }).ativa === false
    && transicaoBuffLB({ duracaoTipo: "concentracao", nivelUsado: 3 },
      { tipo: "dano", sucesso: true }).difQuebra === 15);
  check("sustentada/contínua desativa incapaz/inconsciente",
    transicaoBuffLB({ duracaoTipo: "sustentada" }, { tipo: "incapaz" }).ativa === false
    && transicaoBuffLB({ duracaoTipo: "continua" }, { tipo: "inconsciente" }).ativa === false
    && transicaoBuffLB({ duracaoTipo: "sustentada" }, { tipo: "dano" }).ativa === true);
  // Regras gerais
  check("Exausto+Fatigado/Exausto de novo = Inconsciente (LB p.276)",
    cadeiaCansaco("fatigado", ["exausto"]) === "inconsciente"
    && cadeiaCansaco("exausto", ["exausto"]) === "inconsciente"
    && cadeiaCansaco("fatigado", ["fatigado"]) === "exausto"
    && cadeiaCansaco("fatigado", ["exausto"], { naoAcumula: true }) === null);
  check("kit 5 usos: consome uso, quantidade ceil(usos/5) (LB p.140)",
    planoKitUsos({ usosRestantes: 5, quantidade: 1 }).usosRestantes === 4
    && planoKitUsos({ usosRestantes: 1, quantidade: 1 }).quantidade === 0
    && planoKitUsos({ usosRestantes: 0, quantidade: 0 }).ok === false);
  check("pílula 1h por worldTime (LB p.260)",
    pilulaDevida(planoPilulaPendente({ efeito: "fatigado", agora: 1000 }), 4599) === false
    && pilulaDevida(planoPilulaPendente({ efeito: "fatigado", agora: 1000 }), 4600) === true
    && planoPilulaPendente({ efeito: "fatigado", agora: null }) === null);
  check("Sensor dura até início próximo turno; manter concentração (LB p.83)",
    planoSensorLB({}).expiraInicioProximoTurno === true
    && planoSensorLB({}).manter === "concentracao");
  check("Técnica Acelerada gate LB p.74",
    validarTecnicaAceleradaLB({ acao: "padrao", causaDano: false }).ok === true
    && validarTecnicaAceleradaLB({ acao: "padrao", causaDano: true }).ok === false
    && validarTecnicaAceleradaLB({ acao: "padrao", causaDano: true, danoZero: true }).ok === true
    && validarTecnicaAceleradaLB({ acao: "completa" }).ok === false
    && validarTecnicaAceleradaLB({ acao: "padrao", defensiva: true }).ok === false);
  check("Golpe Caratê objeto ignora 10, corpo 2 (LB p.71)",
    planoGolpeCarate({ alvoObjeto: true }).ignoraDureza === 10
    && planoGolpeCarate({}).ignoraDureza === 2);
  check("Prestar Ajuda pendente consome só no mesmo teste (LB p.37)",
    consumoPrestarAjuda({ tipo: "pericia", id: "medicina", bonus: 2 },
      { tipo: "pericia", id: "medicina" }).bonus === 2
    && consumoPrestarAjuda({ tipo: "pericia", id: "medicina", bonus: 2 },
      { tipo: "pericia", id: "furtividade" }).bonus === 0);
}
// Consumidores ligados em documents (executor+consequência, não só plano)
for (const [nome, re] of [
  ["buffLB consumido no dano Esp", /buffLB\(\)[\s\S]{0,400}danoEsp|danoEsp[\s\S]{0,200}danoBaseCorporal/],
  ["Pele de Pedra na durezaCorpoEfetiva", /durezaCorpoEfetiva\(\) \{[\s\S]{0,900}buffLB/],
  ["AE aplicar grava buffLB + Criar Arma item", /buffLB: planoBuff|criaArma[\s\S]{0,600}createEmbeddedDocuments\("Item"/],
  ["Atordoante direto rola Vigor da vítima", /difVigorAtordoante[\s\S]{0,1200}rollAtributo\("vig"/],
  ["Exausto cadeia no aplicar condição", /cadeiaCansaco/],
  ["kit usos consumido na Medicina", /planoKitUsos|usosRestantesKit/],
  ["Sensor expiração carimbada", /sensorExpira|expiraInicioProximoTurno/],
  ["pílula pendente 1h gravada", /pilulaPendente|planoPilulaPendente/],
  ["Prestar Ajuda pendente no líder", /ajudaPendente/],
  ["Técnica Acelerada gate no usar", /validarTecnicaAceleradaLB/],
  ["concentração quebra ao sofrer dano", /testarQuebraConcentracao|quebraConcentracaoDano/],
]) check(nome, re.test(docs));
console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
