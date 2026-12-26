import { createBankAccountCard } from "../components/BankAccountCard.js";
import { createTransactionRow } from "../components/TransactionRow.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createButton } from "../components/Button.js";
import { createNotification } from "../components/Notification.js";

function operationForm(id, label, placeholder, buttonLabel, onSubmit) {
  const form = document.createElement("form");
  form.className = "bank-form";
  form.noValidate = true;
  const caption = document.createElement("label");
  caption.className = "field-label";
  caption.htmlFor = id;
  caption.textContent = label;
  const fields = document.createElement("div");
  fields.className = "fields";
  const input = document.createElement("input");
  input.id = id;
  input.type = "text";
  input.inputMode = "numeric";
  input.placeholder = placeholder;
  fields.append(input, createButton({ label: buttonLabel, variant: "primary", type: "submit" }));
  const notice = document.createElement("div");
  form.append(caption, fields, notice);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    onSubmit();
  });
  return {
    node: form,
    getValue: function () { return input.value; },
    clear: function () { input.value = ""; },
    setError: function (text) {
      notice.replaceChildren();
      if (text) notice.appendChild(createNotification({ text: text, type: "error", inline: true }));
    }
  };
}

export function createBankPage(data, actions) {
  const node = document.createElement("div");
  node.className = "screen";

  const guest = document.createElement("section");
  guest.className = "panel";
  const guestTitle = document.createElement("h2");
  guestTitle.textContent = "Банк";
  const guestMessage = document.createElement("p");
  guestMessage.className = "hint";
  guest.append(guestTitle, guestMessage,
    createButton({ label: "Перейти в личный кабинет", variant: "primary", block: true, onClick: function () { actions.onNavigate("account"); } }));
  node.appendChild(guest);

  const box = document.createElement("div");

  const cards = document.createElement("div");
  cards.className = "bank-cards";
  const debit = createBankAccountCard({
    title: "Debit Account", primaryLabel: "Собственные средства",
    primaryValue: 0, lines: [],
    note: "Пополнение — учебное внесение денег извне."
  });
  const credit = createBankAccountCard({
    title: "Credit Account", primaryLabel: "Доступный кредит",
    primaryValue: 0, lines: [],
    note: "Каждое использование кредита: разовая надбавка 10% от суммы, округлённая до рубля. Проценты сразу входят в долг."
  });

  const topUp = operationForm("topUpAmount", "Сумма пополнения, ₽", "Например, 5000", "Пополнить", actions.onTopUp);
  const c2d = operationForm("c2dAmount", "Перевод Credit → Debit, ₽", "Например, 2000", "Перевести на Debit", actions.onCreditToDebit);
  const d2c = operationForm("d2cAmount", "Погашение Debit → Credit, ₽", "Например, 1000", "Погасить долг", actions.onDebitToCredit);

  debit.slot.appendChild(topUp.node);
  credit.slot.append(c2d.node, d2c.node);
  cards.append(debit.node, credit.node);
  box.appendChild(cards);

  const historyPanel = document.createElement("section");
  historyPanel.className = "panel";
  const historyTitle = document.createElement("h2");
  historyTitle.textContent = "История операций";
  const historyWrap = document.createElement("div");
  historyWrap.className = "table-wrap";
  const history = document.createElement("div");
  history.id = "bankHistory";
  history.className = "history-list";
  historyWrap.appendChild(history);
  historyPanel.append(historyTitle, historyWrap);
  box.appendChild(historyPanel);
  node.appendChild(box);

  function update(next) {
    const usable = next.signedIn && next.usable;
    guest.classList.toggle("hidden", usable);
    box.classList.toggle("hidden", !usable);
    if (!usable) {
      guestMessage.textContent = next.message;
      return;
    }
    debit.update({ primaryValue: next.debitBalance, lines: [] });
    credit.update({
      primaryValue: next.available,
      lines: [
        { label: "Кредитный лимит", value: next.creditLimit },
        { label: "Задолженность", value: next.creditDebt, tone: next.creditDebt > 0 ? "warning" : "success" }
      ]
    });
    if (next.transactions.length === 0) {
      history.replaceChildren(createEmptyState({ title: "Операций пока нет", hint: "Пополните счёт или оплатите заказ — запись появится здесь." }));
    } else {
      history.replaceChildren.apply(history, next.transactions.map(createTransactionRow));
    }
  }

  update(data);

  return {
    node: node,
    update: update,
    getValues: function () { return { topUp: topUp.getValue(), c2d: c2d.getValue(), d2c: d2c.getValue() }; },
    setErrors: function (errors) {
      topUp.setError(errors.topUp || "");
      c2d.setError(errors.c2d || "");
      d2c.setError(errors.d2c || "");
    },
    clearValues: function (keys) {
      if (keys.indexOf("topUp") >= 0) topUp.clear();
      if (keys.indexOf("c2d") >= 0) c2d.clear();
      if (keys.indexOf("d2c") >= 0) d2c.clear();
    }
  };
}
