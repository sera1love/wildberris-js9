export function createFooter(options) {
  const node = document.createElement("footer");
  node.className = "footer";
  const left = document.createElement("span");
  left.textContent = options.text;
  const right = document.createElement("span");
  right.textContent = options.keys;
  node.append(left, right);
  return node;
}
