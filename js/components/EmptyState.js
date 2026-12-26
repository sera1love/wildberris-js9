export function createEmptyState(options) {
  const node = document.createElement("div");
  node.className = "empty-state";

  const title = document.createElement("p");
  title.className = "empty-title";
  title.textContent = options.title;
  node.appendChild(title);

  if (options.hint) {
    const hint = document.createElement("p");
    hint.className = "empty-hint";
    hint.textContent = options.hint;
    node.appendChild(hint);
  }
  return node;
}
