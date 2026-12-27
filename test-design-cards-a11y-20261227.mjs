import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
const camada = css.slice(css.lastIndexOf("Design geral — cards/a11y"));
assert.ok(camada.length > 100, "camada final de design ausente");
assert.match(camada, /\.chat-message \.sns-cartao-acao\{display:block;border-left:0;padding:0;margin:0\}/);
assert.match(camada, /\.chat-message \.sns-cartao-rotulo\{opacity:1\}/);
assert.match(camada, /\.chat-message button\[aria-disabled="true"\]\{opacity:\.72;cursor:not-allowed;box-shadow:none\}/);
assert.match(camada, /\.chat-message button\[aria-disabled="true"\]:hover\{transform:none\}/);
assert.match(camada, /\.chat-message button:active:not\(:disabled\):not\(\[aria-disabled="true"\]\)/);
assert.match(camada, /\.shinobi-dialogo button:active:not\(:disabled\):not\(\[aria-disabled="true"\]\)/);
assert.match(camada, /@media \(forced-colors:active\)\{[^}]*\.chat-message\.sns-mensagem-cartao[^}]*forced-color-adjust:auto/);
assert.match(camada, /\.principal\.active :is\(button,input,select\)\{min-height:24px\}/);
console.log("test-design-cards-a11y: 8/8");
