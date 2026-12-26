import { createMetricCard } from "../components/MetricCard.js";
import { createEmptyState } from "../components/EmptyState.js";
import { createNotification } from "../components/Notification.js";
import { money, moneyPrecise, share } from "../components/format.js";

export function createAnalyticsBlock(data) {
  const node = document.createElement("section");
  node.className = "panel";

  const title = document.createElement("h2");
  title.textContent = "Аналитика продаж";
  const errorBox = document.createElement("div");
  const stats = document.createElement("div");
  stats.id = "analyticsStats";
  stats.className = "admin-stats";

  const payTitle = document.createElement("h2");
  payTitle.textContent = "Выручка по способу оплаты";
  const payments = document.createElement("div");
  payments.id = "analyticsPayments";
  payments.className = "admin-payments";

  const ratingTitle = document.createElement("h2");
  ratingTitle.textContent = "Популярные товары (топ-5)";
  const rating = document.createElement("div");
  rating.id = "analyticsRating";

  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = "Только оплаченные заказы за всё время, по снимкам заказов. Проценты Credit, пополнения, переводы и погашения в продажи не входят. Фильтры таблицы заказов на аналитику не влияют.";

  node.append(title, errorBox, stats, payTitle, payments, ratingTitle, rating, hint);

  const metrics = [
    { key: "active", label: "Активные товары", unit: "" },
    { key: "archived", label: "Архивные товары", unit: "" },
    { key: "totalOrders", label: "Всего заказов", unit: "" },
    { key: "paidCount", label: "Оплачено", unit: "" },
    { key: "unpaidCount", label: "Не оплачено", unit: "" },
    { key: "sales", label: "Сумма продаж", unit: "" },
    { key: "average", label: "Средний чек", unit: "" },
    { key: "units", label: "Продано единиц", unit: "шт." }
  ].map(function (definition) {
    const card = createMetricCard({ label: definition.label, value: "—", unit: definition.unit });
    stats.appendChild(card.node);
    return { key: definition.key, card: card };
  });

  function paymentCard(label) {
    const card = document.createElement("div");
    card.className = "pay-card card";
    const head = document.createElement("div");
    head.className = "pay-card-head";
    const name = document.createElement("span");
    name.textContent = label;
    const value = document.createElement("b");
    head.append(name, value);
    const bar = document.createElement("div");
    bar.className = "share-bar";
    const fill = document.createElement("i");
    bar.appendChild(fill);
    const note = document.createElement("div");
    note.className = "pay-card-note";
    card.append(head, bar, note);
    return { node: card, value: value, fill: fill, note: note };
  }

  const debitCard = paymentCard("Debit");
  const creditCard = paymentCard("Credit");
  payments.append(debitCard.node, creditCard.node);

  function update(next) {
    errorBox.replaceChildren();
    if (!next.ok) {
      errorBox.appendChild(createNotification({ text: next.error, type: "error", inline: true }));
      metrics.forEach(function (metric) { metric.card.update({ value: "—" }); });
      [debitCard, creditCard].forEach(function (card) {
        card.value.textContent = "—";
        card.fill.style.width = "0%";
        card.note.textContent = "Расчёт недоступен";
      });
      rating.replaceChildren(createEmptyState({ title: "Данные недоступны", hint: "Аналитика не показывает вымышленные нули." }));
      return;
    }

    const values = {
      active: next.active === null ? "—" : String(next.active),
      archived: next.archived === null ? "—" : String(next.archived),
      totalOrders: String(next.totalOrders),
      paidCount: String(next.paidCount),
      unpaidCount: String(next.unpaidCount),
      sales: money(next.sales),
      average: moneyPrecise(next.average),
      units: String(next.units)
    };
    metrics.forEach(function (metric) { metric.card.update({ value: values[metric.key] }); });

    const debitShare = share(next.salesDebit, next.sales);
    debitCard.value.textContent = money(next.salesDebit);
    debitCard.fill.style.width = debitShare + "%";
    debitCard.note.textContent = debitShare + "% выручки";

    const creditShare = share(next.salesCredit, next.sales);
    creditCard.value.textContent = money(next.salesCredit);
    creditCard.fill.style.width = creditShare + "%";
    creditCard.note.textContent = creditShare + "% выручки";

    if (next.rating.length === 0) {
      rating.replaceChildren(createEmptyState({ title: "Продаж пока нет", hint: "Оплатите заказ — рейтинг заполнится по снимкам." }));
      return;
    }

    rating.replaceChildren.apply(rating, next.rating.map(function (item, index) {
      const row = document.createElement("div");
      row.className = "rating-row";
      const name = document.createElement("span");
      name.className = "rating-name";
      name.textContent = (index + 1) + ". ID " + item.id + " — " + item.name;
      const bar = document.createElement("div");
      bar.className = "share-bar";
      const fill = document.createElement("i");
      fill.style.width = share(item.qty, next.units) + "%";
      bar.appendChild(fill);
      const value = document.createElement("b");
      value.textContent = item.qty + " шт. • " + money(item.revenue);
      row.append(name, bar, value);
      return row;
    }));
  }

  update(data);
  return { node: node, update: update };
}
