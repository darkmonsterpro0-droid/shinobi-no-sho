/**
 * sheets/item-sheet.mjs — Ficha de Item (ItemSheetV2, Foundry v14)
 * ---------------------------------------------------------------------------
 * Uma única sheet para jutsu, equipamento e talento; o template decide
 * quais campos mostrar por tipo. Conteúdo provisório.
 * ---------------------------------------------------------------------------
 */

import { APTIDOES_COMBATE, APTIDOES_SAIKA_IKKI, ARMAS_DE_FOGO, FERRAMENTAS_UTILITARIAS, DISPOSITIVOS_KUGUTSU } from "../config.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class ShinobiItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "item"],
    position: { width: 480, height: 480 },
    window: { resizable: true },
    form: { handler: ShinobiItemSheet.#onSubmit, submitOnChange: true }
  };

  static PARTS = {
    form: { template: "systems/shinobi-no-sho/templates/item-sheet.hbs" }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.system = this.item.system;
    // v1.1.0 — Aptidões de Combate: catálogo p/ o datalist do campo aptidão.
    context.aptidoesCombate = APTIDOES_COMBATE;
    // v1.2.0 — Armas de Fogo: catálogo p/ o datalist do campo arma de fogo;
    // Saika Ikki entra no mesmo datalist de aptidões (são talentos restritos).
    context.aptidoesSaika = APTIDOES_SAIKA_IKKI;
    context.armasFogo = ARMAS_DE_FOGO;
    // v1.3.0 — Ferramentas Shinobi Utilitárias: catálogo p/ o datalist
    // do campo ferramenta utilitária.
    context.ferramentas = FERRAMENTAS_UTILITARIAS;
    // v2.16.0 — Dispositivos Kugutsu: catálogo p/ o datalist do campo
    // dispositivo (o item do compêndio liga-se ao catálogo por
    // dispositivoId, como ferramentaId).
    context.dispositivos = DISPOSITIVOS_KUGUTSU;
    return context;
  }

  static async #onSubmit(event, form, formData) {
    await this.item.update(formData.object);
  }
}
