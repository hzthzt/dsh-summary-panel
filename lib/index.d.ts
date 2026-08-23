import { Context } from "@deepseek-ai/cordis";

//#region src/index.d.ts
declare const name = "dsh-summary-panel";
/** Register Host capabilities for this plugin. */
declare function apply(_ctx: Context): void;
//#endregion
export { apply, name };