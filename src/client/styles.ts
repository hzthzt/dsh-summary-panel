export const styles = String.raw`
.dsh-summary-host { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.dsh-summary-host[data-open] { z-index: 1; }
.dsh-summary-toggle,
.dsh-summary-icon-button {
  display: inline-grid; place-items: center; flex: none; width: 28px; height: 28px; padding: 0;
  border: 0; border-radius: 6px; color: var(--dsw-alias-label-secondary);
  background: transparent; cursor: pointer;
}
.dsh-summary-toggle:hover,
.dsh-summary-icon-button:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }
.dsh-summary-toggle[aria-expanded='true'] { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-active); }
.dsh-summary-toggle[data-toolbar-aligned] { border-radius: 50%; }
.dsh-summary-toggle:focus-visible,
.dsh-summary-icon-button:focus-visible,
.dsh-summary-item:focus-visible,
.dsh-summary-disclosure:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-summary-panel {
  position: absolute; width: 320px; box-sizing: border-box; overflow: hidden;
  display: flex; flex-direction: column; pointer-events: auto;
  color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px;
  box-shadow: var(--dsw-shadow-lv3);
  animation: dsh-summary-enter var(--ds-transition-duration) var(--ds-ease-in-out);
}
.dsh-summary-panel__content { min-height: 0; overflow: auto; padding: 4px 0 12px; }
.dsh-summary-panel__mobile-header { display: none; }
.dsh-summary-section { padding: 12px 16px; }
.dsh-summary-section + .dsh-summary-section { border-top: 1px solid var(--dsw-alias-border-l1); }
.dsh-summary-section__header { display: flex; align-items: center; justify-content: space-between; min-height: 28px; margin-bottom: 8px; }
.dsh-summary-section__header h2 { margin: 0; font: inherit; font-size: 13px; line-height: 20px; font-weight: 600; letter-spacing: 0; }
.dsh-summary-list { display: flex; flex-direction: column; gap: 2px; }
.dsh-summary-item {
  display: flex; align-items: center; gap: 9px; width: 100%; min-height: 40px; padding: 6px 8px;
  border: 0; border-radius: 6px; text-align: left; color: inherit; background: transparent; cursor: pointer;
}
.dsh-summary-item:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-summary-item__icon { display: grid; place-items: center; width: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-summary-item__copy { min-width: 0; display: flex; flex-direction: column; }
.dsh-summary-item__primary,
.dsh-summary-item__secondary { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-summary-item__primary { font-size: 13px; line-height: 18px; font-weight: 500; }
.dsh-summary-item__secondary { font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
.dsh-summary-empty { margin: 8px 0 2px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-summary-disclosure { align-self: flex-start; margin: 4px 8px 0; padding: 3px 0; border: 0; color: var(--dsw-alias-brand-text); background: transparent; cursor: pointer; font: inherit; font-size: 12px; }
.dsh-summary-backdrop { position: absolute; inset: 0; border: 0; padding: 0; pointer-events: auto; background: rgb(0 0 0 / 32%); }
@keyframes dsh-summary-enter { from { opacity: 0; transform: translateX(8px); } to { opacity: 1; transform: translateX(0); } }
@media (max-width: 700px) {
  .dsh-summary-panel[data-mobile] { top: 0 !important; right: 0 !important; bottom: 0; width: min(320px, calc(100vw - 24px)); border-radius: 0; border-top: 0; border-bottom: 0; border-right: 0; box-shadow: var(--dsw-shadow-lv3); }
  .dsh-summary-panel__mobile-header { display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 0 12px 0 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); font-size: 13px; font-weight: 600; }
}
@media (prefers-reduced-motion: reduce) { .dsh-summary-panel { animation: none; } }
`
