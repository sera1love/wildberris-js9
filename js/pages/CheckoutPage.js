import { createFormField } from "../components/FormField.js";
import { createButton } from "../components/Button.js";
import { createNotification } from "../components/Notification.js";
import { createEmptyState } from "../components/EmptyState.js";
import { money } from "../components/format.js";

export function createCheckoutPage(data, actions) {
  const node = document.createElement("div");
  node.className = "screen";

  const columns = document.createElement("div");
  columns.className = "columns";

  const summaryPanel = document.createElement("section");
  summaryPanel.className = "panel";
  const summaryTitle = document.createElement("h2");
  summaryTitle.textContent = "Состав заказа";
  const summary = document.createElement("div");
  summary.id = "checkoutSummary";
  summary.className = "text-block";
  const totals = document.createElement("div");
  totals.className = "totals";
  const totalRow = document.createElement("div");
  totalRow.className = "total-row sum";
  const totalLabel = document.createElement("span");
  totalLabel.textContent = "Предварительный итог";
  const totalValue = document.createElement("b");
  totalValue.id = "checkoutTotal";
  totalRow.append(totalLabel, totalValue);
  totals.appendChild(totalRow);
  const summaryHint = document.createElement("p");
  summaryHint.className = "hint";
  summaryHint.textContent = "Итог пересчитывается по ценам каталога при подтверждении.";
  summaryPanel.append(summaryTitle, summary, totals, summaryHint);

  const formPanel = document.createElement("section");
  formPanel.className = "panel";
  const formTitle = document.createElement("h2");
  formTitle.textContent = "Оформление";
  const form = document.createElement("form");
  form.noValidate = true;
  const recipient = createFormField({ id: "recipient", label: "Имя получателя", placeholder: "Алексей", value: data.recipient });
  const address = createFormField({ id: "address", label: "Адрес доставки", placeholder: "Учебная, 10" });
  const payment = createFormField({
    id: "payMethod", label: "Способ оплаты",
    options: [
      { value: "", label: "— выберите способ —" },
      { value: "Debit", label: "Debit — собственные средства" },
      { value: "Credit", label: "Credit — кредитные средства" }
    ]
  });
  const notice = document.createElement("div");
  form.append(recipient.node, address.node, payment.node, notice,
    createButton({ label: "Подтвердить заказ", variant: "primary", block: true, type: "submit" }),
    createButton({ label: "Назад в корзину", variant: "ghost", block: true, onClick: actions.onBack })
  );
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onConfirm();
  });
  const formHint = document.createElement("p");
  formHint.className = "hint";
  formHint.textContent = "Заказ создаётся со статусом DEMO_CREATED. Оплата — отдельным действием в истории.";
  formPanel.append(formTitle, form, formHint);

  columns.append(summaryPanel, formPanel);
  node.appendChild(columns);

  function update(next) {
    if (next.lines.length === 0) {
      summary.replaceChildren(createEmptyState({ title: "Корзина пуста", hint: "Вернитесь в корзину и добавьте товары." }));
    } else {
      summary.textContent = next.lines.map(function (line) {
        if (line.missing) return "ID " + line.id + " | товар недоступен: удалён из каталога";
        const mark = line.archived ? " [АРХИВ: недоступен для заказа]" : "";
        return "ID " + line.id + " | " + line.name + " | " + money(line.price) + " × " + line.quantity +
          " = " + money(line.sum) + mark;
      }).join("\n");
    }
    totalValue.textContent = money(next.total);
  }

  update(data);

  return {
    node: node,
    update: update,
    getValues: function () {
      return { recipient: recipient.getValue(), address: address.getValue(), payment: payment.getValue() };
    },
    setErrors: function (errors) {
      notice.replaceChildren();
      if (errors.checkout) notice.appendChild(createNotification({ text: errors.checkout, type: "error", inline: true }));
    }
  };
}
