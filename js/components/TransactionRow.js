import { createStatusBadge } from "./StatusBadge.js";
import { money, dateTime } from "./format.js";

export function createTransactionRow(tx) {
  const node = document.createElement("article");
  node.className = "order card";

  const head = document.createElement("div");
  head.className = "order-head";
  const number = document.createElement("span");
  number.className = "order-number";
  number.textContent = "№" + tx.id + " • " + tx.type;
  const date = document.createElement("span");
  date.className = "order-date";
  date.textContent = dateTime(tx.createdAt);
  head.append(number, date);
  node.appendChild(head);

  const info = document.createElement("div");
  info.className = "order-items";
  const line = document.createElement("div");
  line.className = "order-line";
  const amount = document.createElement("span");
  amount.className = "order-line-name";
  amount.textContent = "Сумма: " + money(tx.amount);
  const interest = document.createElement("span");
  interest.className = "order-line-sum";
  interest.textContent = "Проценты: " + money(tx.interest);
  line.append(amount, interest);
  info.appendChild(line);
  if (tx.orderId !== null) {
    const order = document.createElement("div");
    order.className = "order-buyer";
    order.textContent = "Заказ №" + tx.orderId;
    info.appendChild(order);
  }
  node.appendChild(info);

  const foot = document.createElement("div");
  foot.className = "order-foot";
  const tags = document.createElement("div");
  tags.className = "order-tags";
  tags.append(
    createStatusBadge({ text: "Debit после: " + money(tx.debitAfter), tone: "info" }),
    createStatusBadge({ text: "Долг после: " + money(tx.debtAfter), tone: tx.debtAfter > 0 ? "warning" : "success" })
  );
  foot.appendChild(tags);
  node.appendChild(foot);

  return node;
}
