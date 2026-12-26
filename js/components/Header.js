import { createNavigation } from "./Navigation.js";
import { money } from "./format.js";

export function createHeader(options) {
  const node = document.createElement("header");
  node.className = "header";

  const inner = document.createElement("div");
  inner.className = "header-inner";

  const logo = document.createElement("h1");
  logo.className = "logo";
  logo.append("Online");
  const tail = document.createElement("span");
  tail.textContent = "Shopping";
  logo.appendChild(tail);

  const navigation = createNavigation({
    items: options.items,
    active: options.active,
    isAdmin: options.isAdmin,
    onNavigate: options.onNavigate
  });

  const cart = document.createElement("div");
  cart.className = "header-cart";
  const user = document.createElement("span");
  user.className = "header-cart-label";
  const units = document.createElement("span");
  units.className = "header-units";
  const total = document.createElement("span");
  total.id = "headerTotal";
  cart.append(user, units, total);

  const version = document.createElement("span");
  version.className = "version";
  version.textContent = "v9.0";

  inner.append(logo, navigation.node, cart, version);
  node.appendChild(inner);

  function update(state) {
    navigation.update({ active: state.active, isAdmin: state.isAdmin });
    user.textContent = state.user;
    units.textContent = state.units + " шт.";
    total.textContent = money(state.total);
  }

  return { node: node, update: update };
}
