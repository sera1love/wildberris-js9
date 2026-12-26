import { ALL_CATEGORY, START_DEBIT, CREDIT_LIMIT, STAGES } from "./constants.js";
import { parsePriceBound, parseAmount, readIdInput } from "./validators.js";
import * as storage from "./storage.js";
import * as store from "./store.js";
import * as catalog from "./catalog.js";
import * as cart from "./cart.js";
import * as account from "./account.js";
import * as orders from "./orders.js";
import * as bank from "./bank.js";
import * as admin from "./admin.js";
import * as analytics from "./analytics.js";
import * as ui from "./ui.js";

const NAV_ITEMS = [
  { name: "catalog", label: "Каталог" },
  { name: "cart", label: "Корзина" },
  { name: "account", label: "Личный кабинет" },
  { name: "bank", label: "Банк" },
  { name: "orders", label: "История заказов" },
  { name: "admin", label: "Админ-панель", adminOnly: true }
];

let googleAttempts = 0;

function signedIn() {
  const s = store.getSession();
  return s.isLoggedIn && store.getProfile() !== null;
}

function report(result) {
  if (result.ok) ui.notify(result.message || "Готово.", "ok");
  else ui.notify(result.error, "error");
  return result.ok;
}

function headerState() {
  const view = cart.getCartView();
  const profile = store.getProfile();
  const s = store.getSession();
  const name = ui.currentName();
  return {
    user: signedIn() ? profile.name : "Гость",
    units: view.units,
    total: view.total,
    active: name === "checkout" ? "cart" : name,
    isAdmin: s.isAdmin
  };
}

function orderView(order, withStage) {
  const paid = bank.isOrderPaid(order.id);
  const view = {
    id: order.id,
    createdAt: order.createdAt,
    rawDate: !withStage,
    items: order.items,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paid: paid
  };
  if (withStage) {
    const stage = admin.getStage(order.id);
    view.buyer = order.userEmail;
    view.stage = stage;
    view.nextStage = admin.nextStageOf(stage);
    view.blocked = stage === "NEW" && !paid;
  }
  return view;
}

function screenData(name) {
  const s = store.getSession();
  const profile = store.getProfile();
  const view = cart.getCartView();

  if (name === "catalog") {
    catalog.normalizeSelectedCategory();
    return {
      categories: store.getCategories(),
      selectedCategory: s.selectedCategory,
      sortDirection: s.sortDirection,
      query: s.searchQuery,
      priceFrom: s.priceFrom,
      priceTo: s.priceTo,
      products: catalog.visibleCatalog().map(function (p) {
        return { id: p.id, name: p.name, category: p.category, price: p.price, archived: p.isArchived, selected: p.id === s.selectedId };
      }),
      selectedProduct: catalog.findProduct(s.selectedId)
    };
  }

  if (name === "cart") return view;

  if (name === "account") {
    return { signedIn: signedIn(), profile: profile, ordersCount: orders.countMyOrders(), isAdmin: s.isAdmin };
  }

  if (name === "checkout") {
    return { lines: view.lines, total: view.total, recipient: profile === null ? "" : profile.name };
  }

  if (name === "orders") {
    return {
      signedIn: signedIn(),
      orders: signedIn() ? orders.myOrdersSorted().map(function (o) { return orderView(o, false); }) : []
    };
  }

  if (name === "bank") {
    const bankState = store.getBank();
    const broken = store.getBroken();
    let usable = false;
    let message = "Банк доступен после учебного входа. Гость не может выполнять банковские операции.";
    if (signedIn()) {
      if (broken.bank) message = "Сохранённые банковские данные повреждены. Счета не сброшены. Удалите ключ os_bank в DevTools, чтобы начать заново.";
      else if (bankState === null) message = "Счета ещё не созданы. Выйдите и войдите снова, чтобы создать стартовые счета.";
      else if (bankState.userEmail !== profile.email) message = "Счета принадлежат другому профилю (" + bankState.userEmail + "). Операции недоступны.";
      else usable = true;
    }
    return {
      signedIn: signedIn(),
      usable: usable,
      message: message,
      debitBalance: usable ? bankState.debitBalance : 0,
      creditLimit: usable ? bankState.creditLimit : 0,
      creditDebt: usable ? bankState.creditDebt : 0,
      available: usable ? bank.availableCredit() : 0,
      transactions: usable ? bank.transactionsSorted() : []
    };
  }

  if (name === "admin") {
    store.refreshDamageFlags();
    const broken = store.getBroken();
    const paidIds = bank.paidOrderIds();
    const all = orders.allOrdersSorted();
    const filtered = all.filter(function (order) {
      const paid = paidIds.includes(order.id);
      const stage = admin.getStage(order.id);
      if (s.ofPay === "paid" && !paid) return false;
      if (s.ofPay === "unpaid" && paid) return false;
      if (s.ofStage !== "all" && stage !== s.ofStage) return false;
      return true;
    });
    const catalogState = store.getCatalog();
    return {
      tab: s.adminTab,
      categories: store.getCategories(),
      categoryRows: store.getCategories().map(function (categoryName) {
        const counts = catalog.categoryCounters(categoryName);
        return { name: categoryName, active: counts.active, archived: counts.archived };
      }),
      products: catalog.adminProducts().map(function (p) {
        return {
          id: p.id, name: p.name, category: p.category, price: p.price,
          archived: p.isArchived, editing: p.id === s.editingId, usage: catalog.productUsage(p.id)
        };
      }),
      counters: catalog.catalogCounters(),
      catalogBroken: broken.catalog || catalogState === null,
      nextProductId: catalogState === null ? null : catalogState.nextProductId,
      editingId: s.editingId,
      orders: filtered.map(function (o) { return orderView(o, true); }),
      ordersTotal: all.length,
      ordersBroken: broken.orders || broken.orderAdmin,
      filters: { pQuery: s.pQuery, pCategoryFilter: s.pCategoryFilter, pStateFilter: s.pStateFilter, pSort: s.pSort, ofPay: s.ofPay, ofStage: s.ofStage },
      analytics: analytics.computeAnalytics(paidIds)
    };
  }

  return {};
}

function refresh() {
  ui.updateScreen(screenData(ui.currentName()));
  ui.updateHeader(headerState());
}

function show(name) {
  const page = ui.showScreen(name, screenData(name), actions);
  ui.updateHeader(headerState());
  if (name === "account" && !signedIn()) mountGoogle();
  return page;
}

function mountGoogle() {
  const page = ui.currentPage();
  if (!page || !page.googleSlot) return;
  const done = account.renderGoogleButton(page.googleSlot, function (response) {
    afterSignIn(account.googleSignIn(response.credential));
  });
  if (done) return;
  if (googleAttempts < 40) {
    googleAttempts += 1;
    setTimeout(mountGoogle, 250);
  } else {
    page.googleSlot.textContent = "Кнопка Google не загрузилась. Проверьте интернет и запуск через Live Server.";
  }
}

function afterSignIn(result) {
  if (!result.ok) { report(result); return; }
  const ready = bank.ensureBank();
  show("account");
  const page = ui.currentPage();
  if (page && page.clearForms) page.clearForms();
  if (!ready.ok) ui.notify(ready.error, "error");
  else ui.notify(result.message, "ok");
}

function bankOperation(key, action) {
  const page = ui.currentPage();
  const values = page.getValues();
  const errors = {};
  errors[key] = "";
  page.setErrors(errors);
  const result = action(values[key]);
  if (!result.ok) {
    errors[key] = result.error;
    page.setErrors(errors);
    return;
  }
  page.clearValues([key]);
  refresh();
  report(result);
}

const actions = {
  onNavigate: function (name) {
    if (name === "admin" && !admin.isAdminActive()) {
      ui.notify("Админ-панель доступна после входа и включения режима администратора.", "error");
      return;
    }
    show(name);
  },

  onPickCategory: function (name) {
    store.setSession({ selectedCategory: name });
    refresh();
  },

  onSort: function (direction) {
    store.setSession({ sortDirection: direction });
    refresh();
  },

  onApplyFilters: function () {
    const values = ui.currentPage().getValues();
    const from = parsePriceBound(values.min);
    const to = parsePriceBound(values.max);
    if (!from.ok) { ui.notify("Цена 'от' " + from.error + " Фильтр не применён.", "error"); return; }
    if (!to.ok) { ui.notify("Цена 'до' " + to.error + " Фильтр не применён.", "error"); return; }
    if (from.value !== null && to.value !== null && from.value > to.value) {
      ui.notify("Минимальная цена не может быть больше максимальной. Фильтр не применён.", "error");
      return;
    }
    store.setSession({ searchQuery: values.query.trim().toLowerCase(), priceFrom: from.value, priceTo: to.value });
    refresh();
    ui.notify("Фильтры применены.", "ok");
  },

  onResetFilters: function () {
    ui.currentPage().clearFilters();
    store.setSession({
      searchQuery: "", priceFrom: null, priceTo: null,
      selectedCategory: ALL_CATEGORY, sortDirection: "", selectedId: 0
    });
    refresh();
    ui.notify("Фильтры сброшены. Корзина сохранена.", "ok");
  },

  onDetails: function (id) {
    const product = catalog.findProduct(id);
    if (product === null) {
      store.setSession({ selectedId: 0 });
      refresh();
      ui.notify("Товар с ID " + id + " не найден. Выбор сброшен.", "error");
      return;
    }
    store.setSession({ selectedId: product.id });
    refresh();
    ui.notify("Выбран товар: " + product.name + ".", "ok");
  },

  onDetailsInput: function (raw) {
    const check = readIdInput(raw);
    if (!check.ok) { ui.notify("Введите числовой ID товара.", "error"); return; }
    actions.onDetails(check.value);
  },

  onAdd: function (id) {
    if (report(cart.addToCart(id))) refresh();
  },

  onAddSelected: function () {
    if (report(cart.addToCart(store.getSession().selectedId))) refresh();
  },

  onIncrease: function (id) { if (report(cart.changeQty(id, 1))) refresh(); },
  onDecrease: function (id) { if (report(cart.changeQty(id, -1))) refresh(); },
  onRemove: function (id) { if (report(cart.removeItem(id))) refresh(); },
  onClear: function () { if (report(cart.clearCart())) refresh(); },

  onInvalidId: function () { ui.notify("Введите числовой ID позиции корзины.", "error"); },

  onIdAction: function (id, step) {
    const result = step === 0 ? cart.removeItem(id) : cart.changeQty(id, step);
    if (report(result)) refresh();
  },

  onCheckout: function () {
    const check = orders.canOpenCheckout();
    if (!check.ok) {
      ui.notify(check.error, "error");
      show(check.goto);
      return;
    }
    show("checkout");
    ui.notify("Проверьте состав заказа и заполните поля.", "ok");
  },

  onBack: function () { show("cart"); },

  onConfirm: function () {
    const page = ui.currentPage();
    const values = page.getValues();
    page.setErrors({ checkout: "" });
    const result = orders.createOrder(values.recipient, values.address, values.payment);
    if (!result.ok) { page.setErrors({ checkout: result.error }); return; }
    cart.clearCart();
    show("orders");
    ui.notify("Заказ №" + result.order.id + " на " + result.order.total.toLocaleString("ru-RU") +
      " ₽. Учебный заказ создан. Оплата не выполнялась.", "ok");
  },

  onRegister: function () {
    const page = ui.currentPage();
    const values = page.getValues();
    page.setErrors({ reg: "" });
    const result = account.register(values.regName, values.regEmail, values.regEmailValid);
    if (!result.ok) { page.setErrors({ reg: result.error }); return; }
    const ready = bank.ensureBank();
    show("account");
    ui.currentPage().clearForms();
    if (!ready.ok) ui.notify(ready.error, "error");
    else ui.notify("Учебный профиль создан. Вход выполнен. Счета: Debit " + START_DEBIT.toLocaleString("ru-RU") +
      " ₽, доступно " + CREDIT_LIMIT.toLocaleString("ru-RU") + " ₽.", "ok");
  },

  onLogin: function () {
    const page = ui.currentPage();
    const values = page.getValues();
    page.setErrors({ login: "" });
    const result = account.login(values.loginEmail, values.loginEmailValid);
    if (!result.ok) { page.setErrors({ login: result.error }); return; }
    afterSignIn(result);
  },

  onLogout: function () {
    report(account.logout());
    show("account");
  },

  onPay: function (id) {
    if (report(bank.payOrder(id))) refresh();
  },

  onTopUp: function () { bankOperation("topUp", bank.topUp); },
  onCreditToDebit: function () { bankOperation("c2d", bank.creditToDebit); },
  onDebitToCredit: function () { bankOperation("d2c", bank.debitToCredit); },

  onToggleAdmin: function () {
    const result = admin.toggleAdmin();
    if (!result.ok) { report(result); return; }
    show(result.isAdmin ? "admin" : "account");
    report(result);
  },

  onTab: function (tab) {
    store.setSession({ adminTab: tab });
    refresh();
  },

  onFilter: function (patch) {
    store.setSession(patch);
    refresh();
  },

  onProductSave: function () {
    const page = ui.currentPage();
    const values = page.getValues();
    page.setErrors({ product: "" });
    const access = admin.requireAdmin();
    if (!access.ok) { page.setErrors({ product: access.error }); return; }
    const price = parseAmount(values.price);
    if (!price.ok) { page.setErrors({ product: "Цена: " + price.error }); return; }
    const result = catalog.saveProduct(values.id, values.name, values.category, price.value);
    if (!result.ok) { page.setErrors({ product: result.error }); return; }
    store.setSession({ editingId: 0 });
    page.clearProductForm();
    refresh();
    report(result);
  },

  onProductReset: function () {
    store.setSession({ editingId: 0 });
    ui.currentPage().clearProductForm();
    refresh();
  },

  onEdit: function (id) {
    const product = catalog.findProduct(id);
    if (product === null) { ui.notify("Товар с ID " + id + " не найден.", "error"); return; }
    store.setSession({ editingId: id });
    refresh();
    ui.currentPage().fillProduct(product);
  },

  onArchive: function (id, flag) {
    const access = admin.requireAdmin();
    if (!access.ok) { report(access); return; }
    if (report(catalog.setArchived(id, flag))) refresh();
  },

  onDelete: async function (id) {
    const access = admin.requireAdmin();
    if (!access.ok) { report(access); return; }
    store.refreshDamageFlags();
    const check = catalog.checkProductDeletable(id);
    if (!check.ok) { report(check); return; }
    const confirmed = await ui.askConfirm({
      title: "Удалить товар ID " + id + "?",
      text: "Удаление окончательное. Этот ID больше никогда не будет использован. Товары в корзине и заказах удалять нельзя — для них есть архив.",
      confirmLabel: "Удалить навсегда"
    });
    if (!confirmed) return;
    if (report(catalog.deleteProduct(id))) {
      if (store.getSession().editingId === id) {
        store.setSession({ editingId: 0 });
        ui.currentPage().clearProductForm();
      }
      refresh();
    }
  },

  onCategoryAdd: function () {
    const page = ui.currentPage();
    const values = page.getValues();
    page.setErrors({ category: "" });
    const access = admin.requireAdmin();
    if (!access.ok) { page.setErrors({ category: access.error }); return; }
    const result = catalog.addCategory(values.categoryName);
    if (!result.ok) { page.setErrors({ category: result.error }); return; }
    page.clearCategoryForm();
    refresh();
    report(result);
  },

  onCategoryRename: function (oldName, value) {
    const access = admin.requireAdmin();
    if (!access.ok) { report(access); return; }
    if (report(catalog.renameCategory(oldName, value))) refresh();
  },

  onCategoryDelete: async function (name) {
    const access = admin.requireAdmin();
    if (!access.ok) { report(access); return; }
    store.refreshDamageFlags();
    const check = catalog.checkCategoryDeletable(name);
    if (!check.ok) { report(check); return; }
    const confirmed = await ui.askConfirm({
      title: "Удалить категорию «" + name + "»?",
      text: "Категория пуста. Товары и заказы не изменятся.",
      confirmLabel: "Удалить категорию"
    });
    if (!confirmed) return;
    if (report(catalog.deleteCategory(name))) refresh();
  },

  onAdvance: function (id) {
    if (report(admin.advanceStage(id, bank.isOrderPaid(id)))) refresh();
  }
};

async function boot() {
  const problems = store.loadAll();

  if (store.getCatalog() === null && !store.getBroken().catalog) {
    try {
      const seed = await storage.readSeedProducts();
      const created = store.initCatalogFromSeed(seed);
      if (!created.ok) problems.push(created.error);
    } catch (error) {
      console.error("Ошибка загрузки продуктов:", error);
      problems.push("products.json недоступен. Откройте проект через Live Server.");
    }
  }

  ui.mountShell({
    items: NAV_ITEMS,
    active: "catalog",
    isAdmin: false,
    onNavigate: actions.onNavigate
  });

  show("catalog");

  if (problems.length > 0) ui.notify(problems.join(" "), "error");
  else ui.notify("Учебный проект: вход и оплата имитируются, реальные списания не выполняются.", "info");
}

boot();
