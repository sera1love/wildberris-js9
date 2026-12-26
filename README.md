Online Shopping — ТЗ №9 — Component-Based Architecture

Frontend v9.0. Интерфейс собран из переиспользуемых функций-компонентов.
Бизнес-логика, данные и дизайн-система ТЗ №1–8 сохранены.
Вход, права и деньги — учебная имитация. Java Backend не подключается.

ДЕРЕВО ПРОЕКТА
index.html
products.json
README.md
styles/
  main.css            точка входа CSS, только @import
  tokens.css          токены дизайн-системы (ТЗ №8)
  base.css            box model, типографика, фон, скроллбары, фокус
  layout.css          шапка, контейнер, навигация, сетки
  components.css      кнопки, поля, карточки, бейджи, таблицы, сообщения, диалог
  pages.css           особенности каталога, корзины, банка, заказов, админки, аналитики
  responsive.css      медиа-запросы 375 / 768 / 1080 / 1440
  utilities.css       служебные классы и правило скрытия
js/
  main.js             точка входа: запуск, действия, сбор данных для экранов
  ui.js               оболочка и монтирование экранов, сообщения, диалог
  constants.js        ключи, статусы, стадии, 10%, лимит, стартовый Debit
  validators.js       чистые проверки строк, ID, количества, сумм, структур
  storage.js          единственное место с localStorage и JSON; чтение products.json
  store.js            одно состояние, загрузка шести ключей, подтверждённые изменения
  catalog.js          товары, категории, фильтры, сортировка, архив, проверка ссылок
  cart.js             корзина, количество, предварительная сумма
  account.js          регистрация, вход, выход, Google-кнопка
  orders.js           создание заказа со снимком, чтение истории
  bank.js             счета, переводы, проценты, погашение, оплата, факт оплаты
  admin.js            допуск к изменениям и стадии обработки
  analytics.js        продажи, средний чек, рейтинг по оплаченным снимкам
  components/
    format.js         форматирование денег, даты и долей
    Button.js         Button
    StatusBadge.js    StatusBadge
    Notification.js   Notification
    EmptyState.js     EmptyState
    FormField.js      FormField
    Navigation.js     Navigation
    Header.js         Header (включает Navigation)
    Footer.js         Footer
    ConfirmDialog.js  ConfirmDialog
    ProductCard.js    ProductCard
    CartItem.js       CartItem
    CartSummary.js    CartSummary
    OrderCard.js      OrderCard
    BankAccountCard.js BankAccountCard
    TransactionRow.js TransactionRow
    AdminProductRow.js AdminProductRow
    MetricCard.js     MetricCard
  pages/
    CatalogPage.js    каталог, фильтры, панель товара
    CartPage.js       корзина и итоги
    AccountPage.js    регистрация, вход, кабинет
    CheckoutPage.js   оформление заказа
    OrdersPage.js     история заказов профиля
    BankPage.js       счета, операции, история банка
    AdminPage.js      товары, категории, заказы, вкладка аналитики
    AnalyticsPage.js  блок аналитики, используется вкладкой админки

Активного монолитного script.js и старого style.css в рабочем проекте нет.
Резервные версии v7.0 и v8.0 хранятся отдельно.

ЗАПУСК
1. Открыть папку проекта в VS Code.
2. Расширение Live Server → правый клик по index.html → Open with Live Server.
3. Один и тот же адрес и порт, обычно http://127.0.0.1:5500/index.html.
Прямой запуск file:// не используется: ES-модули и fetch требуют HTTP.

ТОЧКИ ВХОДА
index.html содержит постоянные корневые контейнеры: #headerRoot, #noticeRoot,
#screenRoot, #footerRoot, #modalRoot, meta viewport, один CSS-вход styles/main.css
и один JS-вход <script type="module" src="./js/main.js">.
Порядок запуска main.boot: store.loadAll → при отсутствии os_catalog чтение
products.json и создание начального каталога → ui.mountShell (обработчики
навигации подключаются один раз) → show("catalog") → сообщение о состоянии.
Импортирование модулей не создаёт заказов, операций и не пополняет счёт.

НАПРАВЛЕНИЕ ЗАВИСИМОСТЕЙ
main → ui → pages → components
components → components (общие роли и format)
Функциональные модули → store → storage → constants; validators → constants.
Компоненты и страницы не импортируют main, store, storage и модули записи данных.
Обратная связь — только через переданные функции действий.
Единственное исключение: CatalogPage и CartPage импортируют чистые функции
validators.js (readIdInput) для разбора введённого ID; они не читают DOM магазина
и не записывают данные. AdminPage импортирует AnalyticsPage как свою вкладку.
Циклов нет.

КОНТРАКТЫ ОБЩИХ КОМПОНЕНТОВ
Button
  Данные: label, variant (primary/secondary/ghost/danger), size, block, type,
          disabled, ariaLabel, extraClass.
  Действие: onClick без параметров.
  Возврат: новый <button>.
  Где: каталог, корзина, кабинет, checkout, банк, админка, навигация, диалог,
       Notification.

StatusBadge
  Данные: text (готовый текст), tone (info/success/warning/danger/stage/neutral).
  Действие: нет.
  Возврат: <span class="badge badge-tone">.
  Где: карточка товара (категория), позиция корзины (архив), заказ (оплата,
       стадия), строка операции банка, строка таблицы админки.

Notification
  Данные: text, type (info/ok/error), inline, onDismiss.
  Действие: onDismiss.
  Возврат: блок сообщения с role=status/alert.
  Где: глобальная область #noticeRoot, ошибки форм кабинета, checkout, банка
       и админки, ошибка аналитики.

EmptyState
  Данные: title, hint.
  Действие: нет.
  Возврат: блок пустого состояния.
  Где: пустой каталог, пустая корзина, история гостя и без заказов, история
       операций банка, заказы админки, рейтинг аналитики, список категорий.

FormField
  Данные: id, label, type, value, placeholder, inputMode, options (для select).
  Действие: методы getValue / setValue / setError / isValid / focus.
  Возврат: { node, input, ... }.
  Где: регистрация и вход (AccountPage), checkout (CheckoutPage).

Navigation
  Данные: items, active, isAdmin.
  Действие: onNavigate(name).
  Возврат: { node, update }. Обработчики создаются один раз.
  Где: Header.

Header
  Данные: items, active, isAdmin, user, units, total.
  Действие: onNavigate(name).
  Возврат: { node, update }.
  Где: оболочка, один экземпляр.

Footer
  Данные: text, keys.
  Возврат: <footer>. Один экземпляр.

ConfirmDialog
  Данные: title, text, confirmLabel, cancelLabel.
  Действие: onResolve(boolean).
  Возврат: { node, focus }. Закрытие по Escape и клику по подложке.
  Где: окончательное удаление товара и удаление категории в админке.

КОНТРАКТЫ ПРЕДМЕТНЫХ КОМПОНЕНТОВ
ProductCard
  Данные: id, name, category, price, archived, selected.
  Действия: onDetails(id), onAdd(id).
  Где: CatalogPage. Цена текущая, из каталога.

CartItem
  Данные: id, name, price, quantity, sum, archived, missing.
  Действия: onIncrease(id), onDecrease(id), onRemove(id).
  Где: CartPage. Сумма позиции приходит готовой из cart.getCartView.

CartSummary
  Данные: positions, units, total, признак пустоты.
  Действия: onCheckout(), onClear().
  Возврат: { node, update }.
  Где: CartPage.

OrderCard
  Данные: id, createdAt, rawDate, items (снимок), total, paymentMethod, paid,
          опционально stage, nextStage, blocked, buyer.
  Действия: onPay(id), onAdvance(id).
  Где: OrdersPage (цена и сумма из снимка заказа) и AdminPage (со стадией).

BankAccountCard
  Данные: title, primaryLabel, primaryValue, lines, note.
  Возврат: { node, slot, update }.
  Где: BankPage — Debit и Credit с разными параметрами.

TransactionRow
  Данные: id, type, createdAt, amount, interest, orderId, debitAfter, debtAfter.
  Где: BankPage.

AdminProductRow
  Данные: id, name, category, price, archived, editing, usage.
  Действия: onEdit(id), onArchive(id, flag), onDelete(id).
  Где: AdminPage, таблица товаров.

MetricCard
  Данные: label, value (готовая строка), unit.
  Возврат: { node, update }.
  Где: AnalyticsPage — восемь показателей.

КАРТА ПЕРЕНОСА (v8.0 → v9.0)
ui.js: renderHeader / renderCategoryButtons → components/Header.js, Navigation.js
ui.js: setNotice                          → components/Notification.js + ui.notify
ui.js: renderCatalog, карточка товара     → components/ProductCard.js, pages/CatalogPage.js
ui.js: renderDetails                      → pages/CatalogPage.js
ui.js: renderCart, строки корзины         → components/CartItem.js, pages/CartPage.js
ui.js: итоги корзины                      → components/CartSummary.js
ui.js: renderCheckoutSummary              → pages/CheckoutPage.js
ui.js: renderAccount, формы кабинета      → pages/AccountPage.js + components/FormField.js
ui.js: orderCard                          → components/OrderCard.js
ui.js: renderHistory                      → pages/OrdersPage.js
ui.js: renderBank, карточки счетов        → components/BankAccountCard.js, pages/BankPage.js
ui.js: renderBankHistory                  → components/TransactionRow.js
ui.js: renderAdminProducts, строка таблицы→ components/AdminProductRow.js, pages/AdminPage.js
ui.js: renderAdminCategories              → pages/AdminPage.js
ui.js: renderAdminOrders, stageTrack      → components/OrderCard.js, pages/AdminPage.js
ui.js: renderAnalytics, stat-card, rating → components/MetricCard.js, pages/AnalyticsPage.js
ui.js: showSection                        → ui.showScreen + Navigation.update
main.js: confirm() браузера               → components/ConfirmDialog.js + ui.askConfirm
Функциональные модули catalog/cart/account/orders/bank/admin/analytics/store/
storage/validators/constants перенесены без изменения правил.

ОБНОВЛЕНИЕ ЭКРАНА
Компонент сообщает о действии → main вызывает функцию магазина → проверка и
запись через store/storage → новое состояние → page.update(data) заменяет
содержимое целевых списков через replaceChildren и обновляет тексты счётчиков.
Формы не пересоздаются при обновлении: введённый текст и фокус сохраняются.
Обработчики постоянной навигации подключаются один раз в ui.mountShell.
Обработчики строк и карточек назначаются при создании новых узлов.
Каждый вызов компонента возвращает новый DOM-узел; повторная отрисовка не
увеличивает число карточек и не пишет данные.

БЕЗОПАСНОСТЬ ВЫВОДА
Названия, имена, email и сообщения выводятся через textContent.
innerHTML в компонентах и страницах не используется.
CSS-скрытие и disabled не заменяют проверки: requireAdmin, ensureBank,
canOpenCheckout и валидаторы вызываются в функциях изменения.

ХРАНЕНИЕ (шесть ключей, форматы не менялись)
os_profile, os_cart, os_orders, os_bank, os_catalog, os_order_admin.
isLoggedIn и isAdmin временные, сбрасываются перезагрузкой.
Повреждённый JSON не подменяется стартовыми данными; стартовые 10 000 ₽
повторно не выдаются; сохранённый пустой каталог остаётся пустым.
Факт оплаты вычисляется по PAYMENT_DEBIT / PAYMENT_CREDIT в os_bank.transactions.
Стадии NEW → PROCESSING → SHIPPED → COMPLETED; обработка неоплаченного закрыта.
Credit: разовая надбавка 10% через Math.round, входит в долг и проверку лимита.

ДИЗАЙН-СИСТЕМА
styles/ из ТЗ №8 сохранён: одна точка входа, порядок @import, токены в :root.
Компоненты используют общие классы .btn, .card, .badge, .notice, .empty-state,
.field, .admin-table и токены var(). Адаптивность 375 / 768 / 1440 сохранена:
каталог 1 / 2 / 4 колонки, широкие таблицы в .table-wrap с overflow-x.
Обоснованные исключения: .hidden с !important (служебное скрытие),
prefers-reduced-motion с !important (доступность), динамическая ширина
.share-bar i задаётся по вычисленной доле, внешний скрипт Google Identity.

УЧЕБНЫЕ ДАННЫЕ
Имя: Алексей
Email: student@example.com
Адрес: Учебная, 10
Оплата: Debit или Credit
Админ-режим: войти → «Режим администратора» в личном кабинете.

ПОДГОТОВКА ТЕСТОВОЙ КОПИИ
DevTools → Application → Local Storage → адрес проекта → скопировать значения
шести ключей в отдельный текстовый файл. Для чистого состояния удалять только
эти шесть ключей. Программный экспорт/импорт не добавлялся.

ОГРАНИЧЕНИЯ
Вход, права и деньги — имитация. Реальные пароли, токены и платёжные данные
не используются. Google-вход сохранён из прежних версий: требует интернета и
настроенного origin для локального адреса. Балансы, лимиты и окончательные
цены проверит Java Backend.
