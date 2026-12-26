export function createMetricCard(metric) {
  const node = document.createElement("div");
  node.className = "stat-card card";

  const label = document.createElement("div");
  label.className = "stat-label";
  label.textContent = metric.label;

  const value = document.createElement("div");
  value.className = "stat-value";
  const number = document.createElement("span");
  value.appendChild(number);
  if (metric.unit) {
    const unit = document.createElement("span");
    unit.className = "stat-unit";
    unit.textContent = metric.unit;
    value.appendChild(unit);
  }

  node.append(label, value);

  function update(next) { number.textContent = next.value; }
  update(metric);
  return { node: node, update: update };
}
