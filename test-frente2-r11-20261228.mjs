// Loop R11 Frente 2 (livros) — H2 Cap. IV é só Rashoumon
// (pp.140-142, já conferido R2/R3; maior Esp/Int = pendência
// Ricardo). Avanço: LB Clã Aburame pp.142-150 efeito a efeito.
// Teste reproduzindo antes da correção.
import { planoConsequenciaRestrito, planoBuffRestrito }
  from "./module/restritos-consequencia.mjs";
import { planoShokaichuu, planoRinkaichuu }
  from "./module/automacao-planos.mjs";
import { EFEITOS_CLA } from "./module/efeitos-hijutsu.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

// Catálogo Aburame: 11 itens (4 aptidões c/ Kikaichuu Nv1/Nv2,
// poder, Interferência Nv3, 4 técnicas).
const cat = Object.fromEntries(
  EFEITOS_CLA.aburame.map((e) => [e.id, e]));
t("catálogo aburame 11 itens", EFEITOS_CLA.aburame.length === 11);
t("interferência Nv3 padrão, mushi bunshin custo 1, senro custo 1",
  cat.interferencia.nivel === 3 && cat.interferencia.acao === "Padrão"
  && cat.mushiBunshin.custoChakra === 1
  && cat.senro.custoChakra === 1 && cat.mushiKame.acao === "Movimento");
// Custo null = nível usado pela regra geral (LB p.86), via
// formulaCustoEfeitoRestrito (config) — não é "não consta".
t("mushidama/mushiKame/interferência custo null (nível usado)",
  cat.mushidama.custoChakra === null
  && cat.mushiKame.custoChakra === null
  && cat.interferencia.custoChakra === null);

// Kikai Ninpou (LB p.147-148): perícia-chave Lidar com Animais
// NO LUGAR do Espírito em alcance/dano/Dif/dureza. Espírito 4,
// Lidar 12, nível usado 4: dano comum = 4+ceil(12/2)=10
// (com Espírito daria 6).
const ctx = { nivelUsado: 4, comprado: 10, espirito: 4,
  lidarComAnimais: 12 };
const mushidama = planoConsequenciaRestrito("aburame", "mushidama", ctx);
t("mushidama dano comum usa Lidar (4+6=10, não Espírito 6)",
  mushidama.danoBase === 10);
// Drenagem Kikai (p.148): 1/nível usado em contato, só efeito
// com custo — Mushidama segue Sopro Destrutivo, custo = nível
// usado (LB p.86): dreno fechado = 4, não "mesa".
t("mushidama dreno = nível usado (4)", mushidama.drenoChakra === 4);
t("mushidama nota não diz dreno sem quantidade",
  !/sem quantidade/.test(mushidama.nota));

// Mushi Kame segue Barreira (p.149): dureza comum com Lidar
// = 4+6=10; Barreira Nv9 dureza +2 (LB p.98).
const kame = planoBuffRestrito("aburame", "mushiKame", ctx);
t("mushi kame dureza usa Lidar (10, não Espírito 6)",
  kame.durezaImaginaria === 10);
const kame9 = planoBuffRestrito("aburame", "mushiKame",
  { ...ctx, nivelUsado: 9 });
t("mushi kame Nv9 dureza +2 da Barreira (9+6+2=17)",
  kame9.durezaImaginaria === 17);

// Interferência (p.148): Dif comum com Lidar = 9+3+6=18
// (nível usado 3); área círculo 30+3xLidar = 66m de diâmetro.
const interf = planoBuffRestrito("aburame", "interferencia",
  { ...ctx, nivelUsado: 3 });
t("interferência Dif comum usa Lidar (18 na nota)",
  /Dif comum 18/.test(interf.nota));
t("interferência área 30+3x12=66m no plano",
  interf.areaDiametroMetros === 66 && interf.alcanceMetros === 1);

// Compat: sem lidarComAnimais no ctx, cai no Espírito (gancho
// documents passar a perícia) — número antigo preservado.
t("sem lidar no ctx, mushidama cai no Espírito (4+2=6)",
  planoConsequenciaRestrito("aburame", "mushidama",
    { nivelUsado: 4, comprado: 10, espirito: 4 }).danoBase === 6);

// Já correto: Shōkaichuu 1 grupo/Lidar, 20m raio/grupo, retorno
// início do 5º turno, custo 0 (pp.144-145); Rinkaichuu dano =
// grupos, Dif Vigor 7+Lidar (pp.146-147).
const sho = planoShokaichuu(12);
t("shōkaichuu grupos=12 raio20 retorno5 custo0",
  sho.grupos === 12 && sho.raioMetros === 20
  && sho.retornoTurno === 5 && sho.custoChakra === 0);
const rin = planoRinkaichuu(12, 5);
t("rinkaichuu teto12 dano5 dif19",
  rin.gruposMax === 12 && rin.danoFixoTurno === 5
  && rin.difVigor === 19);

// Descrições do catálogo com os números fechados do livro:
// Kidaichuu atributos For/Agi=Lidar-2, CC usa CD do Aburame,
// esquiva LM, deslocamento 15m (pp.145-146); Rinkaichuu
// recupera até metade após 1 turno + anticorpos (pp.146-147);
// Mushi Kame redoma Nv6/dureza+2 Nv9 (pp.98,149); Senro macho
// voo 15m (p.150).
t("catálogo kidaichuu atributos/CD/LM/15m",
  /Lidar com Animais -2|Lidar com Animais −2/.test(cat.kidaichuu.descricao)
  && /CD do Aburame/.test(cat.kidaichuu.descricao)
  && /15m/.test(cat.kidaichuu.descricao));
t("catálogo rinkaichuu metade em 1 turno + anticorpos",
  /metade/.test(cat.rinkaichuu.descricao)
  && /[Aa]nticorpos|Resistência Maior/.test(cat.rinkaichuu.descricao));
t("catálogo mushi kame redoma Nv6 e dureza +2 Nv9",
  /Nv ?6|nível 6/.test(cat.mushiKame.descricao)
  && /\+2/.test(cat.mushiKame.descricao));
t("catálogo senro macho voo 15m",
  /15m/.test(cat.senro.descricao));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
