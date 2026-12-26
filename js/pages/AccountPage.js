import { createFormField } from "../components/FormField.js";
import { createButton } from "../components/Button.js";
import { createNotification } from "../components/Notification.js";

export function createAccountPage(data, actions) {
  const node = document.createElement("div");
  node.className = "screen";

  const guest = document.createElement("div");
  guest.className = "guest";

  const regPanel = document.createElement("section");
  regPanel.className = "panel";
  const regTitle = document.createElement("h2");
  regTitle.textContent = "Регистрация";
  const regForm = document.createElement("form");
  regForm.noValidate = true;
  const regName = createFormField({ id: "regName", label: "Имя", placeholder: "Алексей", autocomplete: "name" });
  const regEmail = createFormField({ id: "regEmail", label: "Электронная почта", type: "email", placeholder: "student@example.com", autocomplete: "email" });
  const regNotice = document.createElement("div");
  regForm.append(regName.node, regEmail.node, regNotice,
    createButton({ label: "Создать учебный профиль", variant: "primary", block: true, type: "submit" }));
  regForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onRegister();
  });
  const regHint = document.createElement("p");
  regHint.className = "hint";
  regHint.textContent = "Один локальный профиль на браузер. Только вымышленные данные.";
  regPanel.append(regTitle, regForm, regHint);

  const loginPanel = document.createElement("section");
  loginPanel.className = "panel";
  const loginTitle = document.createElement("h2");
  loginTitle.textContent = "Вход";
  const loginForm = document.createElement("form");
  loginForm.noValidate = true;
  const loginEmail = createFormField({ id: "loginEmail", label: "Электронная почта", type: "email", placeholder: "student@example.com", autocomplete: "email" });
  const loginNotice = document.createElement("div");
  loginForm.append(loginEmail.node, loginNotice,
    createButton({ label: "Войти", variant: "primary", block: true, type: "submit" }));
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onLogin();
  });
  const googleBlock = document.createElement("div");
  googleBlock.className = "google-block";
  const googleLabel = document.createElement("p");
  googleLabel.className = "field-label";
  googleLabel.textContent = "Быстрый вход и регистрация";
  const googleSlot = document.createElement("div");
  googleSlot.id = "googleBtn";
  googleBlock.append(googleLabel, googleSlot);
  const loginHint = document.createElement("p");
  loginHint.className = "hint";
  loginHint.textContent = "Проверка email или Google-аккаунта сохраняет профиль только в вашем браузере.";
  loginPanel.append(loginTitle, loginForm, googleBlock, loginHint);

  guest.append(regPanel, loginPanel);
  node.appendChild(guest);

  const account = document.createElement("section");
  account.className = "panel";
  const accountHead = document.createElement("div");
  accountHead.className = "panel-head";
  const accountTitle = document.createElement("h2");
  accountTitle.textContent = "Личный кабинет";
  accountHead.append(accountTitle, createButton({ label: "Выйти", variant: "ghost", size: "sm", onClick: actions.onLogout }));
  const name = document.createElement("p");
  name.className = "account-name";
  const email = document.createElement("p");
  email.className = "account-email";
  const orders = document.createElement("p");
  orders.className = "account-orders";
  const adminToggle = createButton({ label: "Режим администратора", variant: "primary", block: true, onClick: actions.onToggleAdmin });
  account.append(accountHead, name, email, orders,
    createButton({ label: "Открыть банк", variant: "primary", block: true, onClick: function () { actions.onNavigate("bank"); } }),
    createButton({ label: "Открыть историю заказов", variant: "ghost", block: true, onClick: function () { actions.onNavigate("orders"); } }),
    adminToggle);
  node.appendChild(account);

  function update(next) {
    guest.classList.toggle("hidden", next.signedIn);
    account.classList.toggle("hidden", !next.signedIn);
    if (next.signedIn) {
      name.textContent = next.profile.name;
      email.textContent = next.profile.email;
      orders.textContent = next.ordersCount === 0 ? "У вас пока нет заказов" : "Оформлено заказов: " + next.ordersCount;
      adminToggle.textContent = next.isAdmin ? "Выключить админ-режим" : "Режим администратора";
    }
  }

  update(data);

  return {
    node: node,
    update: update,
    googleSlot: googleSlot,
    getValues: function () {
      return {
        regName: regName.getValue(),
        regEmail: regEmail.getValue(),
        regEmailValid: regEmail.isValid(),
        loginEmail: loginEmail.getValue(),
        loginEmailValid: loginEmail.isValid()
      };
    },
    setErrors: function (errors) {
      regNotice.replaceChildren();
      loginNotice.replaceChildren();
      if (errors.reg) regNotice.appendChild(createNotification({ text: errors.reg, type: "error", inline: true }));
      if (errors.login) loginNotice.appendChild(createNotification({ text: errors.login, type: "error", inline: true }));
    },
    clearForms: function () {
      regName.setValue("");
      regEmail.setValue("");
      loginEmail.setValue("");
    }
  };
}
