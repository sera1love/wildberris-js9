import { createHeader } from "./components/Header.js";
import { createFooter } from "./components/Footer.js";
import { createNotification } from "./components/Notification.js";
import { createConfirmDialog } from "./components/ConfirmDialog.js";
import { createCatalogPage } from "./pages/CatalogPage.js";
import { createCartPage } from "./pages/CartPage.js";
import { createAccountPage } from "./pages/AccountPage.js";
import { createCheckoutPage } from "./pages/CheckoutPage.js";
import { createOrdersPage } from "./pages/OrdersPage.js";
import { createBankPage } from "./pages/BankPage.js";
import { createAdminPage } from "./pages/AdminPage.js";

const roots = {
  header: document.querySelector("#headerRoot"),
  notice: document.querySelector("#noticeRoot"),
  screen: document.querySelector("#screenRoot"),
  footer: document.querySelector("#footerRoot"),
  modal: document.querySelector("#modalRoot")
};

const builders = {
  catalog: createCatalogPage,
  cart: createCartPage,
  account: createAccountPage,
  checkout: createCheckoutPage,
  orders: createOrdersPage,
  bank: createBankPage,
  admin: createAdminPage
};

let header = null;
let current = null;
let modalCleanup = null;

export function mountShell(options) {
  header = createHeader({
    items: options.items,
    active: options.active,
    isAdmin: options.isAdmin,
    onNavigate: options.onNavigate
  });
  roots.header.replaceChildren(header.node);
  roots.footer.replaceChildren(createFooter({
    text: "Online Shopping — Frontend v9.0 — Component-Based Architecture",
    keys: "os_profile • os_cart • os_orders • os_bank • os_catalog • os_order_admin"
  }));
}

export function updateHeader(state) {
  if (header) header.update(state);
}

export function showScreen(name, data, actions) {
  const builder = builders[name];
  current = { name: name, page: builder(data, actions) };
  roots.screen.replaceChildren(current.page.node);
  return current.page;
}

export function updateScreen(data) {
  if (current && current.page.update) current.page.update(data);
  return current ? current.page : null;
}

export function currentPage() {
  return current ? current.page : null;
}

export function currentName() {
  return current ? current.name : null;
}

export function notify(text, type) {
  roots.notice.replaceChildren(createNotification({
    text: text,
    type: type || "info",
    onDismiss: function () { roots.notice.replaceChildren(); }
  }));
}

export function clearNotice() {
  roots.notice.replaceChildren();
}

export function askConfirm(options) {
  return new Promise(function (resolve) {
    let settled = false;
    function finish(value) {
      if (settled) return;
      settled = true;
      if (modalCleanup) { modalCleanup(); modalCleanup = null; }
      roots.modal.replaceChildren();
      resolve(value);
    }
    const dialog = createConfirmDialog({
      title: options.title,
      text: options.text,
      confirmLabel: options.confirmLabel,
      cancelLabel: options.cancelLabel,
      onResolve: finish
    });
    function onKey(event) {
      if (event.key === "Escape") finish(false);
    }
    document.addEventListener("keydown", onKey);
    modalCleanup = function () { document.removeEventListener("keydown", onKey); };
    roots.modal.replaceChildren(dialog.node);
    dialog.focus();
  });
}
