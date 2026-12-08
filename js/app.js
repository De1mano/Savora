(function () {
  const app = document.getElementById("app");
  let selectedCategory = "travel";
  let selectedEmoji = "✈️";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
  const money = value => SavoraStats.formatMoney(Number(value || 0));
  const header = (title, subtitle) => `<header class="header"><div><h1 class="page-heading">${title}</h1><p class="page-subtitle">${subtitle}</p></div><span class="header-spark">✦</span></header>`;

  function navigation() {
    return `<nav class="bottom-nav">${SavoraNavigation.getPages().map(p => `<button class="nav-item ${SavoraNavigation.getPage()===p.id?"active":""}" data-page="${p.id}"><span class="nav-icon">${p.icon}</span><span>${p.label}</span></button>`).join("")}</nav>`;
  }

  function homePage() {
    const s = SavoraStats.getStats(), dreams = SavoraStore.getData().dreams, dream = dreams[0];
    return `<main class="page">
      ${header("Привет! 👋","Каждая разумная покупка приближает тебя к мечте.")}
      <section class="stats-hero"><div class="stats-caption">Твой прогресс SAVORA</div><div class="score-circle"><span class="score-number">${s.score}</span><span class="score-label">баллов прогресса</span></div><p class="hero-note">Ты уже сохранил ${money(s.saved)}</p></section>
      <section class="metrics-card"><div class="metric"><span class="metric-label">🟢 Сэкономлено</span><span class="metric-value green">${money(s.saved)}</span></div><div class="metric"><span class="metric-label">🔴 Потрачено</span><span class="metric-value red">${money(s.spent)}</span></div><div class="metric"><span class="metric-label">Всего решений</span><span class="metric-value">${s.total}</span></div><div class="metric"><span class="metric-label">Успешность</span><span class="metric-value">${s.successRate}%</span></div></section>
      <section class="home-section"><div class="section-heading"><h2>Твоя мечта</h2><button class="text-button" data-page="dreams">Все мечты</button></div>
      ${dream ? `<div class="card dream-preview"><div class="dream-image">${esc(dream.emoji)}</div><div class="dream-preview-info"><strong>${esc(dream.name)}</strong><p>${money(dream.current)} из ${money(dream.target)}</p><div class="progress-track"><div class="progress-fill" style="width:${Math.min(100,dream.current/dream.target*100)}%"></div></div></div></div>` : `<div class="empty-state"><span class="empty-icon">🌟</span><strong>Пока нет мечты</strong><p>Создай цель, ради которой хочется откладывать.</p><button class="btn btn-primary" data-page="dreams">Создать мечту</button></div>`}
      </section>
      <section class="home-section"><h2>Быстрые действия</h2><div class="action-row"><button class="action-tile" data-page="purchases"><span>＋</span>Добавить покупку</button><button class="action-tile" data-page="dreams"><span>♡</span>Создать мечту</button><button class="action-tile" data-page="statistics"><span>◉</span>Моя статистика</button></div></section>
    </main>`;
  }

  function purchasesPage() {
    const d=SavoraStore.getData();
    return `<main class="page">${header("Покупки 🛍","Фиксируй решения честно — без осуждения.") }
      <section class="card"><h2>Я купил</h2><form id="purchase-form"><label class="form-label">Название товара</label><input class="input-field" name="name" placeholder="Например, наушники" required maxlength="100"><label class="form-label">Стоимость, ₽</label><input class="input-field" name="price" type="number" min="1" placeholder="5000" required><button class="btn btn-primary" type="submit">Добавить покупку</button></form></section>
      <section class="card"><h2>Я решил не покупать</h2><form id="saving-form"><label class="form-label">От чего отказался?</label><input class="input-field" name="name" placeholder="Например, лишняя вещь" required maxlength="100"><label class="form-label">Цена товара, ₽</label><input class="input-field" name="price" type="number" min="1" placeholder="2000" required><button class="btn btn-secondary" type="submit">Подтвердить отказ</button><p class="helper-text">Экономия учитывается только после твоего подтверждения.</p></form></section>
      <h2 class="section-title">История покупок</h2>${d.purchases.length?d.purchases.map(p=>`<div class="card history-row"><div><strong>${esc(p.name)}</strong><p class="helper-text">${new Date(p.createdAt).toLocaleDateString("ru-RU")}</p></div><div class="history-actions"><b class="red">${money(p.price)}</b><button class="delete-link" data-delete-purchase="${p.id}">Удалить</button></div></div>`).join(""):`<div class="empty-state">Пока нет записей о покупках.</div>`}
    </main>`;
  }

  function dreamsPage() {
    const dreams=SavoraStore.getData().dreams, catalog=SavoraDreams.getCatalog();
    const cats=Object.entries(catalog);
    const current=catalog[selectedCategory]||catalog.travel;
    return `<main class="page">${header("Мои мечты ♡","Большие цели начинаются с небольших решений.")}
      <section class="card"><h2>Создать мечту</h2><p class="form-hint">1. Выбери категорию</p><div class="dream-category-grid">${cats.map(([key,c])=>`<button type="button" class="category-option ${selectedCategory===key?"selected":""}" data-category="${key}"><span class="category-emoji">${c.emoji}</span><b>${c.title}</b></button>`).join("")}</div>
      <p class="form-hint">2. Выбери иллюстрацию</p><div class="dream-carousel">${current.items.map(item=>`<button type="button" class="dream-option ${selectedEmoji===item.emoji?"selected":""}" data-emoji="${item.emoji}"><span class="category-emoji">${item.emoji}</span><span>${item.name}</span></button>`).join("")}</div>
      <form id="dream-form"><label class="form-label">Название мечты</label><input class="input-field" name="name" placeholder="Например, отпуск в Италии" required maxlength="80"><label class="form-label">Сколько нужно накопить, ₽</label><input class="input-field" name="target" type="number" min="1" placeholder="150000" required><label class="form-label">Желаемая дата</label><input class="input-field" name="deadline" type="date" min="${new Date(Date.now()+86400000).toISOString().slice(0,10)}" required><p class="helper-text">Мы рассчитаем ориентир, сколько откладывать каждый день.</p><button class="btn btn-primary" type="submit">Создать мечту</button></form></section>
      <h2 class="section-title">Мои цели</h2>${dreams.length?dreams.map(d=>{const pct=Math.min(100,d.current/d.target*100),daily=SavoraDreams.calculateDaily(d.target,d.current,d.deadline);return `<section class="card dream-list-card"><div class="dream-list-head"><span class="dream-image">${esc(d.emoji)}</span><div><strong>${esc(d.name)}</strong><p class="helper-text">${esc((catalog[d.category]||{}).title||d.category)}</p></div></div><div class="progress-label"><span>${money(d.current)} из ${money(d.target)}</span><b>${Math.round(pct)}%</b></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><p class="daily-tip">Ориентир: <b>${money(daily)} в день</b></p><form class="dream-money-form" data-dream-id="${d.id}"><label class="form-label">Добавить накопления, ₽</label><input class="input-field" name="amount" type="number" min="1" placeholder="1000" required><button class="btn btn-secondary" type="submit">Я отложил деньги</button></form><button class="delete-link" data-delete-dream="${d.id}">Удалить мечту</button></section>`;}).join(""):`<div class="empty-state">Здесь появятся твои цели и прогресс накоплений.</div>`}
    </main>`;
  }

  function statisticsPage() {
    const s=SavoraStats.getStats(), progress=Math.min(100,s.monthlySavings/s.monthlyGoal*100);
    return `<main class="page">${header("Статистика","Честная картина твоих финансовых решений.")}
      <section class="stats-hero compact-hero"><div class="stats-caption">Твой показатель прогресса</div><div class="score-circle"><span class="score-number">${s.score}</span><span class="score-label">баллов прогресса</span></div><p class="hero-note">Баллы — только индикатор, не валюта и не деньги.</p></section>
      <section class="metrics-card"><div class="metric"><span class="metric-label">🟢 Успешные отказы</span><span class="metric-value green">${s.successful}</span></div><div class="metric"><span class="metric-label">🔴 Покупки</span><span class="metric-value red">${s.unsuccessful}</span></div><div class="metric"><span class="metric-label">Всего решений</span><span class="metric-value">${s.total}</span></div><div class="metric"><span class="metric-label">Успешность</span><span class="metric-value">${s.successRate}%</span></div></section>
      <section class="card stat-detail"><h2>Сэкономлено</h2><strong class="big-money green">${money(s.saved)}</strong><p class="helper-text">Потрачено: ${money(s.spent)}</p></section>
      <section class="card stat-detail"><h2>Цель накоплений на месяц</h2><div class="progress-label"><b>${money(s.monthlySavings)}</b><span>${money(s.monthlyGoal)}</span></div><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div><p class="helper-text">Выполнено ${Math.round(progress)}% цели</p></section>
      <p class="helper-text centered">Статистика строится на данных, которые ты самостоятельно вносишь в SAVORA.</p>
    </main>`;
  }

  function render() {
    const pages={home:homePage,purchases:purchasesPage,dreams:dreamsPage,statistics:statisticsPage};
    app.innerHTML=(pages[SavoraNavigation.getPage()]||homePage)()+navigation();
    bindEvents();
  }
  function bindEvents() {
    app.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>SavoraNavigation.setPage(b.dataset.page)));
    app.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{selectedCategory=b.dataset.category;selectedEmoji=(SavoraDreams.getCatalog()[selectedCategory].items[0]||{}).emoji||"✨";render();}));
    app.querySelectorAll("[data-emoji]").forEach(b=>b.addEventListener("click",()=>{selectedEmoji=b.dataset.emoji;render();}));
    const purchase=document.getElementById("purchase-form");
    if(purchase)purchase.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(purchase);if(SavoraPurchases.addPurchase(f.get("name"),Number(f.get("price"))))render();});
    const saving=document.getElementById("saving-form");
    if(saving)saving.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(saving);if(SavoraPurchases.refusePurchase(f.get("name"),Number(f.get("price"))))render();});
    const dream=document.getElementById("dream-form");
    if(dream)dream.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(dream);try{SavoraDreams.addDream(f.get("name"),selectedCategory,Number(f.get("target")),f.get("deadline"),selectedEmoji);selectedEmoji=(SavoraDreams.getCatalog()[selectedCategory].items[0]||{}).emoji;render();}catch(err){alert(err.message);}});
    app.querySelectorAll(".dream-money-form").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();try{SavoraDreams.addMoney(form.dataset.dreamId,new FormData(form).get("amount"));render();}catch(err){alert(err.message);}}));
    app.querySelectorAll("[data-delete-dream]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Удалить эту мечту?")){SavoraDreams.deleteDream(b.dataset.deleteDream);render();}}));
    app.querySelectorAll("[data-delete-purchase]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Удалить эту покупку?")){SavoraStore.deletePurchase(b.dataset.deletePurchase);render();}}));
  }
  window.addEventListener("savora:navigate",render);
  render();
})();