window.__ModuleLoader__.load({
	id: "dsh-summary-panel",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_runtime_client = require("@deepseek-ai/dsh-client-runtime/client");
		//#region src/client/controller.ts
		const STORAGE_KEY = "dsh.summary-panel.open.v1";
		var SummaryPanelController = class {
			#openSessions;
			#listeners = /* @__PURE__ */ new Set();
			#storage;
			constructor(storage = typeof window === "undefined" ? null : window.localStorage) {
				this.#storage = storage;
				this.#openSessions = readOpenSessions(storage);
			}
			isOpen = (sessionId) => this.#openSessions.has(sessionId);
			subscribe = (listener) => {
				this.#listeners.add(listener);
				return () => {
					this.#listeners.delete(listener);
				};
			};
			open(sessionId) {
				if (this.#openSessions.has(sessionId)) return;
				this.#openSessions.add(sessionId);
				this.#commit();
			}
			close(sessionId) {
				if (!this.#openSessions.delete(sessionId)) return;
				this.#commit();
			}
			toggle(sessionId) {
				if (this.#openSessions.has(sessionId)) this.#openSessions.delete(sessionId);
				else this.#openSessions.add(sessionId);
				this.#commit();
			}
			#commit() {
				try {
					this.#storage?.setItem(STORAGE_KEY, JSON.stringify([...this.#openSessions]));
				} catch {}
				for (const listener of this.#listeners) listener();
			}
		};
		function readOpenSessions(storage) {
			if (storage === null) return /* @__PURE__ */ new Set();
			try {
				const value = JSON.parse(storage.getItem("dsh.summary-panel.open.v1") ?? "[]");
				if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) return /* @__PURE__ */ new Set();
				return new Set(value);
			} catch {
				return /* @__PURE__ */ new Set();
			}
		}
		const FALLBACK = {
			presentation: "overlay",
			mobile: false,
			top: 56,
			right: 12
		};
		function toggleFor(sessionId) {
			return [...document.querySelectorAll("[data-dsh-summary-toggle]")].find((element) => element.dataset.sessionId === sessionId);
		}
		function measurePanelLayout(host, sessionId) {
			const overlay = host.closest("[data-shell-overlay]");
			const frame = overlay?.parentElement;
			if (overlay === null || overlay === void 0 || frame === null || frame === void 0) return { layout: FALLBACK };
			const details = overlay.previousElementSibling;
			const frameRect = frame.getBoundingClientRect();
			const detailsRect = details?.getBoundingClientRect();
			if (frameRect.width <= 0) return { layout: FALLBACK };
			if (frameRect.width < 700) return { layout: {
				presentation: "overlay",
				mobile: true,
				top: 0,
				right: 0
			} };
			const toggle = toggleFor(sessionId);
			const anchor = toggle?.getBoundingClientRect();
			const header = toggle?.closest("header")?.getBoundingClientRect();
			const top = Math.max(12, (header?.bottom ?? anchor?.bottom ?? frameRect.top + 48) - frameRect.top + 8);
			return { layout: {
				presentation: "overlay",
				mobile: false,
				top,
				right: (detailsRect === void 0 || detailsRect.width <= 1 ? 0 : detailsRect.width) + 12,
				maxHeight: Math.max(0, frameRect.height - top - 12)
			} };
		}
		function usePanelLayout(host, sessionId, open) {
			const [layout, setLayout] = (0, react.useState)(FALLBACK);
			(0, react.useLayoutEffect)(() => {
				if (!open || host === null) return;
				let frame;
				const update = () => {
					if (frame !== void 0) cancelAnimationFrame(frame);
					frame = requestAnimationFrame(() => {
						frame = void 0;
						setLayout(measurePanelLayout(host, sessionId).layout);
					});
				};
				update();
				const overlay = host.closest("[data-shell-overlay]");
				const frameElement = overlay?.parentElement;
				const detailsElement = overlay?.previousElementSibling;
				const observer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(update);
				if (frameElement !== null && frameElement !== void 0) observer?.observe(frameElement);
				if (detailsElement !== null && detailsElement !== void 0) observer?.observe(detailsElement);
				window.addEventListener("resize", update);
				return () => {
					window.removeEventListener("resize", update);
					observer?.disconnect();
					if (frame !== void 0) cancelAnimationFrame(frame);
				};
			}, [
				host,
				open,
				sessionId
			]);
			return layout;
		}
		//#endregion
		//#region src/client/locales.ts
		const NS = "summaryPanel";
		const zh = {
			"toggle.open": "打开摘要",
			"toggle.close": "关闭摘要",
			"panel.label": "会话摘要",
			"panel.close": "关闭摘要",
			"outputs.title": "输出",
			"outputs.empty": "暂无输出",
			"outputs.open": "打开 {path}",
			"outputs.more": "再显示 {count} 个",
			"outputs.less": "收起"
		};
		const en = {
			"toggle.open": "Open summary",
			"toggle.close": "Close summary",
			"panel.label": "Conversation summary",
			"panel.close": "Close summary",
			"outputs.title": "Outputs",
			"outputs.empty": "No outputs yet",
			"outputs.open": "Open {path}",
			"outputs.more": "Show {count} more",
			"outputs.less": "Show less"
		};
		//#endregion
		//#region src/client/SummaryPanel.tsx
		const PERSISTENT_INTERACTION = [
			"button",
			"a",
			"input",
			"textarea",
			"select",
			"[role=\"button\"]",
			"[role=\"separator\"]",
			"[data-side]",
			"[data-dsh-panel-host]"
		].join(",");
		function SummaryPanel({ useSessions, renderSlot, controller, t }) {
			const sessionId = useSessions((state) => state.current);
			const snapshot = (0, react.useCallback)(() => sessionId !== void 0 && controller.isOpen(sessionId), [controller, sessionId]);
			const open = (0, react.useSyncExternalStore)(controller.subscribe, snapshot, snapshot);
			const [host, setHost] = (0, react.useState)(null);
			const panel = (0, react.useRef)(null);
			const layout = usePanelLayout(host, sessionId ?? "", open);
			const close = (0, react.useCallback)(() => {
				if (sessionId !== void 0) controller.close(sessionId);
			}, [controller, sessionId]);
			(0, react.useEffect)(() => {
				if (!open || sessionId === void 0) return;
				const onKeyDown = (event) => {
					if (event.key === "Escape") close();
				};
				const onPointerDown = (event) => {
					const target = event.target;
					if (!(target instanceof Node) || panel.current?.contains(target)) return;
					const toggle = target instanceof Element ? target.closest("[data-dsh-summary-toggle]") : null;
					const persistent = target instanceof Element ? target.closest(PERSISTENT_INTERACTION) : null;
					if (toggle === null && persistent === null) close();
				};
				document.addEventListener("keydown", onKeyDown);
				document.addEventListener("pointerdown", onPointerDown);
				return () => {
					document.removeEventListener("keydown", onKeyDown);
					document.removeEventListener("pointerdown", onPointerDown);
				};
			}, [
				close,
				layout.presentation,
				open,
				sessionId
			]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: setHost,
				className: "dsh-summary-host",
				"data-open": open || void 0,
				children: open && sessionId !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [layout.mobile && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dsh-summary-backdrop",
					"aria-label": t("panel.close"),
					onClick: close
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("aside", {
					ref: panel,
					id: `dsh-summary-panel-${sessionId}`,
					className: "dsh-summary-panel",
					"data-presentation": layout.presentation,
					"data-mobile": layout.mobile || void 0,
					"aria-label": t("panel.label"),
					style: {
						top: layout.top,
						right: layout.right,
						maxHeight: layout.maxHeight
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-summary-panel__mobile-header",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("panel.label") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
							label: t("panel.close"),
							side: "bottom",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dsh-summary-icon-button",
								"aria-label": t("panel.close"),
								onClick: close,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCloseOutline16, { size: 16 })
							})
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-summary-panel__content",
						children: renderSlot("conversation.summary.section", {
							presentation: layout.presentation,
							closePanel: close
						})
					})]
				})] })
			});
		}
		//#endregion
		//#region src/client/SummaryToggle.tsx
		const TOOLBAR_BUTTON_SIZE = 28;
		const TOOLBAR_GAP = 4;
		function toolbarPosition() {
			const cluster = [...document.querySelectorAll("[data-dsh-toggle-cluster]")].find((element) => {
				const rect = element.getBoundingClientRect();
				return rect.width > 0 && rect.height > 0;
			});
			if (cluster === void 0) return void 0;
			const rect = cluster.getBoundingClientRect();
			return {
				position: "fixed",
				left: Math.max(8, rect.left - TOOLBAR_BUTTON_SIZE - TOOLBAR_GAP),
				top: rect.top,
				zIndex: 46
			};
		}
		function SummaryToggle({ sessionId, controller, t }) {
			const snapshot = (0, react.useCallback)(() => controller.isOpen(sessionId), [controller, sessionId]);
			const open = (0, react.useSyncExternalStore)(controller.subscribe, snapshot, snapshot);
			const [position, setPosition] = (0, react.useState)();
			const label = t(open ? "toggle.close" : "toggle.open");
			(0, react.useLayoutEffect)(() => {
				let cluster;
				const observer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(update);
				function update() {
					const nextCluster = [...document.querySelectorAll("[data-dsh-toggle-cluster]")].find((element) => {
						const rect = element.getBoundingClientRect();
						return rect.width > 0 && rect.height > 0;
					});
					if (nextCluster !== cluster) {
						observer?.disconnect();
						cluster = nextCluster;
						if (cluster !== void 0) observer?.observe(cluster);
					}
					const next = toolbarPosition();
					setPosition((current) => current?.left === next?.left && current?.top === next?.top && current?.position === next?.position ? current : next);
				}
				update();
				const mutations = typeof MutationObserver === "undefined" ? void 0 : new MutationObserver(update);
				mutations?.observe(document.body, {
					childList: true,
					subtree: true
				});
				window.addEventListener("resize", update);
				return () => {
					window.removeEventListener("resize", update);
					mutations?.disconnect();
					observer?.disconnect();
				};
			}, []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
				label,
				side: "bottom",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dsh-summary-toggle",
					"data-dsh-summary-toggle": true,
					"data-toolbar-aligned": position === void 0 ? void 0 : true,
					"data-session-id": sessionId,
					"aria-label": label,
					"aria-expanded": open,
					"aria-controls": `dsh-summary-panel-${sessionId}`,
					style: position,
					onClick: () => {
						controller.toggle(sessionId);
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconListPenOutline16, { size: 16 })
				})
			});
		}
		//#endregion
		//#region src/client/output-model.ts
		function aggregateOutputs(turns) {
			const records = [];
			for (const turn of turns) {
				const data = turn.data.get("deliverables");
				if (data === void 0) continue;
				records.push(...data.produced);
			}
			records.sort((left, right) => right.seq - left.seq);
			const seen = /* @__PURE__ */ new Set();
			return records.filter((record) => {
				if (seen.has(record.path)) return false;
				seen.add(record.path);
				return true;
			});
		}
		function basename(path) {
			const index = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
			return index < 0 ? path : path.slice(index + 1);
		}
		//#endregion
		//#region src/client/SummarySection.tsx
		function SummarySection({ title, actionLabel, onAction, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dsh-summary-section",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-summary-section__header",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: title }), actionLabel !== void 0 && onAction !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tooltip, {
						label: actionLabel,
						side: "bottom",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dsh-summary-icon-button",
							"aria-label": actionLabel,
							onClick: onAction,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconPlusOutline16, { size: 16 })
						})
					})]
				}), children]
			});
		}
		function SummaryItem({ icon = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCodeOutline16, { size: 16 }), primary, secondary, ...props }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "dsh-summary-item",
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-summary-item__icon",
					children: icon
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "dsh-summary-item__copy",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-summary-item__primary",
						children: primary
					}), secondary !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-summary-item__secondary",
						children: secondary
					})]
				})]
			});
		}
		function SummaryEmpty({ children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dsh-summary-empty",
				children
			});
		}
		//#endregion
		//#region src/client/OutputsSection.tsx
		const COLLAPSED_COUNT = 5;
		function OutputsSection({ sessionId, useSession, useSessions, openPath, t }) {
			const timeline = useSession((snapshot) => snapshot.chat.timeline);
			const cwd = useSessions((state) => state.byId[sessionId]?.cwd);
			const outputs = (0, react.useMemo)(() => aggregateOutputs(timeline.turns.values()), [timeline]);
			const [expanded, setExpanded] = (0, react.useState)(false);
			const visible = expanded ? outputs : outputs.slice(0, COLLAPSED_COUNT);
			const remaining = Math.max(0, outputs.length - COLLAPSED_COUNT);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SummarySection, {
				title: t("outputs.title"),
				children: outputs.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SummaryEmpty, { children: t("outputs.empty") }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-summary-list",
					children: [visible.map((output) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SummaryItem, {
						primary: basename(output.path),
						secondary: output.path,
						"aria-label": t("outputs.open", { path: output.path }),
						title: output.path,
						onClick: () => {
							openPath((0, _deepseek_ai_dsh_client_runtime_client.resolveWorkspacePath)(cwd, output.path));
						}
					}, output.path)), outputs.length > COLLAPSED_COUNT && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-summary-disclosure",
						onClick: () => {
							setExpanded((value) => !value);
						},
						children: expanded ? t("outputs.less") : t("outputs.more", { count: remaining })
					})]
				})
			});
		}
		//#endregion
		//#region src/client/styles.ts
		const styles = String.raw`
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
`;
		//#endregion
		//#region src/client/index.ts
		const inject = [
			"slots",
			"locale",
			"sessions",
			"workspaces"
		];
		/** Register the summary service, host, toggle, and built-in outputs section. */
		function apply(ctx) {
			const controller = new SummaryPanelController();
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-summary-panel: dictionaries");
			ctx.effect(() => {
				const tag = document.createElement("style");
				tag.dataset.plugin = "dsh-summary-panel";
				tag.textContent = styles;
				document.head.appendChild(tag);
				return () => {
					tag.remove();
				};
			}, "dsh-summary-panel: styles");
			ctx.effect(() => ctx.reflect.provide("summaryPanel", controller), "dsh-summary-panel: service");
			ctx.slots.inject("shell.overlay", () => ctx.slots.register({
				name: "shell.overlay",
				id: "summary-panel",
				order: 20,
				locale: NS,
				children: { "conversation.summary.section": {
					kind: "list",
					scope: "session"
				} },
				inject: () => ({ controller })
			}, SummaryPanel));
			ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
				name: "conversation.session.header.utilities",
				id: "summary-panel-toggle",
				order: 90,
				locale: NS,
				inject: () => ({ controller })
			}, SummaryToggle));
			ctx.slots.inject("conversation.summary.section", () => ctx.slots.register({
				name: "conversation.summary.section",
				id: "outputs",
				order: 10,
				locale: NS,
				inject: (_sessionId) => ({ openPath: (path) => ctx.workspaces.openPath(path) })
			}, OutputsSection));
		}
		//#endregion
		exports.STORAGE_KEY = STORAGE_KEY;
		exports.SummaryEmpty = SummaryEmpty;
		exports.SummaryItem = SummaryItem;
		exports.SummaryPanelController = SummaryPanelController;
		exports.SummarySection = SummarySection;
		exports.aggregateOutputs = aggregateOutputs;
		exports.apply = apply;
		exports.basename = basename;
		exports.inject = inject;
		exports.readOpenSessions = readOpenSessions;
		return module.exports;
	}
});
