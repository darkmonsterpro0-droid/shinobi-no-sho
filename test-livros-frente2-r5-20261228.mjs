// Rodada 5 Frente 2 — LB pp.95-123 + GAS pp.46-56.
// Teste reproduzindo ANTES da correção (regra Ricardo 2026-12-14).
import { planoBuffLB } from "./module/lb-onda2.mjs";
import { planoInflamavelGas, planoEnergizarGas,
  planoOndaExplosivaGas, consequenciaProjetar,
  compararPurificar } from "./module/gas-onda2.mjs";
import { alcanceComumPoder, alcanceMetaTecnica }
  from "./module/lote-a2-planos.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

// 1. Alcance comum por elemento (LB p.93 médio 10+2Esp; Doton
// p.103 curto 5+Esp; Raiton p.109 longo 15+3Esp) e Potencializar
// dobra o alcance DO PODER (LB p.74), não sempre o médio.
t("alcance médio Ninpou Esp10=30", alcanceComumPoder(10) === 30);
t("alcance curto Doton Esp10=15",
  alcanceComumPoder(10, "doton") === 15);
t("alcance longo Raiton Esp10=45",
  alcanceComumPoder(10, "raiton") === 45);
t("Potencializar Doton Esp10: 15->30",
  alcanceMetaTecnica({ tipo: "potencializar", espirito: 10,
    poderId: "doton" })?.metros === 30);
t("Potencializar Raiton Esp10: 45->90",
  alcanceMetaTecnica({ tipo: "potencializar", espirito: 10,
    poderId: "raiton" })?.metros === 90);
t("Potencializar sem poder segue médio (compat)",
  alcanceMetaTecnica({ tipo: "potencializar", espirito: 10 })
    ?.metros === 60);

// 2. Inflamável meta: custo = 3 + chakra do efeito de combustão
// (LB p.108; GAS p.53-54), não 3 fixo nem 3+1.
const im = planoInflamavelGas({ nivelUsado: 5, modo: "meta",
  poderCombustao: "katon", efeitoCombustaoId: "canhao",
  custoCombustao: 4 });
t("Inflamável meta custo 3+4=7", im.custoChakra === 7);
t("Inflamável meta sem custo combustão = null honesto",
  planoInflamavelGas({ nivelUsado: 5, modo: "meta" })
    .custoChakra === null);
t("Inflamável contínuo custo = nível (GAS p.53)",
  planoInflamavelGas({ nivelUsado: 6, modo: "continuo",
    espirito: 8 }).custoChakra === 6);

// 3. Pele de Pedra (LB p.104): dureza padrão +2 do Doton sempre
// (efeito exclusivo Doton), mesmo sem poderId no chamador.
// Nv6 Esp10: 6+5+2=13.
t("Pele de Pedra dureza corpo 13 sem poderId",
  planoBuffLB("peleDePedra", { nivelUsado: 6, espirito: 10 })
    ?.durezaCorpo === 13);

// 4. Imergir Nv4 (LB p.104): move metade do deslocamento —
// fator estruturado p/ consumidor, não só nota.
t("Imergir Nv4 fator deslocamento 0.5",
  planoBuffLB("imergir", { nivelUsado: 4, espirito: 8 })
    ?.deslocamentoFator === 0.5);
t("Imergir Nv2 sem fator (não se move)",
  planoBuffLB("imergir", { nivelUsado: 2, espirito: 8 })
    ?.deslocamentoFator == null);

// 5. Energizar após Criar Arma mesmo elemento = ação livre
// (LB p.100; GAS p.52); termina ao guardar / projétil fim turno.
t("Energizar após Criar Arma = livre",
  planoEnergizarGas({ armas: 1, aposCriarArmaMesmoElemento: true })
    ?.acao === "livre");
t("Energizar comum = parcial",
  planoEnergizarGas({ armas: 1 })?.acao === "parcial");
t("buff Energizar termina ao guardar",
  planoBuffLB("energizar", { nivelUsado: 4, espirito: 8 })
    ?.terminaAoGuardar === true);

// 6. Projetar alcance metade do comum (GAS p.49): Doton curto
// Esp9 = 14, metade p/ cima = 7 (LB p.27).
t("Projetar alcance Doton Esp9 metade=7",
  consequenciaProjetar({ nivelUsado: 2, grauDano: 2,
    sucessoVigor: false, espirito: 9, poderId: "doton" })
    ?.alcanceMetros === 7);

// 7. Onda Explosiva é efeito de Nível 5 (LB p.102; GAS p.55):
// plano abaixo do mínimo avisa/recusa em vez de fingir uso.
t("Onda Explosiva Nv4 abaixo do mínimo 5",
  planoOndaExplosivaGas({ nivelUsado: 4 })?.ok === false);
t("Onda Explosiva Nv5 ok",
  planoOndaExplosivaGas({ nivelUsado: 5 })?.ok === true);

// Guardas já corretos (não regredir):
t("Purificar veneno 2x maior anula (GAS p.50)",
  compararPurificar({ nivelUsado: 4, veneficioProdutor: 7 })
    .resultado === "anula");
t("Névoa Nv5 camuflagem total além de 1m (LB p.112)",
  planoBuffLB("nevoa", { nivelUsado: 5, espirito: 10 })
    ?.camuflagemAlem1m === "total");

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
