// Lote LB faltantes 2026-12-27 (sobre v3.77.362 local, sem bump):
// reproduz antes — planos restritos sem motor, Magen Anular Sentido/
// Êxtase, comuns área/Fuuinjutsu, passivas gate sem consumidor,
// descritor defasado e bug gatilhoAplicadas no fluxo LB.
import { readFileSync, existsSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const auto = await import("./module/automacao.mjs");
const R = await import("./module/restritos-consequencia.mjs");
const LB = await import("./module/lb-resistencia.mjs");
const CFG = await import("./module/config.mjs");
const ctx = { nivelUsado: 6, comprado: 10, espirito: 10, inteligencia: 10,
  forca: 8, cc: 12, destreza: 12, vigor: 10, katon: 8, quantidadeAlvos: 1 };
const P = (o, e, c = ctx) => R.planoConsequenciaRestrito(o, e, c);
const B = (o, e, c = ctx) => R.planoBuffRestrito(o, e, c);

// 1. Restritos sem plano (47): núcleo fechado no motor existente
check("condição controlado existe (Yamanaka/Hipnose, LB p.196-201)",
  CFG.condicaoPorId("controlado")?.id === "controlado"
  && existsSync(new URL("./assets/icones/condicoes/controlado.svg", import.meta.url)));
check("Shintenshin: controlado + usuário indefeso, parcial (reação mesa, LB p.196-198)",
  P("yamanaka", "shintenshin")?.condicoes[0]?.id === "controlado"
  && P("yamanaka", "shintenshin")?.condicoesUsuario?.includes("indefeso")
  && P("yamanaka", "shintenshin")?.completa === false);
check("Shinranshin: Int Dif padrão rolada -> controlado+vínculo, completa (LB p.200)",
  P("yamanaka", "shinranshin")?.resistencia?.atributo === "int"
  && P("yamanaka", "shinranshin")?.resistencia?.dif === 20
  && P("yamanaka", "shinranshin")?.condicoes[0]?.id === "controlado"
  && P("yamanaka", "shinranshin")?.vinculoUsuario === true
  && P("yamanaka", "shinranshin")?.completa === true);
check("Shindenshin: Int Dif padrão (bloquear contato, LB p.199)",
  P("yamanaka", "shindenshin")?.resistencia?.dif === 20);
check("Shinten Bunshin/Kugutsu: controlado + usuário indefeso (LB p.199-201)",
  P("yamanaka", "shintenBunshin")?.condicoes[0]?.id === "controlado"
  && P("yamanaka", "shintenKugutsuJuin")?.condicoesUsuario?.includes("indefeso"));
check("executor aplica condicoesUsuario na origem",
  docs.includes("plano.condicoesUsuario"));
check("Nara Shuriken: indefeso concentração máx2t parcial (LB p.170-171)",
  P("nara", "kageManeShuriken")?.condicoes[0]?.id === "indefeso"
  && P("nara", "kageManeShuriken")?.condicoes[0]?.turnos === 2);
check("Nara Kageyose: impedido, dureza nv+½Int na nota (LB p.171-172)",
  P("nara", "kageyose")?.condicoes[0]?.id === "impedido"
  && /dureza 11/.test(P("nara", "kageyose")?.nota ?? ""));
check("Nara Kage Nui: dano base 1/agulha (LB p.172)",
  P("nara", "kageNui")?.danoBase === 1);
check("Senju Golem/Mokujin: buff estado + Vit metade nota (LB p.177-179)",
  !!B("senju", "golem") && !!B("senju", "mokujin")
  && /metade/.test(B("senju", "golem")?.nota ?? ""));
check("Senju Moku Bunshin: Vit 1/5 nota (LB p.178)",
  /1\/5/.test(B("senju", "mokuBunshin")?.nota ?? ""));
check("Senju Nitten: inconsciente parcial concentração (LB p.179)",
  P("senju", "nittenSuishu")?.condicoes[0]?.id === "inconsciente");
check("Senju Shin Susenju: dano Flechas parcial PdM (LB p.179)",
  (P("senju", "senpouShinSusenju")?.danoBase ?? 0) > 0);
check("Uchiha Mímica: estado cópia limite Int (LB p.185)",
  !!B("uchiha", "mimicaSharingan", { ...ctx, inteligencia: 16 })
  && /4/.test(B("uchiha", "mimicaSharingan", { ...ctx, inteligencia: 16 })?.nota ?? ""));
check("Uchiha Hipnose: Int Dif 8+Int -> controlado completa núcleo (LB p.186)",
  P("uchiha", "hipnoseSharingan")?.resistencia?.dif === 18
  && P("uchiha", "hipnoseSharingan")?.condicoes[0]?.id === "controlado");
check("Kagutsuchi extinguir remove tick Amaterasu do marcado (LB p.188)",
  docs.includes("extinguir") && /tickRestrito/.test(docs.slice(docs.indexOf("async usarKagutsuchi"), docs.indexOf("async usarKagutsuchi") + 3000)));
check("Kamui ofensivo: consequência sangrando5+amputado+dano fixo Esp (LB p.190)",
  P("uchiha", "kamui")?.sangrando === 5
  && P("uchiha", "kamui")?.condicoes.some((c) => c.id === "amputado")
  && P("uchiha", "kamui")?.danoFixo === 10);
check("Inuzuka Juujin: buff transformação companheiro (LB p.165-166)",
  !!B("inuzuka", "juujinBunshin"));
check("Aburame Mushi Bunshin: dreno insetos parcial (LB p.148-149)",
  !!B("aburame", "mushiBunshin") || !!P("aburame", "mushiBunshin"));
check("Nikudan Hari Sensha remissão Nikudan: derrubar Vigor Dif 2+CC + corte (LB p.152)",
  P("jinchuuriki", "nikudanHariSensha")?.condicoes[0]?.id === "caido"
  || P("akimichi", "nikudanHariSensha")?.condicoes[0]?.id === "caido");
check("Estilo Lótus/Presa Prata/Maximizar: gate provado, não assistido puro",
  auto.PASSIVAS_LB.filter((p) => ["estiloDaLotus", "presaDePrata", "maximizar"].includes(p.efeitoId))
    .every((p) => p.estado !== "assistido"));
check("Espada Chakra Branco: dano arma por Des no ataque (LB p.156)",
  docs.includes("espadaDeChakraBranco") && /danoArma/.test(docs.slice(docs.indexOf("espadaDeChakraBranco") - 200, docs.indexOf("espadaDeChakraBranco") + 800)));
check("Sanshoku descritor fechado (viaPilula modoChou, LB p.155)",
  auto.DESCRITORES.find((d) => d.snsId.endsWith("sanshokuNoGanyaku"))?.executor === "fechado");
check("Controle Caloria descritor consequência (registro, LB p.153-154)",
  auto.DESCRITORES.find((d) => d.snsId.endsWith("controleDeCaloria"))?.fechamento === "consequencia");

// 2. Passivas gate: consumidor real dos totais LB
check("passivas LB totais consumidos (chakraDreno/vitalidadeClone/alcanceSensor)",
  docs.includes("chakraDreno") && docs.includes("vitalidadeClone")
  && docs.includes("alcanceSensorRaio"));
check("Kikaichuu Nv2 notar genjutsu com Lidar (LB p.144) executável",
  auto.PASSIVAS_LB.find((p) => p.efeitoId === "kikaichuuNv2")?.estado === "executavel");
check("Sandan/Eien/Companheiro: número fechado ou assistido honesto nomeado",
  auto.PASSIVAS_LB.filter((p) => p.estado === "assistido").length <= 3);

// 3. Comuns
check("Magen Anular Sentido visão Nv9 cego / audição Nv6 surdo (LB p.235-236)",
  LB.planoMagenEfeito("anularSentido", 9, "visao")?.condicoes[0]?.id === "cego"
  && LB.planoMagenEfeito("anularSentido", 6, "audicao")?.condicoes[0]?.id === "surdo"
  && LB.planoMagenEfeito("anularSentido", 3, "visao")?.sentidoAnulado === "visao");
check("Anular Sentido escolha chega ao executor (opts sentido)",
  docs.includes("sentidoAnulado") && docs.includes("opts.sentido"));
check("Êxtase imunidade 1 turno estado expiração (LB p.233-234)",
  typeof LB.planoImunidadeExtase === "function"
  && LB.planoImunidadeExtase({ libertou: true })?.turnos === 1
  && docs.includes("imunidadeExtase"));
check("sobreposição genjutsu p.235: plano puro",
  typeof LB.planoSobreposicaoGenjutsu === "function");
check("Correnteza Nv8 atordoado / Onda Nv8 caído no plano LB (LB p.97-98)",
  LB.planoResistenciaEfeitoLB("correnteza", 8)?.condicoes[0]?.id === "atordoado"
  && LB.planoResistenciaEfeitoLB("ondaExplosiva", 8)?.condicoes[0]?.id === "caido");
check("Coluna Nv10 Prontidão ou debilitado; Sopro Nv7/10 grau (LB p.96-97)",
  LB.planoResistenciaEfeitoLB("coluna", 10)?.condicoes.length > 0
  && LB.planoResistenciaEfeitoLB("soproDestrutivo", 10)?.grauRemanescente === 2);
check("Colisão Ondas capturado sufocamento dano base (LB p.112-113)",
  LB.planoResistenciaEfeitoLB("colisaoDeOndas", 8)?.condicoes.some((c) => c.id === "sufocamento")
  && LB.planoResistenciaEfeitoLB("colisaoDeOndas", 8)?.sufocamento?.danoFixo === 14);
check("Venenoso liga item veneno GAS (LB p.105)",
  docs.includes("venenoso") && /veneno/i.test(docs.slice(docs.indexOf('"venenoso"'), docs.indexOf('"venenoso"') + 1500)));
check("Fuuinjutsu avançado planos (LB p.115-119)",
  typeof LB.planoFuuinjutsuAvancado === "function"
  && LB.planoFuuinjutsuAvancado("bakudan", 6, ctx)?.danoBase === 12
  && LB.planoFuuinjutsuAvancado("chakraNoSouin", 7, ctx)?.drenoChakra === 2
  && LB.planoFuuinjutsuAvancado("shikiFuujin", 10, ctx)?.condicoes[0]?.id === "indefeso"
  && LB.planoFuuinjutsuAvancado("kekkaiNoIn", 8, ctx)?.durezaImaginaria > 0);
check("Rasengan Elemental colateral grau1 + mínimo grau2 (LB p.123)",
  typeof LB.planoRasenganElemental === "function"
  && LB.planoRasenganElemental({ nivelUsado: 9, espirito: 10 })?.grauMinimo === 2);
check("bug fluxo LB: sem gatilhoAplicadas solto (ReferenceError engolido)",
  !docs.includes("const aplicadas = [...gatilhoAplicadas]"));

// 4. Aptidões parciais
check("Prestar Ajuda cc/cd/lm/esq consumida (LB p.37)",
  docs.includes("prestarAjuda") && /cc.*cd.*lm.*esq|habilidades.*prestar/i.test(docs));
check("Desarme Agressivo/Ilusão Fluida descritor não assistido",
  auto.DESCRITORES.find((d) => d.snsId === "sns.aptidao.desarmeAgressivo")?.fechamento !== "assistido"
  && auto.DESCRITORES.find((d) => d.snsId === "sns.aptidao.ilusaoFluida")?.fechamento !== "assistido");
check("Shunjutsu Nv3 acelerado ao mover (LB p.85) plano",
  auto.planoShunjutsu(3)?.aceleradoAoMover === true);
check("Seguir Sombra/Golpe Atemi descritor fechado com consumidor",
  ["seguirSombra", "golpeAtemi"].every((id) =>
    auto.DESCRITORES.find((d) => d.snsId === `sns.aptidao.${id}`)?.executor === "fechado"));

// 6. Descritor defasado + comentário R6
const comunsLB = auto.DESCRITORES.filter((d) => d.classe === "efeito" && String(d.fonte).startsWith("LB"));
check("descritor comuns LB não é 0 consequência (registro 43+)",
  comunsLB.filter((d) => d.fechamento === "consequencia").length >= 40);
check("comentário R6 custo pendente corrigido",
  !readFileSync(new URL("./module/restritos-consequencia.mjs", import.meta.url), "utf8").includes("R6 custo pendente"));

console.log(`lb-faltantes-20261227: ${ok}/${total}`);
if (ok !== total) process.exitCode = 1;
