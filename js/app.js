(function () {
  const app = document.getElementById("app");

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function money(value) {
    return SavoraStats.formatMoney(Number(value || 0));
  }

  function header(title, subtitle = "") {
    return `
      <header class="header">
        <div>
          <h1 class="page-heading">${title}</h1>
          ${subtitle ? `<p class="muted">${subtitle}</p>` : ""}
        </div>
        <div style="font-size:27px;color:var(--primary)">✦</div>
      </header>
    `;
  }

  function navigation() {
    return `
      <nav class="bottom-nav">
        ${SavoraNavigation.getPages().map(page => `
          <button class="nav-item ${
            SavoraNavigation.getPage() === page.id ? "active" : ""
          }" data-page="${page.id}">
            <span class="nav-icon">${page.icon}</span>
            <span>${page.label}</span>
          </button>
        `).join("")}
      </nav>
    `;
  }

  function homePage() {
    const stats = SavoraStats.getStats();
    const dreams = SavoraStore.getData().dreams;

    const firstDream = dreams[0];

    return `
      <main class="page">
        ${header("Привет! 👋", "Каждая разумная покупка приближает тебя к мечте.")}

        <section class="stats-hero">
          <div class="stats-caption">Твои достижения</div>
          <div class="score-circle">
            <span class="score-number">${stats.score}</span>
            <span class="score-label">очков SAVORA</span>
          </div>
          <p style="font-size:13px;opacity:.9">
            Ты уже сохранил ${money(stats.saved)}
          </p>
        </section>

        <section class="metrics-card" style="margin-top:18px">
          <div class="metric">
            <span class="metric-label">🟢 Сэкономлено</span>
            <span class="metric-value green">${money(stats.saved)}</span>
          </div>
          <div class="metric">
            <span class="metric-label">🔴 Потрачено</span>
            <span class="metric-value red">${money(stats.spent)}</span>
          </div>
          <div class="metric">
            <span class="metric-label">Всего решений</span>
            <span class="metric-value">${stats.total}</span>
          </div>
          <div class="metric">
            <span class="metric-label">Успешность</span>
            <span class="metric-value">${stats.successRate}%</span>
          </div>
        </section>

        <section style="margin-top:25px">
          <div class="header">
            <h2 style="font-size:19px">Твоя мечта</h2>
            <button class="btn btn-secondary" data-page="dreams">Все мечты</button>
          </div>

          ${firstDream ? `
            <div class="card dream-card">
              <div class="dream-image">${escapeHTML(firstDream.category === "Путешествия" ? "✈️" : firstDream.category === "Автомобиль" ? "🚗" : firstDream.category === "Дом" ? "🏡" : firstDream.category === "Техника" ? "💻" : firstDream.category === "Отдых" ? "🏖️" : "💜")}</div>
              <div style="flex:1;min-width:0">
                <strong>${escapeHTML(firstDream.name)}</strong>
                <p class="muted" style="font-size:12px;margin-top:5px">
                  ${money(firstDream.saved)} из ${money(firstDream.price)}
                </p>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${Math.min(100, firstDream.saved / firstDream.price * 100)}%"></div>
                </div>
              </div>
            </div>
          ` : `
            <div class="card" style="text-align:center">
              <div style="font-size:38px;margin-bottom:10px">🌟</div>
              <strong>У тебя пока нет мечты</strong>
              <p class="muted" style="margin:8px 0 16px;font-size:13px">
                Выбери цель, ради которой хочется экономить.
              </p>
              <button class="btn btn-primary" data-page="dreams">Создать мечту</button>
            </div>
          `}
        </section>

        <section style="margin-top:25px">
          <h2 style="font-size:19px;margin-bottom:14px">Быстрые действия</h2>
          <div class="action-row">
            <button class="round-action" data-page="purchases">
              <span class="round-action-icon">＋</span>
              Добавить покупку
            </button>
            <button class="round-action" data-page="dreams">
              <span class="round-action-icon">♡</span>
              Моя мечта
            </button>
            <button class="round-action" data-page="statistics">
              <span class="round-action-icon">◉</span>
              Статистика
            </button>
          </div>
        </section>
      </main>
    `;
  }

  function purchasesPage() {
    const data = SavoraStore.getData();

    return `
      <main class="page">
        ${header("Покупки 🛍", "Контролируй свои решения.")}

        <div class="card">
          <h3 style="margin-bottom:15px">Добавить покупку</h3>
          <form id="purchase-form">
            <div class="field">
              <label for="purchase-name">Название товара</label>
              <input id="purchase-name" name="name" placeholder="Например, наушники" required maxlength="100">
            </div>
            <div class="field">
              <label for="purchase-price">Стоимость, ₽</label>
              <input id="purchase-price" name="price" type="number" min="1" step="1" placeholder="5000" required>
            </div>
            <button class="btn btn-primary" type="submit" style="width:100%">Добавить покупку</button>
          </form>
        </div>

        <div class="card" style="margin-top:18px">
          <h3 style="margin-bottom:12px">Отказ от покупки</h3>
          <form id="saving-form">
            <div class="field">
              <label for="saving-name">От чего отказался?</label>
              <input id="saving-name" name="name" placeholder="Например, лишняя вещь" required maxlength="100">
            </div>
            <div class="field">
              <label for="saving-price">Цена товара, ₽</label>
              <input id="saving-price" name="price" type="number" min="1" step="1" placeholder="2000" required>
            </div>
            <button class="btn btn-secondary" type="submit" style="width:100%">Я отказался от покупки</button>
            <p class="muted" style="font-size:11px;margin-top:10px">
              Сумма будет записана как самостоятельно подтверждённая экономия.
            </p>
          </form>
        </div>

        <h2 style="font-size:19px;margin:25px 0 14px">История покупок</h2>

        ${data.purchases.length ? data.purchases.map(item => `
          <div class="card purchase-item">
            <div style="min-width:0">
              <strong>${escapeHTML(item.name)}</strong>
              <p class="muted" style="font-size:11px;margin-top:5px">
                ${new Date(item.createdAt).toLocaleDateString("ru-RU")}
              </p>
            </div>
            <div style="text-align:right">
              <div class="purchase-price">${money(item.price)}</div>
              <button data-delete-purchase="${item.id}" style="background:none;color:var(--danger);font-size:12px;margin-top:6px">Удалить</button>
            </div>
          </div>
        `).join("") : `
          <div class="card muted" style="text-align:center">
            Здесь пока пусто. Добавь первую покупку.
          </div>
        `}
      </main>
    `;
  }

  function dreamsPage() {
    const dreams = SavoraStore.getData().dreams;

    return `
      <main class="page">
        ${header("Мои мечты ♡", "Накопления должны иметь смысл.")}

        <div class="card">
          <h3 style="margin-bottom:15px">Создать мечту</h3>
          <form id="dream-form">
            <div class="field">
              <label for="dream-category">Категория</label>
              <select id="dream-category" name="category">
                <option value="Отдых">🏖️ Отдых</option>
                <option value="Путешествия">✈️ Путешествия</option>
                <option value="Автомобиль">🚗 Автомобиль</option>
                <option value="Техника">💻 Компьютер и техника</option>
                <option value="Дом">🏡 Дом</option>
                <option value="Аксессуары">👜 Аксессуары</option>
                <option value="Другое">💜 Другое</option>
              </select>
            </div>
            <div class="field">
              <label for="dream-name">Название мечты</label>
              <input id="dream-name" name="name" placeholder="Например, поездка в Италию" required maxlength="100">
            </div>
            <div class="field">
              <label for="dream-price">Сколько стоит, ₽</label>
              <input id="dream-price" name="price" type="number" min="1" step="1" placeholder="150000" required>
            </div>
            <div class="field">
              <label for="dream-deadline">Когда хочешь купить?</label>
              <input id="dream-deadline" name="deadline" type="date" required>
            </div>
            <button class="btn btn-primary" type="submit" style="width:100%">Создать мечту</button>
          </form>
        </div>

        <h2 style="font-size:19px;margin:25px 0 14px">Мои цели</h2>

        ${dreams.length ? dreams.map(dream => {
          const percent = Math.min(100, dream.saved / dream.price * 100);
          const daily = SavoraDreams.calculateDaily(dream);

          return `
            <div class="card" style="margin-bottom:14px">
              <div class="dream-card">
                <div class="dream-image">${escapeHTML(dream.category === "Путешествия" ? "✈️" : dream.category === "Автомобиль" ? "🚗" : dream.category === "Дом" ? "🏡" : dream.category === "Техника" ? "💻" : dream.category === "Отдых" ? "🏖️" : "💜")}</div>
                <div style="flex:1;min-width:0">
                  <strong>${escapeHTML(dream.name)}</strong>
                  <p class="muted" style="font-size:12px;margin-top:5px">${escapeHTML(dream.category)}</p>
                </div>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:12px">
                <span>Накоплено: ${money(dream.saved)}</span>
                <strong>${Math.round(percent)}%</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${percent}%"></div>
              </div>
              <p style="font-size:13px;margin-bottom:12px">
                Цель: ${money(dream.price)}
              </p>
              <div class="card" style="background:var(--primary-soft);box-shadow:none;padding:13px;margin-bottom:12px">
                <strong style="color:var(--primary)"> ${money(daily)} в день</strong>
                <p style="font-size:11px;color:var(--text-secondary);margin-top:4px">Столько нужно откладывать ежедневно</p>
              </div>
              <form class="dream-money-form" data-dream-id="${dream.id}">
                <div class="field">
                  <label>Добавить накопления, ₽</label>
                  <input name="amount" type="number" min="1" step="1" placeholder="1000" required>
                </div>
                <button class="btn btn-primary" type="submit" style="width:100%">Я отложил деньги</button>
              </form>
              <button data-delete-dream="${dream.id}" style="background:none;color:var(--danger);font-size:12px;margin-top:14px">Удалить мечту</button>
            </div>
          `;
        }).join("") : `
          <div class="card muted" style="text-align:center">
            Создай первую мечту — SAVORA рассчитает твой путь к ней.
          </div>
        `}
      </main>
    `;
  }

  function statisticsPage() {
    const stats = SavoraStats.getStats();
    const progress = Math.min(100, stats.monthlySavings / stats.monthlyGoal * 100);

    return `
      <main class="page">
        ${header("Статистика", "Твой путь к разумным покупкам.")}

        <section class="stats-hero">
          <div class="stats-caption">Твои очки SAVORA</div>
          <div class="score-circle">
            <span class="score-number">${stats.score}</span>
            <span class="score-label">очков</span>
          </div>
          <p style="font-size:12px;opacity:.9">Каждое осознанное решение имеет значение</p>
        </section>

        <section class="metrics-card" style="margin-top:18px">
          <div class="metric">
            <span class="metric-label">🟢 Успешная экономия</span>
            <span class="metric-value green">${stats.successful}</span>
          </div>
          <div class="metric">
            <span class="metric-label">🔴 Покупки</span>
            <span class="metric-value red">${stats.unsuccessful}</span>
          </div>
          <div class="metric">
            <span class="metric-label">🟣 Всего решений</span>
            <span class="metric-value">${stats.total}</span>
          </div>
          <div class="metric">
            <span class="metric-label">🟣 Успешность</span>
            <span class="metric-value">${stats.successRate}%</span>
          </div>
        </section>

        <section class="card" style="margin-top:18px">
          <h3>Сколько ты сэкономил</h3>
          <div class="metric-value green" style="font-size:30px;margin:12px 0">${money(stats.saved)}</div>
          <p class="muted" style="font-size:12px">Потрачено: ${money(stats.spent)}</p>
        </section>

        <section class="card" style="margin-top:18px">
          <h3>Цель на месяц</h3>
          <div style="display:flex;justify-content:space-between;margin:14px 0;font-size:13px">
            <strong>${money(stats.monthlySavings)}</strong>
            <span class="muted">${money(stats.monthlyGoal)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${progress}%"></div>
          </div>
          <p class="muted" style="font-size:12px;margin-top:10px">
            Выполнено ${Math.round(progress)}% цели
          </p>
        </section>

        <p class="muted" style="font-size:11px;margin-top:18px;text-align:center">
          Статистика основана на данных, которые ты самостоятельно добавил в SAVORA.
        </p>
      </main>
    `;
  }

  function render() {
    const page = SavoraNavigation.getPage();

    const content = {
      home: homePage,
      purchases: purchasesPage,
      dreams: dreamsPage,
      statistics: statisticsPage
    };

    app.innerHTML = (content[page] || homePage)() + navigation();

    bindEvents();
  }

  function bindEvents() {
    app.querySelectorAll("[data-page]").forEach(button => {
      button.addEventListener("click", () => {
        SavoraNavigation.setPage(button.dataset.page);
      });
    });

    const purchaseForm = document.getElementById("purchase-form");

    if (purchaseForm) {
      purchaseForm.addEventListener("submit", event => {
        event.preventDefault();
        const form = new FormData(purchaseForm);

        if (SavoraPurchases.addPurchase(
          form.get("name"),
          Number(form.get("price"))
        )) render();
      });
    }

    const savingForm = document.getElementById("saving-form");

    if (savingForm) {
      savingForm.addEventListener("submit", event => {
        event.preventDefault();
        const form = new FormData(savingForm);

        if (SavoraPurchases.refusePurchase(
          form.get("name"),
          Number(form.get("price"))
        )) render();
      });
    }

    const dreamForm = document.getElementById("dream-form");

    if (dreamForm) {
      dreamForm.addEventListener("submit", event => {
        event.preventDefault();
        const form = new FormData(dreamForm);

        if (SavoraDreams.addDream(
          form.get("name"),
          form.get("category"),
          Number(form.get("price")),
          form.get("deadline")
        )) render();
      });
    }

    app.querySelectorAll(".dream-money-form").forEach(form => {
      form.addEventListener("submit", event => {
        event.preventDefault();

        const amount = Number(new FormData(form).get("amount"));

        if (SavoraDreams.addMoney(form.dataset.dreamId, amount)) {
          render();
        }
      });
    });

    app.querySelectorAll("[data-delete-dream]").forEach(button => {
      button.addEventListener("click", () => {
        if (confirm("Удалить эту мечту?")) {
          SavoraStore.deleteDream(button.dataset.deleteDream);
          render();
        }
      });
    });

    app.querySelectorAll("[data-delete-purchase]").forEach(button => {
      button.addEventListener("click", () => {
        if (confirm("Удалить эту покупку?")) {
          SavoraStore.deletePurchase(button.dataset.deletePurchase);
          render();
        }
      });
    });
  }

  window.addEventListener("savora:navigate", render);

  render();
})();
