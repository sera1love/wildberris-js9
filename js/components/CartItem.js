import { createButton } from "./Button.js";
import { createStatusBadge } from "./StatusBadge.js";
import { money } from "./format.js";

export function createCartItem(line, actions) {
  const node = document.createElement("div");
  node.className = "cart-line card";
  node.dataset.productId = String(line.id);

  const head = document.createElement("div");
  head.className = "cart-line-head";
  const name = document.createElement("span");
  name.className = "cart-line-name";
  name.textContent = line.missing ? "ID " + line.id + " — товар удалён из каталога" : line.name;
  head.appendChild(name);

  if (!line.missing) {
    const sum = document.createElement("span");
    sum.className = "cart-line-sum";
    sum.textContent = money(line.sum);
    head.appendChild(sum);
  }
  node.appendChild(head);

  const meta = document.createElement("div");
  meta.className = "cart-line-meta";
  meta.textContent = line.missing
    ? "Позиция недоступна: удалите её, чтобы оформить заказ."
    : money(line.price) + " × " + line.quantity;
  node.appendChild(meta);

  const foot = document.createElement("div");
  foot.className = "cart-line-foot";

  if (line.archived) {
    node.classList.add("archived");
    foot.appendChild(createStatusBadge({ text: "Архив: заказ недоступен", tone: "warning" }));
  } else if (line.missing) {
    node.classList.add("missing");
    foot.appendChild(createStatusBadge({ text: "Нет в каталоге", tone: "danger" }));
  } else {
    const qty = document.createElement("div");
    qty.className = "cart-qty";
    qty.append(
      createButton({
        label: "−", size: "sm", extraClass: "step",
        ariaLabel: "Уменьшить количество: " + line.name,
        onClick: function () { actions.onDecrease(line.id); }
      })
    );
    const value = document.createElement("span");
    value.className = "cart-qty-value";
    value.textContent = String(line.quantity);
    qty.appendChild(value);
    qty.append(
      createButton({
        label: "+", size: "sm", extraClass: "step",
        ariaLabel: "Увеличить количество: " + line.name,
        onClick: function () { actions.onIncrease(line.id); }
      })
    );
    foot.appendChild(qty);
  }

  foot.appendChild(createButton({
    label: "Удалить", variant: "danger", size: "sm",
    onClick: function () { actions.onRemove(line.id); }
  }));

  node.appendChild(foot);
  return node;
}
