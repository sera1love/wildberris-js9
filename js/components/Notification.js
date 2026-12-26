import { createButton } from "./Button.js";

export function createNotification(options) {
  const type = options.type || "info";
  const node = document.createElement("div");
  node.className = "notice" + (type === "ok" ? " ok" : type === "error" ? " error" : "");
  if (options.inline) node.className += " notice-inline";
  node.setAttribute("role", type === "error" ? "alert" : "status");

  const text = document.createElement("span");
  text.className = "notice-text";
  text.textContent = options.text;
  node.appendChild(text);

  if (options.onDismiss) {
    node.appendChild(createButton({
      label: "×", variant: "ghost", size: "sm",
      ariaLabel: "Закрыть сообщение", extraClass: "notice-close",
      onClick: options.onDismiss
    }));
  }
  return node;
}
