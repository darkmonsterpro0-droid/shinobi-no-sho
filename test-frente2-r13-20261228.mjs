// Loop R13 Frente 2 (livros) — LB Clã Hyuuga pp.157-162
// efeito a efeito (PDF = página do livro, offset 0; Inuzuka
// começa p.163). GAS/H1/H2: nenhum item Hyuuga novo (só
// citações). Teste reproduzindo antes da correção.
import { EFEITOS_CLA } from "./module/efeitos-hijutsu.mjs";
import { MODOS, danoArmaJuuken, formulaCustoEfeitoRestrito,
  TECNICA_APTIDAO_REQUERIDA } from "./module/config.mjs";
import { MODIFICADORES_RESTRITOS, planoPassivasH1H2,
  contextoPassivasH1H2 } from "./module/automacao.mjs";
import { planoConsequenciaRestrito, planoBuffRestrito }
  from "./module/restritos-consequencia.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

const cat = Object.fromEntries(
  EFEITOS_CLA.hyuuga.map((e) => [e.id, e]));

// Já correto: catálogo 11 itens, níveis/ações/custos do livro.
t("catálogo hyuuga 11 itens", EFEITOS_CLA.hyuuga.length === 11);
t("byakugan/tenketsu aptidões, custo 1/null (pp.157-158)",
  cat.byakugan.acao === "Aptidão" && cat.byakugan.custoChakra === 1
  && cat.tenketsuByakugan.acao === "Aptidão"
  && cat.tenketsuByakugan.custoChakra === null
  && cat.juuken.acao === "Poder");
t("técnicas Nv1-8 ação/custo (pp.159-162)",
  cat.juukenNv1.nivel === 1 && cat.juukenNv1.acao === "Livre"
  && cat.juukenNv1.custoChakra === 0
  && cat.jukenpoIchigekishin.nivel === 2
  && cat.jukenpoIchigekishin.acao === "Padrão"
  && cat.jukenpoIchigekishin.custoChakra === 2
  && cat.hakkeshouKaiten.nivel === 3
  && cat.hakkeshouKaiten.custoChakra === null
  && cat.hakkeSanjuuniShou.nivel === 4
  && cat.hakkeSanjuuniShou.custoChakra === 4
  && cat.hakkeKuushou.nivel === 5
  && cat.hakkeKuushou.custoChakra === 5
  && cat.hakkeRokujuuyonShou.nivel === 6
  && cat.hakkeRokujuuyonShou.custoChakra === 6
  && cat.juuhoSoshiken.nivel === 7
  && cat.juuhoSoshiken.acao === "Movimento"
  && cat.hakkeHyakunijuuhachiShou.nivel === 8);
t("kaiten ofensivo fixo 2, souschiken ½ nível, 128 nível poder",
  formulaCustoEfeitoRestrito(cat.hakkeshouKaiten) === "fixo:2"
  && formulaCustoEfeitoRestrito(cat.juuhoSoshiken)
    === "metadeNivelPoder"
  && formulaCustoEfeitoRestrito(cat.hakkeHyakunijuuhachiShou)
    === "nivelPoder");
t("dano de arma Juuken 1/2/3/4 máx. (p.159)",
  [1, 3, 4, 5, 6, 10].map(danoArmaJuuken).join() === "1,1,2,3,4,4");
t("hakke exige Tenketsu Byakugan (pp.161-162)",
  TECNICA_APTIDAO_REQUERIDA.hakkeSanjuuniShou === "tenketsuByakugan"
  && TECNICA_APTIDAO_REQUERIDA.hakkeRokujuuyonShou
    === "tenketsuByakugan"
  && TECNICA_APTIDAO_REQUERIDA.hakkeHyakunijuuhachiShou
    === "tenketsuByakugan");

// Descrições do catálogo completas (livro, sem inventar).
t("byakugan: emoção/medir/distinguir + estendido selos (p.158)",
  /Analisar Emoção|emoç/i.test(cat.byakugan.descricao)
  && /Medir Poder|medir/i.test(cat.byakugan.descricao)
  && /Distinguir Chakra|distinguir/i.test(cat.byakugan.descricao)
  && /selos de mão/i.test(cat.byakugan.descricao)
  && /turno seguinte/i.test(cat.byakugan.descricao));
t("ichigekishin: invisível/desprevenido + Enorme+ imune (p.160)",
  /desprevenid/i.test(cat.jukenpoIchigekishin.descricao)
  && /enorme/i.test(cat.jukenpoIchigekishin.descricao));
t("kaiten: movimentos livres + dano defensivo no alcance (pp.160-161)",
  /movimentos livres/i.test(cat.hakkeshouKaiten.descricao)
  && /sem direito a defesa|não terá direito a defesa/i
    .test(cat.hakkeshouKaiten.descricao));
t("hakke: crítico → seguintes sucesso automático (pp.161-162)",
  /crítico/i.test(cat.hakkeSanjuuniShou.descricao)
  && /sucessos automáticos/i.test(cat.hakkeSanjuuniShou.descricao)
  && /sucessos automáticos/i.test(cat.hakkeRokujuuyonShou.descricao)
  && /sucessos automáticos/i
    .test(cat.hakkeHyakunijuuhachiShou.descricao));

// Planos de consequência: perícia-chave do livro.
const ichi = planoConsequenciaRestrito("hyuuga",
  "jukenpoIchigekishin", { nivelUsado: 2 });
t("ichigekishin teste de CD, Acrobacia Dif 13, caído (p.160)",
  ichi.ataque === "cd" && ichi.resistencia.dif === 13
  && ichi.condicoes[0].id === "caido");
const ku = planoConsequenciaRestrito("hyuuga", "hakkeKuushou",
  { nivelUsado: 5 });
t("kuushou ataque CC, Dif 9+2×5=19, caído (p.161)",
  ku.ataque === "cc" && ku.resistencia.dif === 19
  && ku.condicoes[0].id === "caido");
const kaiten = planoConsequenciaRestrito("hyuuga",
  "hakkeshouKaiten", { nivelUsado: 6 });
t("kaiten ofensivo Dif 7+2×6=19 caído (p.160)",
  kaiten.resistencia.dif === 19
  && kaiten.condicoes[0].id === "caido");

// Hakke: dreno/Dif fechados; fatigado só 64/128 (pp.161-162).
const s32 = planoConsequenciaRestrito("hyuuga",
  "hakkeSanjuuniShou", { nivelUsado: 4 });
t("32 pontos: dreno 9, Dif 15, atordoado SEM fatigado (p.161)",
  s32.drenoChakra === 9 && s32.resistencia.dif === 15
  && s32.condicoes.some((c) => c.id === "atordoado")
  && !s32.condicoes.some((c) => c.id === "fatigado"));
const s64 = planoConsequenciaRestrito("hyuuga",
  "hakkeRokujuuyonShou", { nivelUsado: 6 });
t("64 pontos: dreno 12, Dif 19, atordoado+fatigado (p.162)",
  s64.drenoChakra === 12 && s64.resistencia.dif === 19
  && s64.condicoes.some((c) => c.id === "fatigado"));
const s128 = planoConsequenciaRestrito("hyuuga",
  "hakkeHyakunijuuhachiShou", { nivelUsado: 8 });
// nv() capa o comprado em 10 (sistema): +1 a cada 3 níveis
// acima de 8 (p.162) só dispararia no Nv11 — parcial honesto.
const s128b = planoConsequenciaRestrito("hyuuga",
  "hakkeHyakunijuuhachiShou", { nivelUsado: 10, comprado: 10 });
t("128: dreno 15 (Nv8 e Nv10; +1/3 acima de 8 no Nv11) (p.162)",
  s128.drenoChakra === 15 && s128b.drenoChakra === 15
  && s128.condicoes.some((c) => c.id === "fatigado"));

// Selamento de Tenketsu: só ataque básico Juuken (p.158);
// Hakke sela sem teste de Vigor (p.159) — sem dupla cobrança.
const atorHyuuga = { system: {}, items: [{ type: "hijutsu",
  system: { claId: "hyuuga",
    efeitosEscolhidos: ["tenketsuByakugan"] } }] };
const passivas = (uso) => planoPassivasH1H2(atorHyuuga,
  contextoPassivasH1H2(atorHyuuga, uso));
const usoBase = { origemId: "hyuuga", nivelUsado: 6,
  modos: { byakugan: { ativo: true } } };
const basico = passivas({ ...usoBase, efeitoId: "juukenNv1" });
t("selamento no básico: Dif absoluta 19, perde 2 (p.158)",
  basico.absolutos?.difResistencia === 19
  && basico.totais.chakraAlvoFalha === 2);
for (const efeitoId of ["hakkeSanjuuniShou",
  "hakkeRokujuuyonShou", "hakkeHyakunijuuhachiShou",
  "juuhoSoshiken", "hakkeKuushou"]) {
  const p = passivas({ ...usoBase, efeitoId });
  t(`sem selamento extra em ${efeitoId} (pp.159,162)`,
    (p.totais.chakraAlvoFalha ?? 0) === 0
    && p.absolutos?.difResistencia === undefined);
}
const semByakugan = passivas({ origemId: "hyuuga",
  efeitoId: "juukenNv1", nivelUsado: 6 });
t("sem Byakugan ativo não sela (p.158)",
  (semByakugan.totais.chakraAlvoFalha ?? 0) === 0);

// Descritores/notas com a escala do dano de arma (p.159).
const modsNv1 = MODIFICADORES_RESTRITOS["hyuuga:juukenNv1"] ?? [];
t("mod juukenNv1 anuncia escala 2/3/4, não +1 fixo (p.159)",
  modsNv1.some((m) => /Juuken 4: 2|4: 2/.test(String(m.valor))));
const buffNv1 = planoBuffRestrito("hyuuga", "juukenNv1",
  { nivelUsado: 6, comprado: 6 });
t("nota postura Nv6 anuncia dano de arma 4 (p.159)",
  /dano de arma 4/.test(buffNv1.nota));

// Modo Byakugan: fonte e benefícios do livro (pp.157-158).
const modo = MODOS.find((m) => m.id === "byakugan");
t("modo byakugan fonte LB p.157-158, parcial+1, cena",
  modo.fonte === "LB p. 157–158"
  && modo.ativacao === "Ação parcial"
  && modo.custo === "1 de chakra");
t("modo byakugan benefícios: emoção/medir/distinguir (p.158)",
  modo.beneficios.some((b) => /emoç/i.test(b))
  && modo.beneficios.some((b) => /Medir Poder/.test(b))
  && modo.beneficios.some((b) => /Distinguir/.test(b)));

console.log(`frente2-r13: ${ok}/${total}`);
if (ok !== total) process.exit(1);
