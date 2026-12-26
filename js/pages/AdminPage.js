import { createButton } from "../components/Button.js";
import { createFormField } from "../components/FormField.js";
import { createAdminProductRow } from "../components/AdminProductRow.js";
import { createOrderCard } from "../components/OrderCard.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createNotification } from "../components/Notification.js";
import { createAnalyticsBlock } from "./AnalyticsPage.js";

const TABS = [
  { name: "products", label: "Товары" },
  { name: "categories", label: "Категории" },
  { name: "orders", label: "Заказы" },
  { name: "analytics", label: "Аналитика" }
];

export function createAdminPage(data, actions) {
  const node = document.createElement("div");
  node.className = "screen";

  const head = document.createElement("div");
  head.className = "admin-head";
  const tabs = document.createElement("div");
  tabs.className = "admin-tabs";
  const tabButtons = TABS.map(function (tab) {
    const button = createButton({
      label: tab.label, extraClass: "admin-tab",
      onClick: function () { actions.onTab(tab.name); }
    });
    tabs.appendChild(button);
    return { name: tab.name, node: button };
  });
  const chip = document.createElement("span");
  chip.className = "admin-mode-chip";
  chip.textContent = "Учебный режим администратора";
  head.append(tabs, chip);
  node.appendChild(head);

  /* Товары */
  const productsBlock = document.createElement("div");
  const productsPanel = document.createElement("section");
  productsPanel.className = "panel";
  const productsHead = document.createElement("div");
  productsHead.className = "panel-head";
  const productsTitle = document.createElement("h2");
  productsTitle.textContent = "Товары";
  const productsCount = document.createElement("span");
  productsCount.className = "hint";
  productsCount.id = "productsCount";
  productsHead.append(productsTitle, productsCount);

  const toolbar = document.createElement("div");
  toolbar.className = "admin-toolbar";
  const search = document.createElement("input");
  search.id = "pSearch";
  search.className = "search";
  search.type = "text";
  search.placeholder = "Поиск по названию или ID";
  search.setAttribute("aria-label", "Поиск товара");
  search.value = data.filters.pQuery;
  search.addEventListener("input", function () { actions.onFilter({ pQuery: search.value.trim().toLowerCase() }); });

  const catFilter = document.createElement("select");
  catFilter.id = "pCatFilter";
  catFilter.setAttribute("aria-label", "Фильтр по категории");
  catFilter.addEventListener("change", function () { actions.onFilter({ pCategoryFilter: catFilter.value }); });

  const stateFilter = document.createElement("select");
  stateFilter.id = "pStateFilter";
  stateFilter.setAttribute("aria-label", "Фильтр по состоянию");
  [["all", "Все состояния"], ["active", "Только активные"], ["archived", "Только архив"]].forEach(function (pair) {
    const opt = document.createElement("option");
    opt.value = pair[0];
    opt.textContent = pair[1];
    stateFilter.appendChild(opt);
  });
  stateFilter.value = data.filters.pStateFilter;
  stateFilter.addEventListener("change", function () { actions.onFilter({ pStateFilter: stateFilter.value }); });

  const sortSelect = document.createElement("select");
  sortSelect.id = "pSort";
  sortSelect.setAttribute("aria-label", "Сортировка");
  [["id", "По ID"], ["priceAsc", "Цена ↑"], ["priceDesc", "Цена ↓"], ["name", "По названию"]].forEach(function (pair) {
    const opt = document.createElement("option");
    opt.value = pair[0];
    opt.textContent = pair[1];
    sortSelect.appendChild(opt);
  });
  sortSelect.value = data.filters.pSort;
  sortSelect.addEventListener("change", function () { actions.onFilter({ pSort: sortSelect.value }); });

  toolbar.append(search, catFilter, stateFilter, sortSelect);

  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";
  const table = document.createElement("table");
  table.className = "admin-table";
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  ["ID", "Название", "Категория", "Цена", "Состояние", "Ссылки", "Действия"].forEach(function (label) {
    const th = document.createElement("th");
    th.textContent = label;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  const tbody = document.createElement("tbody");
  tbody.id = "productsTbody";
  table.append(thead, tbody);
  tableWrap.appendChild(table);

  const formMode = document.createElement("p");
  formMode.className = "admin-form-mode";
  formMode.id = "pfMode";

  const productForm = document.createElement("form");
  productForm.className = "admin-form";
  productForm.noValidate = true;
  const pfId = createFormField({ id: "pfId", label: "ID: пусто — новый товар; существующий ID — редактирование", placeholder: "ID", inputMode: "numeric", extraClass: "num" });
  const pfName = createFormField({ id: "pfName", label: "Название", placeholder: "Название товара" });
  const pfCategory = createFormField({ id: "pfCategory", label: "Категория", options: [] });
  const pfPrice = createFormField({ id: "pfPrice", label: "Цена, ₽", placeholder: "1200", inputMode: "numeric", extraClass: "num" });
  const productNotice = document.createElement("div");
  const productButtons = document.createElement("div");
  productButtons.className = "fields";
  productButtons.append(
    createButton({ label: "Сохранить товар", variant: "primary", type: "submit" }),
    createButton({ label: "Очистить (новый товар)", variant: "ghost", onClick: actions.onProductReset })
  );
  productForm.append(pfId.node, pfName.node, pfCategory.node, pfPrice.node, productNotice, productButtons);
  productForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onProductSave();
  });

  const productsHint = document.createElement("p");
  productsHint.className = "hint";
  productsHint.textContent = "Цена и название берутся из каталога: текущая корзина пересчитывается, снимки старых заказов не меняются.";
  productsPanel.append(productsHead, toolbar, tableWrap, formMode, productForm, productsHint);
  productsBlock.appendChild(productsPanel);

  /* Категории */
  const categoriesBlock = document.createElement("div");
  const categoriesPanel = document.createElement("section");
  categoriesPanel.className = "panel";
  const categoriesHead = document.createElement("div");
  categoriesHead.className = "panel-head";
  const categoriesTitle = document.createElement("h2");
  categoriesTitle.textContent = "Категории";
  const categoriesCount = document.createElement("span");
  categoriesCount.className = "hint";
  categoriesCount.id = "categoriesCount";
  categoriesHead.append(categoriesTitle, categoriesCount);
  const categoriesList = document.createElement("div");
  categoriesList.id = "categoriesList";
  const categoryForm = document.createElement("form");
  categoryForm.className = "admin-form";
  categoryForm.noValidate = true;
  const cfName = createFormField({ id: "cfName", label: "Новая категория", placeholder: "Например, Аксессуары" });
  const categoryNotice = document.createElement("div");
  categoryForm.append(cfName.node, categoryNotice,
    createButton({ label: "Добавить категорию", variant: "primary", block: true, type: "submit" }));
  categoryForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onCategoryAdd();
  });
  const categoriesHint = document.createElement("p");
  categoriesHint.className = "hint";
  categoriesHint.textContent = "Категорию с товарами, включая архивные, удалить нельзя. Переименование обновляет каталог и фильтр, но не старые заказы.";
  categoriesPanel.append(categoriesHead, categoriesList, categoryForm, categoriesHint);
  categoriesBlock.appendChild(categoriesPanel);

  /* Заказы */
  const ordersBlock = document.createElement("div");
  const ordersPanel = document.createElement("section");
  ordersPanel.className = "panel";
  const ordersHead = document.createElement("div");
  ordersHead.className = "panel-head";
  const ordersTitle = document.createElement("h2");
  ordersTitle.textContent = "Заказы";
  const ordersCount = document.createElement("span");
  ordersCount.className = "hint";
  ordersCount.id = "ordersCount";
  ordersHead.append(ordersTitle, ordersCount);
  const orderFilters = document.createElement("div");
  orderFilters.className = "fields";
  const ofPay = document.createElement("select");
  ofPay.id = "ofPay";
  ofPay.setAttribute("aria-label", "Фильтр по оплате");
  [["all", "Все заказы"], ["paid", "Оплаченные"], ["unpaid", "Неоплаченные"]].forEach(function (pair) {
    const opt = document.createElement("option");
    opt.value = pair[0];
    opt.textContent = pair[1];
    ofPay.appendChild(opt);
  });
  ofPay.value = data.filters.ofPay;
  ofPay.addEventListener("change", function () { actions.onFilter({ ofPay: ofPay.value }); });
  const ofStage = document.createElement("select");
  ofStage.id = "ofStage";
  ofStage.setAttribute("aria-label", "Фильтр по стадии");
  [["all", "Все стадии"], ["NEW", "NEW"], ["PROCESSING", "PROCESSING"], ["SHIPPED", "SHIPPED"], ["COMPLETED", "COMPLETED"]].forEach(function (pair) {
    const opt = document.createElement("option");
    opt.value = pair[0];
    opt.textContent = pair[1];
    ofStage.appendChild(opt);
  });
  ofStage.value = data.filters.ofStage;
  ofStage.addEventListener("change", function () { actions.onFilter({ ofStage: ofStage.value }); });
  orderFilters.append(ofPay, ofStage);
  const ordersWrap = document.createElement("div");
  ordersWrap.className = "table-wrap";
  const ordersList = document.createElement("div");
  ordersList.id = "adminOrdersList";
  ordersList.className = "history-list";
  ordersWrap.appendChild(ordersList);
  const ordersHint = document.createElement("p");
  ordersHint.className = "hint";
  ordersHint.textContent = "Стадия обработки — не статус оплаты. Оплата выполняется только в разделе «История заказов» через банк.";
  ordersPanel.append(ordersHead, orderFilters, ordersWrap, ordersHint);
  ordersBlock.appendChild(ordersPanel);

  /* Аналитика */
  const analyticsBlock = document.createElement("div");
  const analytics = createAnalyticsBlock(data.analytics);
  analyticsBlock.appendChild(analytics.node);

  node.append(productsBlock, categoriesBlock, ordersBlock, analyticsBlock);

  const blocks = { products: productsBlock, categories: categoriesBlock, orders: ordersBlock, analytics: analyticsBlock };
  let categorySignature = "";
  let categoryRowsSignature = null;

  function syncCategoryOptions(categories) {
    const signature = categories.join("|");
    if (signature === categorySignature) return;
    categorySignature = signature;
    const current = pfCategory.getValue();
    pfCategory.input.replaceChildren();
    categories.forEach(function (name) {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      pfCategory.input.appendChild(opt);
    });
    if (categories.includes(current)) pfCategory.setValue(current);

    const filterValue = catFilter.value;
    catFilter.replaceChildren();
    const all = document.createElement("option");
    all.value = "all";
    all.textContent = "Все категории";
    catFilter.appendChild(all);
    categories.forEach(function (name) {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      catFilter.appendChild(opt);
    });
    catFilter.value = categories.includes(filterValue) ? filterValue : "all";
  }

  function renderCategoryRows(rows) {
    if (rows.length === 0) {
      categoriesList.replaceChildren(createEmptyState({ title: "Категорий нет", hint: "Добавьте первую категорию формой ниже." }));
      return;
    }
    categoriesList.replaceChildren.apply(categoriesList, rows.map(function (item) {
      const row = document.createElement("div");
      row.className = "cat-row";
      const name = document.createElement("span");
      name.className = "cat-name";
      name.textContent = item.name;
      const counts = document.createElement("span");
      counts.className = "cat-counts";
      counts.textContent = "активных " + item.active + " • архив " + item.archived;
      const input = document.createElement("input");
      input.className = "cat-rename";
      input.type = "text";
      input.placeholder = "Новое имя";
      input.setAttribute("aria-label", "Новое имя категории " + item.name);
      row.append(name, counts, input,
        createButton({ label: "Переименовать", variant: "ghost", size: "sm", onClick: function () { actions.onCategoryRename(item.name, input.value); } }),
        createButton({ label: "Удалить", variant: "danger", size: "sm", onClick: function () { actions.onCategoryDelete(item.name); } })
      );
      return row;
    }));
  }

  function update(next) {
    tabButtons.forEach(function (tab) { tab.node.classList.toggle("active", tab.name === next.tab); });
    for (const key in blocks) blocks[key].classList.toggle("hidden", key !== next.tab);

    syncCategoryOptions(next.categories);

    formMode.textContent = next.editingId === 0
      ? "Форма: новый товар, ID будет выдан автоматически (" + (next.nextProductId === null ? "—" : next.nextProductId) + ")"
      : "Форма: редактирование товара ID " + next.editingId;
    formMode.classList.toggle("editing", next.editingId !== 0);

    if (next.catalogBroken) {
      productsCount.textContent = "";
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 7;
      cell.textContent = "os_catalog повреждён. Изменения запрещены, сохранённые данные не перезаписаны.";
      row.appendChild(cell);
      tbody.replaceChildren(row);
    } else if (next.products.length === 0) {
      productsCount.textContent = "Показано: 0 • Активных: " + next.counters.active + " • Архивных: " + next.counters.archived + " • Всего: " + next.counters.total;
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 7;
      cell.textContent = "Под фильтр ничего не подошло";
      row.appendChild(cell);
      tbody.replaceChildren(row);
    } else {
      productsCount.textContent = "Показано: " + next.products.length + " • Активных: " + next.counters.active +
        " • Архивных: " + next.counters.archived + " • Всего: " + next.counters.total;
      tbody.replaceChildren.apply(tbody, next.products.map(function (product) {
        return createAdminProductRow(product, actions);
      }));
    }

    categoriesCount.textContent = "Категорий: " + next.categories.length;
    const rowsSignature = next.categoryRows.map(function (item) {
      return item.name + ":" + item.active + ":" + item.archived;
    }).join("|");
    if (rowsSignature !== categoryRowsSignature) {
      categoryRowsSignature = rowsSignature;
      renderCategoryRows(next.categoryRows);
    }

    ordersCount.textContent = "Показано: " + next.orders.length + " • Всего заказов: " + next.ordersTotal;
    if (next.ordersBroken) {
      ordersList.replaceChildren(createEmptyState({ title: "Заказы недоступны", hint: "os_orders или os_order_admin повреждены. Список заблокирован." }));
    } else if (next.orders.length === 0) {
      ordersList.replaceChildren(createEmptyState({
        title: next.ordersTotal === 0 ? "Заказов пока нет" : "Заказов не найдено",
        hint: next.ordersTotal === 0 ? "Оформите заказ в корзине." : "Измените фильтры оплаты или стадии."
      }));
    } else {
      ordersList.replaceChildren.apply(ordersList, next.orders.map(function (order) {
        return createOrderCard(order, actions);
      }));
    }

    analytics.update(next.analytics);
  }

  update(data);

  return {
    node: node,
    update: update,
    getValues: function () {
      return {
        id: pfId.getValue().trim(),
        name: pfName.getValue().trim(),
        category: pfCategory.getValue(),
        price: pfPrice.getValue(),
        categoryName: cfName.getValue()
      };
    },
    setErrors: function (errors) {
      productNotice.replaceChildren();
      categoryNotice.replaceChildren();
      if (errors.product) productNotice.appendChild(createNotification({ text: errors.product, type: "error", inline: true }));
      if (errors.category) categoryNotice.appendChild(createNotification({ text: errors.category, type: "error", inline: true }));
    },
    fillProduct: function (product) {
      pfId.setValue(String(product.id));
      pfName.setValue(product.name);
      pfCategory.setValue(product.category);
      pfPrice.setValue(String(product.price));
      productNotice.replaceChildren();
      pfName.focus();
      productForm.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    clearProductForm: function () {
      pfId.setValue("");
      pfName.setValue("");
      pfPrice.setValue("");
      productNotice.replaceChildren();
    },
    clearCategoryForm: function () {
      cfName.setValue("");
      categoryNotice.replaceChildren();
    }
  };
}
