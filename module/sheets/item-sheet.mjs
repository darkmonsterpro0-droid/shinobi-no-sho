/**
 * sheets/item-sheet.mjs — Ficha de Item (ItemSheetV2, Foundry v14)
 * ---------------------------------------------------------------------------
 * Uma única sheet para jutsu, equipamento e talento; o template decide
 * quais campos mostrar por tipo. Conteúdo provisório.
 * ---------------------------------------------------------------------------
 */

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
    return context;
  }

  static async #onSubmit(event, form, formData) {
    await this.item.update(formData.object);
  }
}
