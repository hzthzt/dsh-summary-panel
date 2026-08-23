# DeepSeek Harness compatibility

- Repository: https://github.com/deepseek-ai/deepseek-harness
- Tag: `dsh-v0.1.1-rc.2`
- Commit: `b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`
- Package version: `0.1.1-rc.2`
- Plugin kind: `Client`

Re-check public types, configuration rows, and any Client Slot, Settings, Credentials, or Remote contract before changing this baseline.

## Compatibility decisions

- The plugin contributes only to additive slots: `conversation.session.header.utilities` and `shell.overlay`.
- `conversation.summary.section` is declared by the overlay host as a session-scoped list slot. Removing the host cascades all section registrations through SlotRegistry lifecycle semantics.
- Produced files are read from `snapshot.chat.timeline.turns[*].data.get('deliverables')`, whose `produced` entries carry successful mutation `seq` and `path` values.
- File paths are resolved with the runtime's public `resolveWorkspacePath` before `ctx.workspaces.openPath`.
- Popover placement relies on the AppFrame DOM order: the `[data-shell-overlay]` element is preceded by the details column. The popover uses that column's measured width to stay to its left, never mutates the center column, and falls back to a right-aligned overlay when the structure is unavailable.
- Optional shell-toolbar alignment uses the non-owning `[data-dsh-toggle-cluster]` marker when a visible contributor provides it. The button remains owned by `conversation.session.header.utilities`, does not move foreign DOM, and falls back to native header placement when the marker is absent.
- The published `@deepseek-ai/dsh-client-test-runtime@0.1.1-rc.2` references an unpackaged `ui-renderer/src` file, and browser `./client` bundles require Harness ModuleLoader. Standalone tests therefore exercise the same real SlotCore declaration and lifecycle implementation while component tests mock only packaged browser presentation entries.
