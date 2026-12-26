import { createButton } from "./Button.js";

export function createConfirmDialog(options) {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  const panel = document.createElement("div");
  panel.className = "modal";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", options.title);

  const title = document.createElement("h2");
  title.textContent = options.title;
  const text = document.createElement("p");
  text.className = "modal-text";
  text.textContent = options.text;

  const actions = document.createElement("div");
  actions.className = "modal-actions";
  const cancel = createButton({
    label: options.cancelLabel || "Отмена", variant: "ghost",
    onClick: function () { options.onResolve(false); }
  });
  const confirm = createButton({
    label: options.confirmLabel || "Удалить", variant: "danger",
    onClick: function () { options.onResolve(true); }
  });
  actions.append(cancel, confirm);

  panel.append(title, text, actions);
  overlay.appendChild(panel);
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) options.onResolve(false);
  });

  return { node: overlay, focus: function () { cancel.focus(); } };
}
