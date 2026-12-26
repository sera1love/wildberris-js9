import { createCartItem } from "../components/CartItem.js";
import { createCartSummary } from "../components/CartSummary.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createButton } from "../components/Button.js";
import { readIdInput } from "../validators.js";

export function createCartPage(data, actions) {
  const node = document.createElement("div");
  node.className = "screen";

  const panel = document.createElement("div");
  panel.className = "panel";

  const head = document.createElement("div");
  head.className = "panel-head";
  const title = document.createElement("h2");
  title.textContent = "Корзина";
  head.appendChild(title);
  panel.appendChild(head);

  const list = document.createElement("div");
  list.id = "cartList";
  list.className = "card-list";
  panel.appendChild(list);

  const byId = document.createElement("div");
  byId.className = "cart-by-id";
  const caption = document.createElement("span");
  caption.className = "block-title";
  caption.textContent = "Действие по ID позиции";
  const fields = document.createElement("div");
  fields.className = "fields";
  const idInput = document.createElement("input");
  idInput.id = "cartId";
  idInput.className = "num";
  idInput.type = "text";
  idInput.inputMode = "numeric";
  idInput.placeholder = "ID позиции";
  idInput.setAttribute("aria-label", "ID позиции корзины");

  function act(step) {
    const check = readIdInput(idInput.value);
    if (!check.ok) { actions.onInvalidId(); return; }
    actions.onIdAction(check.value, step);
  }

  fields.append(idInput,
    createButton({ label: "−", size: "sm", extraClass: "step", ariaLabel: "Уменьшить по ID", onClick: function () { act(-1); } }),
    createButton({ label: "+", size: "sm", extraClass: "step", ariaLabel: "Увеличить по ID", onClick: function () { act(1); } }),
    createButton({ label: "Удалить", variant: "danger", size: "sm", onClick: function () { act(0); } })
  );
  byId.append(caption, fields);
  panel.appendChild(byId);

  const summary = createCartSummary(data, actions);
  panel.appendChild(summary.node);
  node.appendChild(panel);

  function update(next) {
    if (next.lines.length === 0) {
      list.replaceChildren(createEmptyState({
        title: "Корзина пуста",
        hint: "Добавьте товары из каталога — счётчики и итог обновятся сразу."
      }));
    } else {
      list.replaceChildren.apply(list, next.lines.map(function (line) {
        return createCartItem(line, actions);
      }));
    }
    summary.update(next);
  }

  update(data);
  return { node: node, update: update };
}
