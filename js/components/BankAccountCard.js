import { money } from "./format.js";

export function createBankAccountCard(account) {
  const node = document.createElement("section");
  node.className = "panel";

  const title = document.createElement("h2");
  title.textContent = account.title;
  node.appendChild(title);

  const caption = document.createElement("span");
  caption.className = "block-title";
  caption.textContent = account.primaryLabel;
  node.appendChild(caption);

  const primary = document.createElement("p");
  primary.className = "bank-sum";
  node.appendChild(primary);

  const linesBox = document.createElement("div");
  node.appendChild(linesBox);

  const note = document.createElement("p");
  note.className = "hint";
  note.textContent = account.note;
  node.appendChild(note);

  const slot = document.createElement("div");
  node.appendChild(slot);

  function update(next) {
    primary.textContent = money(next.primaryValue);
    linesBox.replaceChildren();
    (next.lines || []).forEach(function (item) {
      const line = document.createElement("div");
      line.className = "bank-line" + (item.tone === "success" ? " avail" : "");
      const label = document.createElement("span");
      label.textContent = item.label;
      const value = document.createElement("b");
      value.textContent = money(item.value);
      line.append(label, value);
      linesBox.appendChild(line);
    });
  }

  update(account);
  return { node: node, slot: slot, update: update };
}
