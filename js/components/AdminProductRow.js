import { createButton } from "./Button.js";
import { createStatusBadge } from "./StatusBadge.js";
import { money } from "./format.js";

export function createAdminProductRow(product, actions) {
  const row = document.createElement("tr");
  row.dataset.productId = String(product.id);
  let cls = "";
  if (product.archived) cls += "archived ";
  if (product.editing) cls += "editing";
  row.className = cls.trim();

  [String(product.id), product.name, product.category, money(product.price)].forEach(function (value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
  });

  const stateCell = document.createElement("td");
  stateCell.appendChild(createStatusBadge({
    text: product.archived ? "Архив" : "Активен",
    tone: product.archived ? "warning" : "success"
  }));
  row.appendChild(stateCell);

  const refsCell = document.createElement("td");
  if (product.usage.inCart === 0 && product.usage.inOrders === 0) {
    refsCell.className = "muted-cell";
    refsCell.textContent = "—";
  } else {
    const chips = document.createElement("div");
    chips.className = "ref-chips";
    if (product.usage.inCart > 0) {
      const chip = document.createElement("span");
      chip.className = "ref-chip cart";
      chip.textContent = "корзина " + product.usage.inCart + " шт.";
      chips.appendChild(chip);
    }
    if (product.usage.inOrders > 0) {
      const chip = document.createElement("span");
      chip.className = "ref-chip order";
      chip.textContent = "заказы " + product.usage.inOrders;
      chips.appendChild(chip);
    }
    refsCell.appendChild(chips);
  }
  row.appendChild(refsCell);

  const actionsCell = document.createElement("td");
  const wrap = document.createElement("div");
  wrap.className = "admin-actions";
  wrap.append(
    createButton({ label: "Править", variant: "ghost", size: "sm", onClick: function () { actions.onEdit(product.id); } }),
    createButton({
      label: product.archived ? "Вернуть" : "Архив", variant: "ghost", size: "sm",
      onClick: function () { actions.onArchive(product.id, !product.archived); }
    }),
    createButton({ label: "Удалить", variant: "danger", size: "sm", onClick: function () { actions.onDelete(product.id); } })
  );
  actionsCell.appendChild(wrap);
  row.appendChild(actionsCell);

  return row;
}
