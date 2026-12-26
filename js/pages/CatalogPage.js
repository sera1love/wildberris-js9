import { createButton } from "../components/Button.js";
import { createProductCard } from "../components/ProductCard.js";
import { createEmptyState } from "../components/EmptyState.js";
import { money } from "../components/format.js";

export function createCatalogPage(data, actions) {
  const node = document.createElement("div");
  node.className = "screen";

  const filters = document.createElement("div");
  filters.className = "filters";

  const categoryRow = document.createElement("div");
  categoryRow.className = "filter-row";
  const categoryTitle = document.createElement("span");
  categoryTitle.className = "filter-title";
  categoryTitle.textContent = "Категория";
  const categoryBox = document.createElement("div");
  categoryBox.className = "buttons";
  categoryBox.id = "categoryButtons";
  categoryRow.append(categoryTitle, categoryBox);

  const searchRow = document.createElement("div");
  searchRow.className = "filter-row";
  const searchTitle = document.createElement("span");
  searchTitle.className = "filter-title";
  searchTitle.textContent = "Поиск и цена";
  const fields = document.createElement("div");
  fields.className = "fields";

  const search = document.createElement("input");
  search.id = "search";
  search.className = "search";
  search.type = "text";
  search.placeholder = "Название товара";
  search.setAttribute("aria-label", "Поиск по названию");
  search.value = data.query;

  const min = document.createElement("input");
  min.id = "minPrice";
  min.className = "num";
  min.type = "text";
  min.inputMode = "numeric";
  min.placeholder = "Цена от";
  min.setAttribute("aria-label", "Цена от");
  min.value = data.priceFrom === null ? "" : String(data.priceFrom);

  const max = document.createElement("input");
  max.id = "maxPrice";
  max.className = "num";
  max.type = "text";
  max.inputMode = "numeric";
  max.placeholder = "Цена до";
  max.setAttribute("aria-label", "Цена до");
  max.value = data.priceTo === null ? "" : String(data.priceTo);

  fields.append(search, min, max,
    createButton({ label: "Применить", variant: "primary", onClick: actions.onApplyFilters }),
    createButton({ label: "Сбросить фильтры", variant: "ghost", onClick: actions.onResetFilters })
  );
  searchRow.append(searchTitle, fields);

  const sortRow = document.createElement("div");
  sortRow.className = "filter-row";
  const sortTitle = document.createElement("span");
  sortTitle.className = "filter-title";
  sortTitle.textContent = "Сортировка";
  const sortBox = document.createElement("div");
  sortBox.className = "buttons";
  const asc = createButton({ label: "По возрастанию", extraClass: "sort", onClick: function () { actions.onSort("asc"); } });
  const desc = createButton({ label: "По убыванию", extraClass: "sort", onClick: function () { actions.onSort("desc"); } });
  sortBox.append(asc, desc);
  sortRow.append(sortTitle, sortBox);

  filters.append(categoryRow, searchRow, sortRow);
  node.appendChild(filters);

  const columns = document.createElement("div");
  columns.className = "columns";

  const listSide = document.createElement("section");
  const head = document.createElement("div");
  head.className = "list-head";
  const title = document.createElement("h2");
  title.textContent = "Главный каталог";
  const counter = document.createElement("p");
  counter.id = "counter";
  head.append(title, counter);
  const grid = document.createElement("div");
  grid.id = "catalog";
  listSide.append(head, grid);

  const aside = document.createElement("aside");
  aside.className = "side";
  const detailPanel = document.createElement("section");
  detailPanel.className = "panel";
  const detailTitle = document.createElement("h2");
  detailTitle.textContent = "Информация о товаре";
  const detailFields = document.createElement("div");
  detailFields.className = "fields";
  const idInput = document.createElement("input");
  idInput.id = "detailId";
  idInput.className = "num";
  idInput.type = "text";
  idInput.inputMode = "numeric";
  idInput.placeholder = "ID товара";
  idInput.setAttribute("aria-label", "ID товара");
  detailFields.append(idInput, createButton({
    label: "Подробнее", variant: "ghost",
    onClick: function () { actions.onDetailsInput(idInput.value); }
  }));
  const details = document.createElement("div");
  details.id = "details";
  details.className = "text-block";
  const addButton = createButton({ label: "Добавить в корзину", variant: "primary", block: true, onClick: actions.onAddSelected });
  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = "Нажмите «Подробнее» на карточке или введите ID вручную.";
  detailPanel.append(detailTitle, detailFields, details, addButton, hint);
  aside.appendChild(detailPanel);

  columns.append(listSide, aside);
  node.appendChild(columns);

  let chipSignature = "";
  let chips = [];
  const allChip = createButton({ label: "Все товары", extraClass: "category", onClick: function () { actions.onPickCategory("Все товары"); } });

  function syncChips(categories) {
    const signature = categories.join("|");
    if (signature !== chipSignature) {
      chipSignature = signature;
      categoryBox.replaceChildren(allChip);
      chips = categories.map(function (name) {
        const chip = createButton({ label: name, extraClass: "category", onClick: function () { actions.onPickCategory(name); } });
        categoryBox.appendChild(chip);
        return { name: name, node: chip };
      });
    }
  }

  function update(next) {
    syncChips(next.categories);
    allChip.classList.toggle("active", next.selectedCategory === "Все товары");
    chips.forEach(function (chip) { chip.node.classList.toggle("active", chip.name === next.selectedCategory); });
    asc.classList.toggle("active", next.sortDirection === "asc");
    desc.classList.toggle("active", next.sortDirection === "desc");

    counter.textContent = "Всего товаров: " + next.products.length;
    if (next.products.length === 0) {
      grid.replaceChildren(createEmptyState({
        title: "Товары не найдены",
        hint: "Измените запрос, диапазон цен или сбросьте фильтры."
      }));
    } else {
      grid.replaceChildren.apply(grid, next.products.map(function (product) {
        return createProductCard(product, actions);
      }));
    }

    if (next.selectedProduct === null) {
      details.textContent = "Товар не выбран";
      addButton.disabled = true;
    } else {
      details.textContent = next.selectedProduct.name + "\nID " + next.selectedProduct.id + " | " +
        next.selectedProduct.category + " | " + money(next.selectedProduct.price);
      addButton.disabled = next.selectedProduct.isArchived === true;
    }
  }

  update(data);

  return {
    node: node,
    update: update,
    getValues: function () { return { query: search.value, min: min.value, max: max.value }; },
    clearFilters: function () { search.value = ""; min.value = ""; max.value = ""; idInput.value = ""; }
  };
}
