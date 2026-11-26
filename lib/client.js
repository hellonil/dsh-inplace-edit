window.__ModuleLoader__.load({
  id: "dsh-inplace-edit",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.tsx
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(client_exports);
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var STYLE = `
.dsh-inplace-edit {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin-top: 8px;
}
.dsh-inplace-edit button,
.dsh-inplace-edit textarea {
  font: inherit;
}
.dsh-inplace-edit-open {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(28px + var(--dsh-content-font-delta, 0px));
  height: calc(28px + var(--dsh-content-font-delta, 0px));
  padding: 6px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.dsh-inplace-edit-open svg {
  width: calc(16px + var(--dsh-content-font-delta, 0px));
  height: calc(16px + var(--dsh-content-font-delta, 0px));
}
.dsh-inplace-edit-open[aria-disabled='true'] {
  cursor: default;
  opacity: 0.4;
}
@media (hover: hover) {
  .dsh-inplace-edit-open:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-secondary);
  }
  .dsh-inplace-edit-open[aria-disabled='true']:hover {
    background: transparent;
    color: var(--dsw-alias-label-tertiary);
  }
}
.dsh-inplace-edit-panel {
  box-sizing: border-box;
  width: 100%;
  padding: 16px;
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-specific-bubble, var(--dsw-alias-background-secondary));
}
.dsh-inplace-edit-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 96px;
  resize: vertical;
  padding: 12px;
  border-radius: var(--dsw-radius-md, 8px);
  border: 1px solid var(--dsw-alias-border-secondary, transparent);
  background: var(--dsw-alias-background-primary, transparent);
  color: var(--dsw-alias-label-primary);
}
.dsh-inplace-edit-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
}
.dsh-inplace-edit-notice,
.dsh-inplace-edit-error {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: var(--dsh-content-font-size-secondary, 13px);
}
.dsh-inplace-edit-error {
  margin-top: 8px;
  color: var(--dsw-alias-label-primary);
}
.dsh-inplace-edit-buttons {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.dsh-inplace-edit-buttons button {
  border-radius: var(--dsw-radius-md, 8px);
  padding: 6px 12px;
  cursor: pointer;
}
.dsh-inplace-edit-cancel {
  border: 1px solid var(--dsw-alias-border-secondary, transparent);
  background: transparent;
  color: var(--dsw-alias-label-primary);
}
.dsh-inplace-edit-send {
  border: 0;
  background: var(--dsw-alias-background-accent, #4d6bfe);
  color: var(--dsw-alias-label-on-accent, #fff);
}
.dsh-inplace-edit-send:disabled,
.dsh-inplace-edit-cancel:disabled {
  cursor: default;
  opacity: 0.55;
}
`;
function promptForTurn(snapshot, turn) {
  const keys = snapshot.locations?.getTurn?.(turn);
  if (keys === void 0) return void 0;
  let found;
  for (const key of keys) {
    const node = snapshot.nodes?.get?.(key);
    if (node?.kind !== "user" || node.visibility === "hidden") continue;
    const data = node.data;
    if (data?.source?.kind !== "user" || typeof data.seq !== "number" || data.content === void 0) continue;
    found = { seq: data.seq, content: data.content };
  }
  return found;
}
function textOf(content) {
  return content.filter((block) => block.type === "text").map((block) => block.text ?? "").join("");
}
function EditPanel({ prompt, running, t, onClose, edit }) {
  const [draft, setDraft] = (0, import_react.useState)(textOf(prompt.content));
  const [sending, setSending] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const send = () => {
    if (sending || running || draft.trim().length === 0) return;
    setSending(true);
    setError(null);
    const content = [
      { type: "text", text: draft },
      ...prompt.content.filter((block) => block.type !== "text")
    ];
    void edit(prompt.seq, content).then((result) => {
      if (!result.ok) {
        setError(result.error?.message ?? t("edit.failed"));
        setSending(false);
        return;
      }
      onClose();
    }, (failure) => {
      setError(failure instanceof Error ? failure.message : t("edit.failed"));
      setSending(false);
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-inplace-edit-panel", "data-inplace-edit": true, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "textarea",
      {
        className: "dsh-inplace-edit-input",
        "aria-label": t("edit.label"),
        value: draft,
        disabled: sending,
        onChange: (event) => setDraft(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            send();
          }
          if (event.key === "Escape" && !sending) onClose();
        }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-inplace-edit-footer", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-inplace-edit-notice", children: t("edit.notice") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-inplace-edit-buttons", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-inplace-edit-cancel", disabled: sending, onClick: onClose, children: t("edit.cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-inplace-edit-send", disabled: sending || running || draft.trim().length === 0, onClick: send, children: sending ? t("edit.sending") : t("edit.send") })
      ] })
    ] }),
    running ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-inplace-edit-notice", role: "status", children: t("edit.unavailable") }) : null,
    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-inplace-edit-error", role: "alert", children: error }) : null
  ] });
}
function EditTail({ turn, useChat, useSession, t, edit }) {
  const prompt = useChat((snapshot) => promptForTurn(snapshot, turn.turn));
  const running = useSession((snapshot) => snapshot.running);
  const [open, setOpen] = (0, import_react.useState)(false);
  if (prompt === void 0) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-inplace-edit", children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditPanel, { prompt, running, t, edit, onClose: () => setOpen(false) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "button",
    {
      type: "button",
      className: "dsh-inplace-edit-open",
      "aria-label": t("edit.label"),
      title: running ? t("edit.unavailable") : t("edit.label"),
      "aria-disabled": running || void 0,
      onClick: running ? void 0 : () => setOpen(true),
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 16 16", fill: "none", strokeWidth: 1, "aria-hidden": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { vectorEffect: "non-scaling-stroke", d: "M8.85596 2.19971H4.19971C3.09514 2.19971 2.19971 3.09514 2.19971 4.19971V11.8003C2.19971 12.9049 3.09514 13.8003 4.19971 13.8003H11.8003C12.9049 13.8003 13.8003 12.9049 13.8003 11.8003V7.89893", stroke: "currentColor" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { vectorEffect: "non-scaling-stroke", d: "M7.7849 8.23878L13.888 2.13574", stroke: "currentColor" })
      ] })
    }
  ) });
}
var dictionaries = {
  zh: {
    "edit.action": "\u7F16\u8F91\u5E76\u91CD\u53D1",
    "edit.label": "\u7F16\u8F91\u6D88\u606F",
    "edit.notice": "\u7F16\u8F91\u540E\u5C06\u4ECE\u6B64\u5904\u91CD\u65B0\u5F00\u59CB\u5BF9\u8BDD\uFF0C\u5DF2\u6709\u4EA7\u7269\u4E0D\u4F1A\u88AB\u5220\u9664",
    "edit.cancel": "\u53D6\u6D88",
    "edit.send": "\u53D1\u9001",
    "edit.sending": "\u6B63\u5728\u53D1\u9001\u2026",
    "edit.unavailable": "\u8BF7\u5148\u505C\u6B62\u5F53\u524D\u4EFB\u52A1\uFF0C\u518D\u7F16\u8F91\u6D88\u606F",
    "edit.failed": "\u6D88\u606F\u91CD\u53D1\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"
  },
  en: {
    "edit.action": "Edit and resend",
    "edit.label": "Edit message",
    "edit.notice": "Editing restarts the conversation from here. Existing artifacts will be kept.",
    "edit.cancel": "Cancel",
    "edit.send": "Send",
    "edit.sending": "Sending\u2026",
    "edit.unavailable": "Stop the current task before editing a message",
    "edit.failed": "Could not resend the message. Try again."
  }
};
var inject = ["slots", "connection", "locale"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register("editResend", dictionaries), "edit-resend: locale");
  ctx.effect(() => {
    const tag = document.createElement("style");
    tag.dataset.plugin = "dsh-inplace-edit";
    tag.dataset.pluginCss = "dsh-inplace-edit/panel";
    tag.textContent = STYLE;
    document.head.appendChild(tag);
    return () => {
      tag.remove();
    };
  }, "edit-resend: style");
  ctx.slots.inject("conversation.chat.turnTail", () => ctx.slots.register({
    name: "conversation.chat.turnTail",
    id: "dsh-inplace-edit",
    locale: "editResend",
    order: 20,
    inject: (sessionId) => ({
      sessionId,
      edit: (targetSeq, content) => ctx.connection.rpc.call(
        "/api",
        "rollback/edit",
        { args: { request: { sessionId, targetSeq, content } } }
      )
    })
  }, EditTail));
}

    return module.exports;
  }
});
