export function createButton(options) {
  const label = options.label;
  const variant = options.variant || "secondary";
  const node = document.createElement("button");
  node.type = options.type || "button";

  let cls = "btn";
  if (variant === "primary") cls += " btn-primary primary";
  if (variant === "ghost") cls += " btn-ghost ghost";
  if (variant === "danger") cls += " btn-danger remove";
  if (options.size === "sm") cls += " btn-sm small";
  if (options.block) cls += " btn-block wide";
  if (options.extraClass) cls += " " + options.extraClass;
  node.className = cls;

  node.textContent = label;
  node.disabled = options.disabled === true;
  if (options.ariaLabel) node.setAttribute("aria-label", options.ariaLabel);
  if (options.title) node.title = options.title;
  if (options.onClick) node.addEventListener("click", options.onClick);
  return node;
}
