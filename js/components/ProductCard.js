import { createButton } from "./Button.js";
import { createStatusBadge } from "./StatusBadge.js";
import { money } from "./format.js";

export function createProductCard(product, actions) {
  const node = document.createElement("article");
  node.className = "product card" + (product.selected ? " selected" : "");
  node.dataset.productId = String(product.id);

  node.appendChild(createStatusBadge({
    text: product.category, tone: "neutral", extraClass: "category-label"
  }));

  const name = document.createElement("h3");
  name.className = "name";
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = money(product.price);

  const row = document.createElement("div");
  row.className = "product-actions";
  row.append(
    createButton({
      label: "Подробнее", variant: "ghost", size: "sm",
      onClick: function () { actions.onDetails(product.id); }
    }),
    createButton({
      label: "В корзину", variant: "primary", size: "sm", disabled: product.archived === true,
      ariaLabel: "Добавить в корзину: " + product.name,
      onClick: function () { actions.onAdd(product.id); }
    })
  );

  node.append(name, price, row);
  return node;
}
