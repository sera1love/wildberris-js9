import { createButton } from "./Button.js";
import { createStatusBadge } from "./StatusBadge.js";
import { money, dateTime } from "./format.js";

const STAGES = ["NEW", "PROCESSING", "SHIPPED", "COMPLETED"];
const STAGE_LABELS = { NEW: "Новый", PROCESSING: "В обработке", SHIPPED: "Отправлен", COMPLETED: "Завершён" };

function stageTrack(stage) {
  const track = document.createElement("div");
  track.className = "stage-track";
  const index = STAGES.indexOf(stage);
  STAGES.forEach(function (name, i) {
    const step = document.createElement("span");
    let cls = "stage-step";
    if (i < index) cls += " done";
    if (i === index) cls += " current";
    step.className = cls;
    step.textContent = STAGE_LABELS[name];
    track.appendChild(step);
  });
  return track;
}

export function createOrderCard(order, actions) {
  const node = document.createElement("article");
  node.className = "order card";
  node.dataset.orderId = String(order.id);

  const head = document.createElement("div");
  head.className = "order-head";
  const number = document.createElement("span");
  number.className = "order-number";
  number.textContent = "Заказ №" + order.id;
  const date = document.createElement("span");
  date.className = "order-date";
  date.textContent = order.rawDate ? order.createdAt : dateTime(order.createdAt);
  head.append(number, date);
  node.appendChild(head);

  const items = document.createElement("div");
  items.className = "order-items";
  order.items.forEach(function (item) {
    const line = document.createElement("div");
    line.className = "order-line";
    const name = document.createElement("span");
    name.className = "order-line-name";
    name.textContent = item.name + " × " + item.quantity;
    const sum = document.createElement("span");
    sum.className = "order-line-sum";
    sum.textContent = money(item.price * item.quantity);
    line.append(name, sum);
    items.appendChild(line);
  });
  if (order.buyer) {
    const buyer = document.createElement("div");
    buyer.className = "order-buyer";
    buyer.textContent = "Покупатель: " + order.buyer;
    items.appendChild(buyer);
  }
  node.appendChild(items);

  const foot = document.createElement("div");
  foot.className = "order-foot";
  const total = document.createElement("span");
  total.className = "order-total";
  total.textContent = money(order.total);
  const tags = document.createElement("div");
  tags.className = "order-tags";
  tags.append(
    createStatusBadge({ text: order.paymentMethod, tone: "info" }),
    createStatusBadge({ text: order.paid ? "DEMO_PAID" : "DEMO_CREATED", tone: order.paid ? "success" : "warning" })
  );
  if (order.stage) tags.appendChild(createStatusBadge({ text: order.stage, tone: "stage" }));
  foot.append(total, tags);
  node.appendChild(foot);

  if (order.stage) node.appendChild(stageTrack(order.stage));

  if (!order.paid && actions && actions.onPay) {
    node.appendChild(createButton({
      label: "Оплатить (" + order.paymentMethod + ")", variant: "primary", size: "sm",
      extraClass: "pay-btn",
      onClick: function () { actions.onPay(order.id); }
    }));
  }

  if (order.stage && actions && actions.onAdvance) {
    if (order.nextStage) {
      node.appendChild(createButton({
        label: "→ " + order.nextStage,
        variant: order.blocked ? "ghost" : "primary",
        size: "sm", extraClass: "pay-btn",
        onClick: function () { actions.onAdvance(order.id); }
      }));
      if (order.blocked) {
        const note = document.createElement("p");
        note.className = "stage-note";
        note.textContent = "Перевод в обработку закрыт: заказ не оплачен. Оплата — в разделе «История заказов».";
        node.appendChild(note);
      }
    } else {
      const note = document.createElement("p");
      note.className = "stage-note done";
      note.textContent = "Обработка завершена. Обратные переходы запрещены.";
      node.appendChild(note);
    }
  }

  return node;
}
