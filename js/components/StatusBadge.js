export function createStatusBadge(options) {
  const node = document.createElement("span");
  node.className = "badge badge-" + (options.tone || "neutral");
  if (options.extraClass) node.className += " " + options.extraClass;
  node.textContent = options.text;
  if (options.title) node.title = options.title;
  return node;
}
