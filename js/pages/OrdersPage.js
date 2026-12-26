import { createOrderCard } from "../components/OrderCard.js";
import { createEmptyState } from "../components/EmptyState.js";

export function createOrdersPage(data, actions) {
  const node = document.createElement("div");
  node.className = "screen";

  const panel = document.createElement("section");
  panel.className = "panel";
  const title = document.createElement("h2");
  title.textContent = "История заказов";
  const list = document.createElement("div");
  list.id = "historyList";
  list.className = "history-list";
  panel.append(title, list);
  node.appendChild(panel);

  function update(next) {
    if (!next.signedIn) {
      list.replaceChildren(createEmptyState({
        title: "История доступна после учебного входа",
        hint: "Войдите в личном кабинете — заказы этого профиля появятся здесь."
      }));
      return;
    }
    if (next.orders.length === 0) {
      list.replaceChildren(createEmptyState({
        title: "У вас пока нет заказов",
        hint: "Соберите корзину и оформите первый учебный заказ."
      }));
      return;
    }
    list.replaceChildren.apply(list, next.orders.map(function (order) {
      return createOrderCard(order, actions);
    }));
  }

  update(data);
  return { node: node, update: update };
}
