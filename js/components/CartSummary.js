import { createButton } from "./Button.js";
import { money } from "./format.js";

export function createCartSummary(state, actions) {
  const node = document.createElement("div");

  const totals = document.createElement("div");
  totals.className = "totals";

  function row(label, strong) {
    const line = document.createElement("div");
    line.className = "total-row" + (strong ? " sum" : "");
    const caption = document.createElement("span");
    caption.textContent = label;
    const value = document.createElement("b");
    line.append(caption, value);
    totals.appendChild(line);
    return value;
  }

  const positions = row("Позиций", false);
  const units = row("Единиц", false);
  const total = row("Итого", true);
  node.appendChild(totals);

  const checkout = createButton({
    label: "Оформить заказ", variant: "primary", block: true,
    onClick: actions.onCheckout
  });
  const clear = createButton({
    label: "Очистить корзину", variant: "ghost", block: true,
    onClick: actions.onClear
  });
  node.append(checkout, clear);

  function update(next) {
    positions.textContent = String(next.positions);
    units.textContent = String(next.units);
    total.textContent = money(next.total);
    checkout.disabled = next.positions === 0;
    clear.disabled = next.positions === 0;
  }

  update(state);
  return { node: node, update: update };
}
