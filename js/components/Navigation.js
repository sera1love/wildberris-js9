import { createButton } from "./Button.js";

export function createNavigation(options) {
  const node = document.createElement("nav");
  node.className = "nav";
  node.setAttribute("aria-label", "Основная навигация");

  const buttons = {};
  options.items.forEach(function (item) {
    const button = createButton({
      label: item.label,
      extraClass: "nav-btn",
      onClick: function () { options.onNavigate(item.name); }
    });
    buttons[item.name] = button;
    node.appendChild(button);
  });

  function update(state) {
    options.items.forEach(function (item) {
      const button = buttons[item.name];
      button.classList.toggle("hidden", item.adminOnly === true && state.isAdmin !== true);
      button.classList.toggle("active", item.name === state.active);
    });
  }

  update({ active: options.active, isAdmin: options.isAdmin });
  return { node: node, update: update };
}
