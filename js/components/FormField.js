export function createFormField(options) {
  const node = document.createElement("div");
  node.className = "field";

  const label = document.createElement("label");
  label.className = "field-label";
  label.htmlFor = options.id;
  label.textContent = options.label;

  let input;
  if (options.options) {
    input = document.createElement("select");
    options.options.forEach(function (item) {
      const opt = document.createElement("option");
      opt.value = item.value;
      opt.textContent = item.label;
      input.appendChild(opt);
    });
    input.value = options.value || "";
  } else {
    input = document.createElement("input");
    input.type = options.type || "text";
    input.value = options.value || "";
    input.placeholder = options.placeholder || "";
    if (options.inputMode) input.inputMode = options.inputMode;
    if (options.autocomplete) input.autocomplete = options.autocomplete;
  }
  input.id = options.id;
  input.className = "field-input" + (options.extraClass ? " " + options.extraClass : "");

  const error = document.createElement("p");
  error.className = "form-error";
  error.setAttribute("aria-live", "polite");
  error.textContent = options.error || "";

  node.append(label, input, error);

  return {
    node: node,
    input: input,
    getValue: function () { return input.value; },
    setValue: function (value) { input.value = value; },
    setError: function (text) { error.textContent = text || ""; },
    isValid: function () { return input.checkValidity(); },
    focus: function () { input.focus(); }
  };
}
