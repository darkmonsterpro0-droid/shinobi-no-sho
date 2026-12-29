import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Frente 3 rodada 2 (2026-12-28) — UI/a11y. Teste ANTES da correção:
// cada assert reproduz um achado confirmado no código da rodada 1.
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const hud = ler("./module/hud/combat-hud.mjs");
const main = ler("./module/main.mjs");
const sensores = ler("./module/sensores.mjs");
const css = ler("./styles/sistema.css");
const camada = css.slice(css.lastIndexOf("Frente 3 R2 —"));
const equip = ler("./templates/actor/equipamentos.hbs");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// 1. Pulso do sensor no canvas (pendência registrada na R1): o filtro
//    OutlineOverlayFilter nascia animated=wave sem respeitar a escolha
//    "reduzido" nem prefers-reduced-motion do SO, e o filtro cacheado
//    nunca atualizava ao trocar a escolha/SO.
const { pulsoSensorAtivo } = await import("./module/sensores.mjs");
ok(typeof pulsoSensorAtivo === "function",
  "sensores.mjs sem regra pura do pulso (pulsoSensorAtivo)");
ok(pulsoSensorAtivo(true, "reduzido", false) === false,
  "escolha manual reduzido não para o pulso");
ok(pulsoSensorAtivo(true, "sistema", true) === false,
  "SO reduced-motion não para o pulso em 'sistema'");
ok(pulsoSensorAtivo(true, "completo", true) === true,
  "'completo' explícito devia manter o pulso mesmo com SO reduzido");
ok(pulsoSensorAtivo(true, "sistema", false) === true
  && pulsoSensorAtivo(false, "sistema", false) === false
  && pulsoSensorAtivo(true, "forjado", true) === false,
  "pulso sem wave / escolha inválida fora da regra");
ok(/filtro\.animated = pulsoAtual\(modo\.visao\.wave\)/.test(main)
  && /pulsoSensorAtivo\(wave,/.test(main),
  "criarFiltroVisao não usa a regra do pulso");
ok(main.includes("atualizarPulsoSensores")
  && /matchMedia\?\.\("\(prefers-reduced-motion: reduce\)"\)/.test(main),
  "trocar escolha/SO não atualiza o filtro cacheado");

// 2. Seção secundária invisível p/ ator novo: nasce recolhida
//    (SECOES_SECUNDARIAS_HUD) e o botão de expandir mora no h2 que as
//    cartas do fichário escondem com display:none — conteúdo some sem
//    caminho de volta (só quem já tinha 'abertas' persistido via).
//    Correção: no fichário a carta/subaba é o filtro; seção do painel
//    não recolhe nem ganha botão dentro de título oculto (Rolagens da
//    carta Personagem, com h2 visível, mantém o recolher).
ok(/hud-rolagens[\s\S]{0,900}hud-recolhido-conteudo/.test(hud)
  && hud.includes("secaoDoPainel"),
  "_ligarApresentacaoHud ainda recolhe seção do painel c/ botão no h2 oculto");
ok(camada.includes("clip-path:inset(50%)") && camada.includes("section>h2"),
  "h2 da carta continua display:none (some do leitor de tela)");

// 3. Foco vencido por especificidade: .hud-fichario-aba:focus-visible:hover
//    (outline:none, drop-shadow) e :focus-visible:hover genérico vencem
//    as camadas de contraste alto (4px) e forced-colors (Highlight) da
//    R1 — aba focada sob o mouse perde o contorno nos dois modos.
ok(/forced-colors:active[\s\S]*hud-fichario-aba:focus-visible:hover/.test(camada)
  && camada.includes("outline:3px solid Highlight"),
  "forced-colors não vence o outline:none da aba focada+hover");
ok(/data-sns-contraste="alto"[\s\S]*:focus-visible:hover/.test(camada)
  && /prefers-contrast:more[\s\S]*:focus-visible:hover/.test(camada),
  "contraste alto (manual+SO) não alcança foco+hover do HUD/ficha");

// 4. Texto fixo que a fonte do jogador (112/125%) não alcança, fora da
//    Principal: interruptor Jogar/Editar 10,5px, subtítulo do cabeçalho
//    e rótulo de identidade 11px fixos. Escala sem mudar o padrão.
ok(/interruptor-opcao[^{]*\{[^}]*font-size:calc\(10\.5px \* var\(--sns-escala-fonte,1\)\)/.test(camada),
  "interruptor Jogar/Editar continua 10,5px fixo");
ok(/header-subtitulo[^{]*\{[^}]*font-size:calc\(11px \* var\(--sns-escala-fonte,1\)\)/.test(camada)
  && /identidade label[^{]*\{[^}]*font-size:calc\(11px \* var\(--sns-escala-fonte,1\)\)/.test(camada),
  "subtítulo/identidade do cabeçalho continuam 11px fixos");

// 5. Checkbox equipar/vestir guardado: disabled+motivo só no title —
//    checkbox não vira readonly focável (tornarMotivoFocavel pula), então
//    teclado/leitor nunca ouve o porquê. Motivo entra no aria-label.
ok((equip.match(/aria-label="\{\{localize "SHINOBI\.(Equipada|Vestida)"\}\}: \{\{e\.item\.name\}\}\{\{#if e\.guardado\}\} — \{\{localize "SHINOBI\.GuardadoNaoEquipa"\}\}\{\{\/if\}\}"/g) ?? []).length === 2,
  "checkbox guardado sem motivo no nome acessível");

console.log(`test-frente3-ui-a11y-r2: ${n}/${n}`);
