// Loop R12 Frente 2 (livros) — LB Clã Akimichi pp.150-155
// efeito a efeito. Teste reproduzindo antes da correção.
// GAS/H1/H2: nenhum Akimichi novo (grep nos 4 livros; H1 só
// cita Nikudan Hari p/ Kagenade, H2 só cita Baika).
import { EFEITOS_CLA } from "./module/efeitos-hijutsu.mjs";
import { baikaTamanhoPorNivel, baikaTamanhosDisponiveis,
  tamanhoEfetivoDe, CONTROLE_CALORIA, controleCaloriaBloqueado,
  formulaCustoEfeitoRestrito, efeitosDoItemHijutsu }
  from "./module/config.mjs";
import { MODIFICADORES_RESTRITOS, DESCRITORES }
  from "./module/automacao.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

const cat = Object.fromEntries(
  EFEITOS_CLA.akimichi.map((e) => [e.id, e]));

// Já correto (não é falta): níveis/ações/custos do catálogo.
t("catálogo: baika1/nikudan2/bunbun3/choudan4, custos 1/1/null/3",
  cat.baikaNoJutsu.nivel === 1 && cat.baikaNoJutsu.acao === "Movimento"
  && cat.baikaNoJutsu.custoChakra === 1
  && cat.nikudanSensha.nivel === 2 && cat.nikudanSensha.acao === "Completa"
  && cat.nikudanSensha.custoChakra === 1
  && cat.bunbunBaika.nivel === 3 && cat.bunbunBaika.acao === "Livre"
  && cat.bunbunBaika.custoChakra === null
  && cat.choudanBakugeki.nivel === 4
  && cat.choudanBakugeki.acao === "Padrão"
  && cat.choudanBakugeki.custoChakra === 3
  && cat.controleDeCaloria.acao === "Parcial"
  && cat.sanshokuNoGanyaku.acao === "Item");
t("bunbun sem custo próprio = nível usado (LB p.86)",
  formulaCustoEfeitoRestrito(cat.bunbunBaika) === "nivelUsado");
t("baika tiers Nv1 roliço1/Nv4 Grande3/Nv5 Enorme4/Nv6 Imenso5",
  baikaTamanhoPorNivel(1).tamanhoId === null
  && baikaTamanhoPorNivel(1).custoChakra === 1
  && baikaTamanhoPorNivel(4).tamanhoId === "grande"
  && baikaTamanhoPorNivel(4).custoChakra === 3
  && baikaTamanhoPorNivel(5).tamanhoId === "enorme"
  && baikaTamanhoPorNivel(5).custoChakra === 4
  && baikaTamanhoPorNivel(6).tamanhoId === "imenso"
  && baikaTamanhoPorNivel(6).custoChakra === 5
  && baikaTamanhoPorNivel(10).tamanhoId === "imenso"
  && baikaTamanhosDisponiveis(3).length === 0
  && baikaTamanhosDisponiveis(6).length === 3);
t("caloria números verde/amarelo/vermelho + bloqueio maior→menor",
  CONTROLE_CALORIA.verde.custoVitalidade === 3
  && CONTROLE_CALORIA.verde.chakra === 6
  && CONTROLE_CALORIA.verde.bonusForca === 2
  && CONTROLE_CALORIA.amarelo.custoVitalidade === 5
  && CONTROLE_CALORIA.amarelo.chakra === 10
  && CONTROLE_CALORIA.amarelo.bonusForca === 4
  && CONTROLE_CALORIA.vermelho.custoVitalidade === 7
  && CONTROLE_CALORIA.vermelho.chakra === 14
  && CONTROLE_CALORIA.vermelho.bonusForca === 6
  && controleCaloriaBloqueado({ amarelo: true }, "verde") === true
  && controleCaloriaBloqueado({ verde: true }, "amarelo") === false
  && controleCaloriaBloqueado({ verde: true }, "verde") === true);

// Divergência 1: Nikudan Hari Sensha é variação Akimichi
// (LB pp.152-153), mas só existia sob jinchuuriki no catálogo;
// plano akimichi:nikudanHariSensha era órfão de catálogo.
t("hari no catálogo akimichi Nv2 completa custo1",
  cat.nikudanHariSensha?.nivel === 2
  && cat.nikudanHariSensha?.acao === "Completa"
  && cat.nikudanHariSensha?.custoChakra === 1
  && /corte/.test(cat.nikudanHariSensha?.descricao ?? "")
  && /parcial/.test(cat.nikudanHariSensha?.descricao ?? "")
  && /1 ponto de chakra/.test(cat.nikudanHariSensha?.descricao ?? ""));
t("hari no container Baika Ninpou + descritor akimichi",
  efeitosDoItemHijutsu({ name: "Baika Ninpou",
    system: { hijutsuId: "baikaNinpou" } })
    .some((e) => e.id === "nikudanHariSensha")
  && DESCRITORES.some((d) =>
    d.snsId === "sns.efeito-restrito.cla-akimichi.nikudanHariSensha"));
t("mod akimichi:nikudanHariSensha existe",
  (MODIFICADORES_RESTRITOS["akimichi:nikudanHariSensha"] ?? []).length > 0);

// Divergência 2: tamanho Baika gravado acima do nível virava
// tamanho efetivo (Nv4 Colossal, Nv2 Grande) — livro fecha
// Grande Nv4/Enorme Nv5/Imenso Nv6, abaixo disso só roliço.
t("baika Nv4 gravado colossal cai p/ grande (teto do nível)",
  tamanhoEfetivoDe({ tamanhoBase: "Médio",
    baika: { tamanhoId: "colossal", nivel: 4 } }).efetivoId === "grande");
t("baika Nv2 gravado grande não aumenta (só roliço)",
  tamanhoEfetivoDe({ tamanhoBase: "Médio",
    baika: { tamanhoId: "grande", nivel: 2 } }).efetivoId === "medio");
t("baika Nv6 gravado enorme (escolha menor) respeitado",
  tamanhoEfetivoDe({ tamanhoBase: "Médio",
    baika: { tamanhoId: "enorme", nivel: 6 } }).efetivoId === "enorme");

// Divergência 3: descrições sem números fechados do livro.
t("baika desc: aptidões de manobra (LB p.152)",
  /manobra/.test(cat.baikaNoJutsu.descricao));
t("nikudan desc: imune sonoro + queima palma (LB p.152)",
  /sonoro/.test(cat.nikudanSensha.descricao)
  && /palma/.test(cat.nikudanSensha.descricao));
t("bunbun desc: custo nível usado declarado (LB p.86)",
  /nível usado/.test(cat.bunbunBaika.descricao));
t("caloria desc: sustentada/3 turnos + recuperação semana (LB p.154)",
  /sustentada/.test(cat.controleDeCaloria.descricao)
  && /3 turnos/.test(cat.controleDeCaloria.descricao)
  && /semana/.test(cat.controleDeCaloria.descricao)
  && /Resiliência/.test(cat.controleDeCaloria.descricao));
t("sanshoku desc: intoxicação c/ Pílulas do Soldado (LB p.155)",
  /intoxicação/i.test(cat.sanshokuNoGanyaku.descricao)
  && /Soldado/.test(cat.sanshokuNoGanyaku.descricao));

// Divergência 4: mods sem a queima da Corpulência nem a
// contrapartida Acelerado (LB p.151).
t("mod corpulência: 2 Vit→1 chakra + sem benefício Acelerado",
  JSON.stringify(MODIFICADORES_RESTRITOS["akimichi:corpulencia"] ?? [])
    .includes("Acelerado")
  && JSON.stringify(MODIFICADORES_RESTRITOS["akimichi:corpulencia"] ?? [])
    .includes("2"));

// Avanço: Hatake pp.155-156 (próximo clã). Presa de Prata já
// completa no Tensai; espada sem leve/fragilidade na descrição.
const espada = EFEITOS_CLA.hatake.find(
  (e) => e.id === "espadaDeChakraBranco");
t("hatake espada: leve + fragilidade durabilidade comum (LB p.156)",
  /leve/.test(espada.descricao) && /durabilidade/.test(espada.descricao)
  && /Destreza 10/.test(espada.descricao)
  && /Destreza 12/.test(espada.descricao));

console.log(`frente2-r12: ${ok}/${total}`);
if (ok !== total) process.exit(1);
