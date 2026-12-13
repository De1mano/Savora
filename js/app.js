(function () {
  const app = document.getElementById("app");
  let selectedCategory = "travel";
  let selectedEmoji = "✈️";
  let selectedDeadline = "";
  let editingDreamId = null;
  let openedDreamId = null;
  let calendarMonth = new Date(new Date().getFullYear(),new Date().getMonth(),1);
  let spendingPeriod = "month";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
  const money = value => { const n=Number(value||0); if(Math.abs(n)>=1000000000)return (n/1000000000).toLocaleString("ru-RU",{maximumFractionDigits:2})+" млрд ₽"; if(Math.abs(n)>=1000000)return (n/1000000).toLocaleString("ru-RU",{maximumFractionDigits:2})+" млн ₽"; return SavoraStats.formatMoney(n); };
  const compactNumber = value => { const n=Number(value)||0; if(Math.abs(n)>=1000000)return (n/1000000).toLocaleString("ru-RU",{maximumFractionDigits:3})+" млн"; if(Math.abs(n)>=1000)return (n/1000).toLocaleString("ru-RU",{maximumFractionDigits:1})+" тыс."; return new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0}).format(n); };
  const randomPlaceholder = values => values[Math.floor(Math.random() * values.length)];
  const avatarFiles = {
    "avatar:travel-sunset-car":"travel-sunset-car.svg",
    "avatar:electric-car":"tesla-model-s.svg",
    "avatar:tesla-model-s":"tesla-model-s.svg",
    "avatar:crossover-coupe":"ferrari-purosangue.svg",
    "avatar:ferrari-purosangue":"ferrari-purosangue.svg",
    "avatar:rtx-graphics-card":"rtx-graphics-card.svg",
    "avatar:white-console":"white-console.svg",
    "avatar:vr-headset":"vr-headset.svg",
    "avatar:tracksuit":"tracksuit.svg",
    "avatar:savora-bag":"savora-bag.svg",
    "avatar:gold-necklace":"gold-necklace.svg",
    "avatar:gaming-chair":"gaming-chair.svg",
    "avatar:smartwatch":"smartwatch.svg",
    "avatar:tablet":"tablet.svg",
    "avatar:over-ear-headphones":"over-ear-headphones.svg",
    "avatar:hot-air-balloon":"hot-air-balloon.svg",
    "avatar:electronic-drums":"electronic-drums.svg",
    "avatar:wireless-earbuds-case":"wireless-earbuds-case.svg",
    "avatar:gaming-pc-case":"gaming-pc-case.svg",
    "avatar:modern-tv":"modern-tv.svg"
  };
  const avatarMarkup = (value, className="category-emoji") => {
    const file=avatarFiles[value];
    return file ? '<span class="'+className+' avatar-art"><img src="./assets/avatars/'+file+'" alt="" loading="lazy"></span>' : '<span class="'+className+'">'+esc(value)+'</span>';
  };
  const header = (title, subtitle) => `<header class="header"><div><h1 class="page-heading">${title}</h1><p class="page-subtitle">${subtitle}</p></div><span class="header-spark">✦</span></header>`;

  function navigation() {
    const icons={home:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.5 12 3.5l8.5 7V21h-6v-6h-5v6h-6z"/></svg>',purchases:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>',dreams:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/></svg>',statistics:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5h18"/><path d="M6.5 17v-5M12 17V7M17.5 17V3.5"/></svg>'};
    return `<nav class="bottom-nav">${SavoraNavigation.getPages().map(p=>`<button class="nav-item ${SavoraNavigation.getPage()===p.id?"active":""}" data-page="${p.id}"><span class="nav-icon">${icons[p.id]||""}</span><span>${p.label}</span></button>`).join("")}</nav>`;
  }

  function homePage() {
    const s = SavoraStats.getStats(), data=SavoraStore.getData(), dreams = data.dreams, dream = dreams.length ? [...dreams].sort((a,b)=>(Number(b.current||0)/Math.max(1,Number(b.target||1)))-(Number(a.current||0)/Math.max(1,Number(a.target||1))))[0] : null, plus=data.settings.plan==="plus";
    return `<main class="page">
      ${header("Твой путь к финансовой свободе","Осознанные решения сегодня — возможности для мечты завтра.")}
      <button class="plan-entry" data-page="plans"><span>✦</span> ${plus?"SAVORA PLUS АКТИВЕН":"SAVORA PLUS"} <span class="plan-arrow">${plus?"Твой план подключён":"Подключить PLUS →"}</span></button><section class="welcome-panel"><div class="welcome-orb">✦</div><span class="welcome-eyebrow">ТВОЙ ПУТЬ К ОСОЗНАННЫМ ПОКУПКАМ</span><h2>Меньше импульсов.<br>Больше важных целей.</h2><p>Каждое решение — маленький шаг к тому, что действительно хочется.</p><button class="welcome-cta" data-page="purchases">Сохранить деньги →</button></section><section class="home-section home-snapshot"><div class="section-heading"><h2>Твой результат</h2><button class="text-button" data-page="statistics">Подробно →</button></div><div class="snapshot-grid"><div><small>Сэкономлено</small><b class="green">${money(s.saved)}</b></div><div><small>Потрачено</small><b class="red">${money(s.spent)}</b></div></div><div class="snapshot-foot"><span>${s.total} решений записано</span><strong>${s.successRate}% успешных отказов</strong></div></section>
      <section class="home-section"><div class="section-heading"><h2>Твои мечты</h2><button class="text-button" data-page="dreams">Все мечты</button></div>
      ${dreams.length ? `<div class="home-dream-carousel" aria-label="Лента мечт">${[...dreams].map(item=>`<button class="card dream-preview dream-open" data-open-dream="${item.id}"><div class="dream-image">${avatarMarkup(item.emoji,"dream-art-image")}</div><div class="dream-preview-info"><strong>${esc(item.name)}</strong><p>${money(item.current)} из ${money(item.target)}</p><div class="progress-track"><div class="progress-fill" style="width:${Math.min(100,item.current/item.target*100)}%"></div></div></div></button>`).join("")}</div>` : `<div class="empty-state"><span class="empty-icon">🌟</span><strong>Пока нет мечты</strong><p>Создай цель, ради которой хочется откладывать.</p><button class="btn btn-primary" data-page="dreams">Создать мечту</button></div>`}
      </section>
      
    </main>`;
  }

  function purchasesPage() {
    const d=SavoraStore.getData();
    return `<main class="page">${header("Покупки 🛍","Фиксируй решения честно — без осуждения.") }
      <section class="card"><h2>Я купил</h2><form id="purchase-form"><label class="form-label">Название товара</label><input class="input-field" name="name" placeholder="${randomPlaceholder(["например, салфетки","например, блокнот","например, зарядное устройство","например, шампунь","например, книга","например, кофе в зёрнах"])}" required maxlength="100"><label class="form-label">Стоимость, ₽</label><input class="input-field" name="price" type="number" min="0.01" step="0.01" placeholder="5000" required><label class="form-label">Категория покупки</label><input type="hidden" name="category" id="purchase-category" value="ordinary"><div class="purchase-category-grid" role="group" aria-label="Категория покупки"><button type="button" class="purchase-category-option active" data-purchase-category="ordinary">🛍️<span>Обычная</span></button>${[{id:"food",icon:"🥑",label:"Еда"},{id:"marketplace",icon:"📦",label:"Маркетплейс"},{id:"transport",icon:"🚕",label:"Транспорт"},{id:"services",icon:"🧾",label:"Услуги"},{id:"subscriptions",icon:"🔁",label:"Подписки"},{id:"tobacco_alcohol",icon:'<img class="category-art" src="assets/categories/tobacco-wine.svg" alt="">',label:"Табак и алкоголь"},{id:"beauty_care",icon:'<img class="category-art" src="assets/categories/beauty-care.svg" alt="">',label:"Красота и уход"},{id:"health",icon:'<img class="category-art" src="assets/categories/health-plus.svg" alt="">',label:"Здоровье"},{id:"sport_fitness",icon:'<img class="category-art" src="assets/categories/sport-fitness.svg" alt="">',label:"Спорт и фитнес"},{id:"clothing",icon:"👕",label:"Одежда и обувь"},{id:"home_life",icon:"🏠",label:"Дом и быт"}].map(item=>`<button type="button" class="purchase-category-option ${d.settings.plan==="plus"?"":"plus-locked"}" data-purchase-category="${item.id}">${item.icon}<span>${item.label}</span>${d.settings.plan==="plus"?"":'<small>🔒 PLUS</small>'}</button>`).join("")}</div><p class="category-description" id="purchase-category-description" aria-live="polite"></p><div id="purchase-marketplace-wrap" hidden><label class="form-label">Где куплено?</label><input type="hidden" name="marketplace" id="purchase-marketplace" value=""><button type="button" class="input-field marketplace-picker" id="open-marketplace-picker">Выбери площадку</button></div><button class="btn btn-primary" type="submit">Добавить покупку</button></form></section>
      <section class="card"><h2>Я решил не покупать</h2><form id="saving-form"><label class="form-label">От чего отказался?</label><input class="input-field" name="name" placeholder="${randomPlaceholder(["например, вторая кружка","например, ненужная подписка","например, спонтанная покупка","например, доставка еды","например, лишний аксессуар","например, новая игра"])}" required maxlength="100"><label class="form-label">Цена товара, ₽</label><input class="input-field" name="price" type="number" min="0.01" step="0.01" placeholder="2000" required><button class="btn btn-secondary" type="submit">Отложить</button></form></section>
      <h2 class="section-title">История покупок</h2><div class="purchase-history-scroll" id="purchase-history-scroll">${d.purchases.length?d.purchases.map(p=>{const returned=(p.refundHistory||[]).reduce((sum,r)=>sum+Number(r.amount||0),0),left=Math.max(0,Number(p.price)-returned);return `<div class="card history-row"><div><strong>${esc(p.name)}</strong><p class="helper-text">${new Date(p.createdAt).toLocaleDateString("ru-RU")}</p><p class="helper-text">${({ordinary:"Обычная покупка",food:"Еда и продукты",marketplace:"Маркетплейс",transport:"Транспорт",services:"Услуги",subscriptions:"Подписки",tobacco_alcohol:"Табак и алкоголь",beauty_care:"Красота и уход",health:"Здоровье и аптека",sport_fitness:"Спорт и фитнес",home_life:"Дом и быт",clothing:"Одежда и обувь"})[p.category||"ordinary"]}${p.category==="marketplace"&&p.marketplace?" · "+esc(p.marketplace):""}</p><p class="helper-text">${returned>0?`Возвращено: ${money(returned)} · ${left===0?"Полный возврат":"Остаток покупки: "+money(left)}`:"Покупка"}</p></div><div class="history-actions"><b class="${left===0?"green":"red"}">${money(left)}</b>${left>0?`<button class="delete-link" data-refund-purchase="${p.id}" data-refund-left="${left}">Оформить возврат</button>`:""}<button class="delete-link" data-delete-purchase="${p.id}">Удалить</button></div></div>`;}).join(""):`<div class="empty-state">Пока нет записей о покупках.</div>`}</div><button class="history-page-top" id="history-page-top" type="button" aria-label="Наверх" title="Прокрутить страницу вверх">↑</button>
    </main>`;
  }

  function dreamsPage() {
    const dreams=SavoraStore.getData().dreams, catalog=SavoraDreams.getCatalog(), cats=Object.entries(catalog);
    const editing=editingDreamId?dreams.find(d=>d.id===editingDreamId):null, cat=editing?editing.category:selectedCategory, emoji=editing?editing.emoji:selectedEmoji, current=catalog[cat]||catalog.travel;
    return `<main class="page">${header("Ваша мечта","Каждая цель начинается с ясного плана.")}
    <section class="card"><h2>${editing?"Редактировать мечту":"Создать мечту"}</h2><form id="dream-form" data-edit-id="${editing?editing.id:""}" data-category="${cat}">
    <p class="form-hint">1. Выбери категорию и изображение</p><div class="dream-category-grid">${cats.map(([key,v])=>`<button type="button" class="category-option ${cat===key?"selected":""}" data-category="${key}"><span class="category-emoji">${v.emoji}</span><b>${v.title}</b></button>`).join("")}</div>
    <div class="dream-carousel" id="dream-carousel">${current.items.map(i=>`<button type="button" class="dream-option ${emoji===(i.avatar||i.emoji)?"selected":""} ${i.plus&&SavoraStore.getData().settings.plan!=="plus"?"locked-option":""}" data-emoji="${i.avatar||i.emoji}" ${i.plus?'data-plus-image="true"':""}>${avatarMarkup(i.avatar||i.emoji)}<span>${i.name}</span>${i.plus&&SavoraStore.getData().settings.plan!=="plus"?'<small>✦ PLUS · 🔒</small>':""}</button>`).join("")}</div>
    <label class="form-label">2. Название мечты</label><input class="input-field" name="name" value="${esc(editing?.name||"")}" placeholder="Например, поездка в Италию" required maxlength="80">
    <label class="form-label">3. Сколько нужно накопить, ₽</label><input class="input-field" name="target" type="number" min="0.01" step="0.01" value="${editing?editing.target:""}" placeholder="150000" required>
    <label class="form-label">4. Желаемая дата</label><input type="hidden" name="deadline" id="dream-deadline" value="${editing?.deadline||selectedDeadline}" required><button class="date-trigger" type="button" id="open-calendar"><span>◷</span><span id="deadline-label">${dateLabel(editing?.deadline||selectedDeadline)}</span><span class="date-chevron">⌄</span></button>
    <p class="helper-text">При редактировании накопления и история сохраняются.</p><button class="btn btn-primary" type="submit">${editing?"Сохранить изменения":"Создать мечту"}</button>${editing?'<button class="btn btn-secondary" id="cancel-edit" type="button">Отмена</button>':""}</form></section>
    <h2 class="section-title">Мои цели</h2>${dreams.length?dreams.map(d=>{const pct=Math.min(100,d.current/Math.max(1,d.target)*100);return `<button class="card dream-list-card dream-open" data-open-dream="${d.id}"><div class="dream-list-head"><span class="dream-image">${avatarMarkup(d.emoji,"dream-art-image")}</span><div><strong>${esc(d.name)}</strong><p class="helper-text">${esc((catalog[d.category]||{}).title||d.category)}</p></div></div><div class="progress-label"><span>${money(d.current)} из ${money(d.target)}</span><b>${Math.round(pct)}%</b></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><span class="dream-card-link">Открыть мечту →</span></button>`;}).join(""):'<div class="empty-state">Здесь появятся твои цели.</div>'}</main>`;
  }
  function dreamDetailPage() {
    const d=SavoraStore.getData().dreams.find(x=>x.id===openedDreamId); if(!d)return '<main class="page">Мечта не найдена.</main>';
    const pct=Math.min(100,d.current/Math.max(1,d.target)*100), hist=d.history||[], rounded=Math.floor(pct), milestone=pct>=100?100:pct>=75?75:pct>=50?50:pct>=25?25:0, encouragement=milestone===100?"Это уже не просто мечта — ты достиг цели. Ты сделал это!":milestone===75?"Финиш уже близко. Ещё немного — и мечта станет реальностью.":milestone===50?"Половина пути позади. Ты доказал, что можешь двигаться к большой цели.":milestone===25?"Первый серьёзный рубеж пройден. Продолжай в своём ритме — у тебя получается.":"Любой большой путь начинается с первого шага. Начало уже положено.";
    return `<main class="page dream-detail-page">${header("Ваша мечта","Личный план и прогресс накоплений.")}<button class="text-button" data-page="dreams">← Все мечты</button>
    <section class="dream-detail-hero"><div class="dream-detail-art dream-detail-art-large ${milestone===100?"dream-completed":""}">${avatarMarkup(d.emoji,"dream-art-image")}</div><h2>${esc(d.name)}</h2><div class="dream-encouragement"><span>${milestone===100?"✦ ПОЛУЧИЛОСЬ!":milestone===0?"ТВОЙ ПЕРВЫЙ ШАГ":milestone+"% ПУТИ"}</span><p>${encouragement}</p></div><strong>${money(d.current)} <small>из ${money(d.target)}</small></strong><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><b>${Math.round(pct)}% накоплено</b></section>
    <section class="metrics-card"><div class="metric"><span class="metric-label">Осталось</span><span class="metric-value">${money(Math.max(0,d.target-d.current))}</span></div><div class="metric"><span class="metric-label">В день</span><span class="metric-value">${money(SavoraDreams.calculateDaily(d.target,d.current,d.deadline))}</span></div><div class="metric"><span class="metric-label">Дата цели</span><span class="metric-value detail-date">${dateLabel(d.deadline)}</span></div><div class="metric"><span class="metric-label">Пополнений</span><span class="metric-value">${hist.length}</span></div></section>
    <section class="card"><h2>Добавить накопления</h2><form class="dream-money-form" data-dream-id="${d.id}"><input class="input-field" name="amount" type="number" min="0.01" step="0.01" placeholder="Сумма, ₽" required><button class="btn btn-primary">Сохранить деньги</button></form></section>
    <section class="card"><h2>История накоплений</h2>${hist.length?hist.map(x=>`<div class="ledger-row"><span>${new Date(x.createdAt).toLocaleDateString("ru-RU")}</span><b class="green">+${money(x.amount)}</b></div>`).join(""):'<p class="helper-text">Пополнений пока нет.</p>'}</section>
    <button class="btn btn-secondary" data-edit-dream="${d.id}">Редактировать мечту</button><button class="delete-link" data-delete-dream="${d.id}">Удалить мечту</button></main>`;
  }

  function weeklyTasksHTML() {
    const tasks=SavoraTasks.getWeekly(),wallet=SavoraTasks.getWallet();
    return `<section class="card weekly-tasks-card"><div class="section-heading"><h2>Задания недели</h2><span class="plan-kicker">ОБНОВЛЕНИЕ В ПОНЕДЕЛЬНИК</span></div><div class="points-wallet"><div><small>Доступно</small><strong>${wallet.balance} ✦</strong></div><div><small>Заработано всего</small><strong>${wallet.lifetimeEarned} ✦</strong></div></div><div class="weekly-task-list">${tasks.map(task=>`<article class="weekly-task ${task.claimed?"task-claimed":task.complete?"task-complete":""}"><div class="weekly-task-head"><span class="weekly-task-icon">${task.icon}</span><div class="weekly-task-title"><strong>${task.title}</strong><small>+${task.reward} ✦</small></div></div><p>${task.description}</p><div class="task-progress-track"><i style="width:${task.progress}%"></i></div><div class="task-progress-meta"><span>${task.progressLabel}</span><b>${task.claimed?"Получено":task.complete?"Выполнено":"В процессе"}</b></div>${task.complete&&!task.claimed?`<button class="btn btn-primary task-claim" data-claim-task="${task.id}">Забрать ${task.reward} ✦</button>`:task.claimed?'<span class="task-reward-done">Награда получена</span>':""}</article>`).join("")}</div></section>`;
  }
  function intelligenceHTML() {
    const result=SavoraIntelligence.analyze(),categories=result.topCategories||[],weekdays=result.weekdayRanking||[],plans=result.savingPlans||[];
    const list=(items,render)=>items.map(render).join("");
    return `<section class="card intelligence-card"><div class="section-heading"><h2>✦ SAVORA Intelligence</h2><span class="plan-kicker">ЛОКАЛЬНЫЙ АНАЛИЗ</span></div><strong>${result.title}</strong><p class="helper-text">${result.text}</p>${result.findings.length?`<ul class="intelligence-findings">${list(result.findings,item=>`<li>${esc(item)}</li>`)}</ul>`:""}${categories.length?`<h3>Самые затратные категории</h3>${list(categories,item=>`<div class="ledger-row"><span><strong>#${item.rank} ${esc(item.label)}</strong><small> · ${item.count} покупок · ${item.share}% расходов</small></span><b class="red">${money(item.amount)}</b></div>`)}`:""}${weekdays.length&&result.days>=14?`<h3>Расходы по дням недели</h3>${list(weekdays,item=>`<div class="ledger-row"><span>${item.name} <small>· ${item.count} покупок</small></span><b>${money(item.average)}</b></div>`)}`:""}${plans.length?`<h3>Планы экономии</h3>${list(plans,item=>`<article class="intelligence-plan"><strong>${esc(item.title)}</strong><p>${esc(item.reason)}</p><p>${esc(item.action)}</p>${item.potential?`<small>Ориентир для проверки: до ${money(item.potential)}</small>`:""}</article>`)}`:""}</section>`;
  }
  function spendingSummaryHTML() {
    const data=SavoraStore.getData(),now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    if(spendingPeriod==="week")start.setDate(start.getDate()-((start.getDay()+6)%7));
    if(spendingPeriod==="month")start.setDate(1);
    const label=spendingPeriod==="day"?"Сегодня":spendingPeriod==="week"?"Эта неделя":"Этот месяц";
    const categoryLabels={ordinary:"Обычные покупки",food:"Еда и продукты",marketplace:"Маркетплейсы",transport:"Транспорт",services:"Услуги",subscriptions:"Подписки",tobacco_alcohol:"Табак и алкоголь",beauty_care:"Красота и уход",health:"Здоровье и аптека",sport_fitness:"Спорт и фитнес",home_life:"Дом и быт",clothing:"Одежда и обувь"};
    const rows=new Map(),vendors=new Map();let total=0,count=0;
    (data.purchases||[]).filter(p=>{const d=new Date(p.createdAt);return Number.isFinite(d.getTime())&&d>=start&&d<=now;}).forEach(p=>{
      const refund=(p.refundHistory||[]).reduce((sum,r)=>sum+Number(r.amount||0),0),net=Math.max(0,Number(p.price||0)-refund),key=p.category||"ordinary";
      const row=rows.get(key)||{label:categoryLabels[key]||categoryLabels.ordinary,amount:0,count:0};row.amount+=net;row.count++;rows.set(key,row);total+=net;count++;
      if(key==="marketplace"){const name=p.marketplace||"Без площадки",vendor=vendors.get(name)||{amount:0,count:0};vendor.amount+=net;vendor.count++;vendors.set(name,vendor);}
    });
    const categoryRows=[...rows.values()].sort((x,y)=>y.amount-x.amount),vendorRows=[...vendors.entries()].sort((x,y)=>y[1].amount-x[1].amount);
    const periodTabs=`<div class="spending-period-tabs" role="group" aria-label="Период расходов">${[["day","День"],["week","Неделя"],["month","Месяц"]].map(([key,title])=>`<button type="button" class="${spendingPeriod===key?"active":""}" data-spending-period="${key}">${title}</button>`).join("")}</div>`;
    const categorySection=`<section class="card spending-summary"><div class="section-heading"><h2>Расходы по категориям</h2><strong class="spending-period-total">${money(total)}</strong></div>${periodTabs}<p class="helper-text">${label} · ${count} покупок</p>${categoryRows.length?categoryRows.map(row=>`<div class="ledger-row spending-data-row"><span><strong>${esc(row.label)}</strong></span><small class="spending-count">${row.count}</small><b class="red">${money(row.amount)}</b></div>`).join(""):'<p class="helper-text">За этот период покупок пока нет.</p>'}</section>`;
    const marketplaceSection=vendorRows.length?`<section class="card spending-summary marketplace-summary"><div class="section-heading"><h2>Расходы по маркетплейсам</h2></div><p class="helper-text">${label} · только площадки с покупками</p>${vendorRows.map(([name,row])=>`<div class="ledger-row spending-data-row spending-vendor-row"><span><strong>${esc(name)}</strong></span><small class="spending-count">${row.count}</small><b class="red">${money(row.amount)}</b></div>`).join("")}</section>`:"";
    return categorySection+marketplaceSection;
  }
  function statisticsPage() {
    const s=SavoraStats.getStats(), progress=Math.min(100,s.monthlySavings/s.monthlyGoal*100),wallet=SavoraTasks.getWallet();
    return `<main class="page">${header("Статистика","Честная картина твоих финансовых решений.")}
      <section class="stats-hero compact-hero"><div class="stats-caption">Доступные SAVORA POINTS</div><div class="score-circle score-circle-compact"><span class="score-number" data-score="${wallet.balance}">${compactNumber(wallet.balance)}</span></div></section>
<section class="metrics-card"><div class="metric"><span class="metric-label"><i class="stat-dot green-dot"></i>Отказы и возвраты</span><span class="metric-value green">${s.successful}</span></div><div class="metric"><span class="metric-label"><i class="stat-dot red-dot"></i>Покупки</span><span class="metric-value red">${s.unsuccessful}</span></div><div class="metric"><span class="metric-label"><i class="stat-dot purple-dot"></i>Всего решений</span><span class="metric-value purple">${s.total}</span></div><div class="metric"><span class="metric-label"><i class="stat-dot purple-dot"></i>Успешность</span><span class="metric-value purple">${s.successRate}%</span></div></section>
      <section class="card points-info-card"><div class="section-heading"><h2>Твои достижения</h2><span class="plan-kicker">ПРОГРЕСС</span></div><div class="achievement-grid">${s.achievements.map(item=>`<article class="achievement-card ${item.unlocked?"earned":"locked"}" role="button" tabindex="0" data-achievement-title="${esc(item.title)}" data-achievement-description="${esc(item.description)}"><div class="achievement-top"><span class="achievement-icon">${item.icon}</span><span class="achievement-state">${item.unlocked?"Получено":"В процессе"}</span></div><strong>${item.title}</strong><p>${item.description}</p><div class="achievement-progress"><i style="width:${Math.round(item.progress/item.target*100)}%"></i></div><small>${compactNumber(item.progress)} / ${compactNumber(item.target)} ${item.target===1||item.target===5||item.target===20?"отказов":"₽"}</small></article>`).join("")}</div></section>
      ${weeklyTasksHTML()}${intelligenceHTML()}${spendingSummaryHTML()}
<section class="card stat-detail"><div class="section-heading"><h2>Сэкономлено</h2><button class="text-button" data-page="history">История операций →</button></div><strong class="big-money green">${money(s.saved)}</strong><p class="helper-text">Потрачено: ${money(s.spent)}</p></section>
      <section class="card stat-detail"><div class="section-heading"><h2>Цель накоплений на месяц</h2><button class="text-button" type="button" id="edit-monthly-goal">Изменить</button></div><div class="progress-label"><b>${money(s.monthlySavings)}</b><span>из ${money(s.monthlyGoal)}</span></div><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div><p class="helper-text">Выполнено ${Math.round(progress)}% цели</p><form id="monthly-goal-form" class="goal-edit-form" hidden><label class="form-label" for="monthly-goal-input">Новая цель на месяц, ₽</label><input class="input-field" id="monthly-goal-input" name="goal" type="number" min="0.01" step="0.01" value="${s.monthlyGoal}" required><button class="btn btn-primary" type="submit">Сохранить цель</button></form></section>
      <p class="helper-text centered">Статистика строится на данных, которые ты самостоятельно вносишь в SAVORA.</p>
    </main>`;
  }

  function historyPage() {
    const data=SavoraStore.getData();
    const events=[...data.purchases.map(x=>({...x,type:"purchase",amount:Number(x.price||0)})),...data.savings.map(x=>({...x,type:"saving",amount:Number(x.amount||0)})),...data.purchases.flatMap(x=>(x.refundHistory||[]).map(r=>({...r,name:"Возврат: "+x.name,type:"saving",amount:Number(r.amount||0)})))].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    const groups={}; events.forEach(x=>{const day=new Date(x.createdAt).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"});(groups[day]||(groups[day]=[])).push(x);});
    const rows = Object.entries(groups).map(([day, items]) => {
      const saved = items.filter(x => x.type === "saving").reduce((sum, x) => sum + x.amount, 0);
      const spent = items.filter(x => x.type === "purchase").reduce((sum, x) => sum + x.amount, 0);
      return '<button class="history-day-summary" data-history-day="' + esc(day) + '">' +
        '<span class="history-day-date">' + esc(day) + '</span>' +
        '<span class="history-day-totals"><b class="green">+' + money(saved) + '</b><b class="red">−' + money(spent) + '</b></span>' +
        '<span class="history-day-arrow">›</span></button>';
    }).join("");
    return '<main class="page history-page">' + header("История операций", "Краткая сводка по каждому дню. Нажми на дату, чтобы увидеть детали.") +
      '<button class="text-button" data-page="statistics">← К статистике</button><div class="history-scroll">' +
      (rows || '<div class="empty-state">Операций пока нет.</div>') + '</div></main>';
  }

  function plansPage() {
    const plus=SavoraStore.getData().settings.plan==="plus";
    return '<main class="page">' + header("Планы SAVORA","Больше возможностей для твоих целей.") +
      '<section class="plan-card plan-free"><span class="plan-kicker">БАЗОВЫЙ</span><h2>FREE</h2><div class="plan-price">0 ₽ <small>/ навсегда</small></div><ul><li>До 2 активных мечт</li><li>Покупки с категорией «Обычная»</li><li>Возвраты и подтверждённые отказы</li><li>Базовая статистика и история</li><li>Личные SAVORA POINTS и базовые достижения</li><li>Резервное копирование и восстановление данных</li></ul><span class="plan-status">' + (plus?"Доступен":"Текущий план") + '</span></section>' +
      '<section class="plan-card plan-plus"><span class="plan-kicker">БОЛЬШЕ ВОЗМОЖНОСТЕЙ</span><h2>✦ PLUS</h2><div class="plan-price">199 ₽ <small>/ месяц</small></div><p class="plan-annual">1 490 ₽ в год — около 124 ₽/мес.</p><ul><li>До 2 активных мечт в FREE заменяются неограниченными мечтами в PLUS</li><li>Расходы по маркетплейсам: Ozon, Wildberries и другие</li><li>Сравнение расходов по площадкам с учётом возвратов</li><li>Расширенная аналитика по категориям и маркетплейсам</li><li>Дополнительные иллюстрации мечт</li><li>Расширенные варианты карточек мечты</li><li>Дополнительная аналитика и отчёты</li><li>В будущем — добровольные рейтинги и тематические челленджи после запуска онлайн-версии</li></ul>' + (plus?'<span class="plan-status">Текущий план · PLUS</span><button class="btn btn-secondary" type="button" data-toggle-plan="free">Переключить на FREE</button>':'<span class="plan-status">Текущий план · FREE</span><button class="btn btn-primary" type="button" data-toggle-plan="plus">Выбрать PLUS · бесплатно для теста</button>') + '<p class="plan-roadmap-note">ТЕСТОВЫЙ РЕЖИМ: PLUS включается локально бесплатно, без оплаты и сервера. Это временный доступ только для проверки функций.</p></section>' +
      '<section class="card data-backup-card"><h2>Резервная копия данных</h2><div class="backup-actions"><button class="btn btn-secondary" type="button" id="export-data">Скачать копию</button><button class="btn btn-secondary" type="button" id="import-data">Восстановить копию</button><input type="file" id="import-data-file" accept="application/json,.json" hidden></div></section></main>';
  }
  function render(options = {}) {
    const pages={home:homePage,purchases:purchasesPage,dreams:dreamsPage,statistics:statisticsPage,history:historyPage,plans:plansPage,dreamDetail:dreamDetailPage,history:historyPage};
    let page=(pages[SavoraNavigation.getPage()]||homePage)();
    const recovery=SavoraStore.getRecoveryStatus();
    if(recovery==="recovered") page=page.replace('<main class="page">','<main class="page"><aside class="recovery-notice" role="status"><strong>Данные восстановлены из резервной копии</strong><p>Основной файл оказался повреждён. SAVORA загрузила последнюю сохранённую копию. Проверь записи и скачай новую резервную копию.</p></aside>');
    if(recovery==="unavailable"||recovery==="save-error") page=page.replace('<main class="page">','<main class="page"><aside class="recovery-notice recovery-warning" role="alert"><strong>Не удалось сохранить данные</strong><p>Изменения не были сохранены. Проверь доступное место и разрешения браузера, затем скачай резервную копию, если данные доступны.</p></aside>');
    app.innerHTML=page+navigation();
    if(!options.preserveScroll){if(typeof window.scrollTo==="function") window.scrollTo({top:0,left:0,behavior:"instant"});document.documentElement.scrollTop=0;document.body.scrollTop=0;}
    bindEvents();
  }

  function dateLabel(value) {
    return value ? new Date(value+"T12:00:00").toLocaleDateString("ru-RU",{day:"2-digit",month:"2-digit",year:"2-digit"}).replace(/\//g,".") : "Выбери дату достижения";
  }
  function calendarHTML() {
    const y=calendarMonth.getFullYear(), m=calendarMonth.getMonth(), first=new Date(y,m,1), count=new Date(y,m+1,0).getDate(), offset=(first.getDay()+6)%7;
    let cells="";
    for(let i=0;i<offset;i++) cells+='<span class="calendar-empty"></span>';
    const today=new Date(); today.setHours(0,0,0,0);
    for(let d=1;d<=count;d++){
      const date=new Date(y,m,d), value=y+"-"+String(m+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
      cells+='<button type="button" class="calendar-day '+(value===selectedDeadline?'selected':'')+'" data-date="'+value+'" '+(date<=today?'disabled':'')+'>'+d+'</button>';
    }
    return '<div class="calendar-backdrop" id="calendar-backdrop"><section class="calendar-sheet"><div class="calendar-grabber"></div><div class="calendar-top"><div><small>ПЛАНИРУЙ СВОЮ МЕЧТУ</small><h2>Когда хочешь её исполнить?</h2></div><button type="button" class="calendar-close" data-close-calendar>×</button></div><div class="quick-dates"><button type="button" data-months="1">1 месяц</button><button type="button" data-months="3">3 месяца</button><button type="button" data-months="6">6 месяцев</button><button type="button" data-months="12">12 месяцев</button></div><div class="calendar-month"><button type="button" data-prev>‹</button><strong>'+calendarMonth.toLocaleDateString("ru-RU",{month:"long",year:"numeric"})+'</strong><button type="button" data-next>›</button></div><div class="calendar-weekdays"><span>ПН</span><span>ВТ</span><span>СР</span><span>ЧТ</span><span>ПТ</span><span>СБ</span><span>ВС</span></div><div class="calendar-grid">'+cells+'</div><div class="calendar-footer"><span>'+(selectedDeadline?dateLabel(selectedDeadline):"Дата не выбрана")+'</span><button type="button" class="btn btn-primary" id="confirm-calendar" '+(selectedDeadline?'':'disabled')+'>Подтвердить</button></div></section></div>';
  }
  function openCalendar() {
    if(!selectedDeadline){const d=new Date();d.setMonth(d.getMonth()+3);selectedDeadline=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
    const d=new Date(selectedDeadline+"T12:00:00");calendarMonth=new Date(d.getFullYear(),d.getMonth(),1);
    document.body.insertAdjacentHTML("beforeend",calendarHTML());wireCalendar();
  }
  function wireCalendar(){
    const modal=document.getElementById("calendar-backdrop");if(!modal)return;
    modal.querySelector("[data-close-calendar]").onclick=()=>modal.remove();
    modal.onclick=e=>{if(e.target===modal)modal.remove();};
    modal.querySelector("[data-prev]").onclick=()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);modal.outerHTML=calendarHTML();wireCalendar();};
    modal.querySelector("[data-next]").onclick=()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);modal.outerHTML=calendarHTML();wireCalendar();};
    modal.querySelectorAll("[data-months]").forEach(b=>b.onclick=()=>{const d=new Date();d.setMonth(d.getMonth()+Number(b.dataset.months));selectedDeadline=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");calendarMonth=new Date(d.getFullYear(),d.getMonth(),1);modal.outerHTML=calendarHTML();wireCalendar();});
    modal.querySelectorAll("[data-date]").forEach(b=>b.onclick=()=>{selectedDeadline=b.dataset.date;modal.outerHTML=calendarHTML();wireCalendar();});
    const confirm=modal.querySelector("#confirm-calendar");if(confirm)confirm.onclick=()=>{document.getElementById("dream-deadline").value=selectedDeadline;document.getElementById("deadline-label").textContent=dateLabel(selectedDeadline);modal.remove();};
  }

  function bindDreamImageButtons(){
    app.querySelectorAll("[data-emoji]").forEach(b=>{b.onclick=()=>{if(b.dataset.plusImage&&SavoraStore.getData().settings.plan!=="plus"){showNotice("Иллюстрация SAVORA PLUS","Этот вариант доступен в платном плане PLUS.");return;}selectedEmoji=b.dataset.emoji;app.querySelectorAll("[data-emoji]").forEach(x=>x.classList.toggle("selected",x===b));};});
  }

  function showNotice(title,message){
    const modal=document.createElement("div");modal.className="savora-modal-backdrop";modal.innerHTML='<section class="savora-modal"><button class="modal-close" aria-label="Закрыть">×</button><div class="modal-spark">✦</div><h2>'+esc(title)+'</h2><p>'+esc(message)+'</p><button class="btn btn-primary modal-ok">Понятно</button></section>';document.body.appendChild(modal);
    modal.querySelectorAll(".modal-close,.modal-ok").forEach(b=>b.onclick=()=>modal.remove());modal.onclick=e=>{if(e.target===modal)modal.remove();};
  }
  function showAmountModal(title,message,initial,onSubmit){const modal=document.createElement("div");modal.className="savora-modal-backdrop";modal.innerHTML='<section class="savora-modal"><button class="modal-close" aria-label="Закрыть">×</button><div class="modal-spark">↩</div><h2>'+esc(title)+'</h2><p>'+esc(message)+'</p><label class="form-label" for="modal-amount">Сумма, ₽</label><input class="input-field" id="modal-amount" type="number" min="0.01" step="0.01" max="'+Number(initial)+'" value="'+Number(initial).toFixed(2)+'"><div class="modal-actions"><button class="btn btn-secondary modal-cancel">Отмена</button><button class="btn btn-primary modal-submit">Подтвердить</button></div></section>';document.body.appendChild(modal);const close=()=>modal.remove();modal.querySelectorAll(".modal-close,.modal-cancel").forEach(b=>b.onclick=close);modal.onclick=e=>{if(e.target===modal)close();};modal.querySelector(".modal-submit").onclick=()=>{const value=Number(String(modal.querySelector("#modal-amount").value).replace(",","."));if(!Number.isFinite(value)||value<=0||value>initial){modal.querySelector("#modal-amount").focus();return;}close();onSubmit(value);};}
  function showConfirm(title,message,onConfirm,confirmLabel="Удалить"){
    const modal=document.createElement("div");modal.className="savora-modal-backdrop";modal.innerHTML='<section class="savora-modal"><div class="modal-spark">✦</div><h2>'+esc(title)+'</h2><p>'+esc(message)+'</p><div class="modal-actions"><button class="btn btn-secondary modal-cancel">Отмена</button><button class="btn btn-primary modal-yes">'+esc(confirmLabel)+'</button></div></section>';document.body.appendChild(modal);
    modal.querySelector(".modal-cancel").onclick=()=>modal.remove();modal.querySelector(".modal-yes").onclick=()=>{modal.remove();onConfirm();};
  }
  function showDayDetails(day){
    const data=SavoraStore.getData(), all=[...data.purchases.map(x=>({...x,type:"purchase",amount:Number(x.price||0)})),...data.savings.map(x=>({...x,type:"saving",amount:Number(x.amount||0)})),...data.purchases.flatMap(x=>(x.refundHistory||[]).map(r=>({...r,name:"Возврат: "+x.name,type:"saving",amount:Number(r.amount||0)})))];
    const items=all.filter(x=>new Date(x.createdAt).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"})===day);
    const modal=document.createElement("div");modal.className="savora-modal-backdrop";
    const rows=items.map(x=>'<div class="ledger-row"><span>'+esc(x.name)+'</span><b class="'+(x.type==="saving"?"green":"red")+'">'+(x.type==="saving"?"+":"−")+money(x.amount)+'</b></div>').join("");
    modal.innerHTML='<section class="savora-modal day-modal"><button class="modal-close">×</button><span class="plan-kicker">ДЕТАЛИ ДНЯ</span><h2>'+esc(day)+'</h2>'+(rows||'<p class="helper-text">Нет операций за этот день.</p>')+'<button class="btn btn-primary modal-ok">Закрыть</button></section>';
    document.body.appendChild(modal);modal.querySelectorAll(".modal-close,.modal-ok").forEach(b=>b.onclick=()=>modal.remove());modal.onclick=e=>{if(e.target===modal)modal.remove();};
  }

  function showDreamConfetti(){ 
    const layer=document.createElement("div");layer.className="dream-confetti";layer.setAttribute("aria-hidden","true");const colors=["#a43be0","#d68af4","#ffd166","#72d6b2","#ff8ca4","#ffffff"];for(let i=0;i<34;i++){const bit=document.createElement("i");bit.style.left=(Math.random()*100)+"%";bit.style.background=colors[i%colors.length];bit.style.setProperty("--fall", (2.2+Math.random()*1.8)+"s");bit.style.setProperty("--delay",(Math.random()*.7)+"s");bit.style.setProperty("--spin",(Math.random()*900-450)+"deg");layer.appendChild(bit);}document.body.appendChild(layer);setTimeout(()=>layer.remove(),4800);
  }
  function bindEvents() {
    app.querySelectorAll("[data-toggle-plan]").forEach(button=>button.addEventListener("click",()=>{
      const enabling=button.dataset.togglePlan==="plus";
      SavoraStore.update(data=>{data.settings.plan=enabling?"plus":"free";});
      render();
      showNotice(enabling?"PLUS включён для тестирования":"Возвращён бесплатный план",enabling?"Все функции PLUS теперь доступны бесплатно на этом устройстве. Оплата не производится.":"Ограничения FREE снова включены.");
    }));
    app.querySelectorAll("[data-achievement-title]").forEach(card=>{const open=()=>{const modal=document.createElement("div");modal.className="savora-modal-backdrop";modal.innerHTML='<section class="savora-modal achievement-modal"><button class="modal-close" type="button" aria-label="Закрыть">×</button><div class="modal-spark">✦</div><h2>'+card.dataset.achievementTitle+'</h2><p>'+card.dataset.achievementDescription+'</p></section>';document.body.appendChild(modal);const close=()=>modal.remove();modal.querySelector(".modal-close").onclick=close;modal.addEventListener("click",e=>{if(e.target===modal)close();});};card.addEventListener("click",open);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});});
    app.querySelectorAll("[data-claim-task]").forEach(button=>button.addEventListener("click",()=>{
      try{const reward=SavoraTasks.claim(button.dataset.claimTask);render();showNotice("Награда получена","Начислено "+reward+" SAVORA POINTS. Баллы доступны для тестирования игровой экономики.");}
      catch(error){showNotice("Не удалось получить награду",error.message);}
    }));
    const dateButton=document.getElementById("open-calendar"); if(dateButton){const hidden=document.getElementById("dream-deadline");if(hidden&&hidden.value)selectedDeadline=hidden.value;dateButton.addEventListener("click",openCalendar);}
    app.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>SavoraNavigation.setPage(b.dataset.page)));
    app.querySelectorAll("[data-spending-period]").forEach(b=>b.addEventListener("click",()=>{const y=window.scrollY||document.documentElement.scrollTop||0;spendingPeriod=b.dataset.spendingPeriod;render({preserveScroll:true});window.scrollTo({top:y,left:0,behavior:"instant"});}));
    app.querySelectorAll(".category-option[data-category]").forEach(b=>b.addEventListener("click",()=>{
      const key=b.dataset.category, form=b.closest("form");
      if(form && form.dataset.editId) { form.dataset.category=key; }
      else selectedCategory=key;
      selectedEmoji=(SavoraDreams.getCatalog()[key].items[0]||{}).avatar||(SavoraDreams.getCatalog()[key].items[0]||{}).emoji||"✨";
      app.querySelectorAll(".category-option[data-category]").forEach(x=>x.classList.toggle("selected",x.dataset.category===key));
      const carousel=document.getElementById("dream-carousel");
      if(carousel) carousel.innerHTML=SavoraDreams.getCatalog()[key].items.map(item=>'<button type="button" class="dream-option '+(selectedEmoji===(item.avatar||item.emoji)?'selected':'')+(item.plus&&SavoraStore.getData().settings.plan!=="plus"?' locked-option':'')+'" data-emoji="'+esc(item.avatar||item.emoji)+'" '+(item.plus?'data-plus-image="true"':'')+'>'+avatarMarkup(item.avatar||item.emoji)+'<span>'+esc(item.name)+'</span>'+(item.plus&&SavoraStore.getData().settings.plan!=="plus"?'<small>✦ PLUS · 🔒</small>':'')+'</button>').join("");
      bindDreamImageButtons();
    }));
    bindDreamImageButtons();
    const exportButton=document.getElementById("export-data");
    if(exportButton)exportButton.onclick=()=>{try{const blob=new Blob([SavoraStore.exportData()],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="savora-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);showNotice("Копия подготовлена","Файл резервной копии сохранён через браузер. Храни его в надёжном месте.");}catch(error){showNotice("Не удалось создать копию",error.message);}};
    const importButton=document.getElementById("import-data"),importFile=document.getElementById("import-data-file");
    if(importButton&&importFile){importButton.onclick=()=>importFile.click();importFile.onchange=()=>{const file=importFile.files&&importFile.files[0];if(!file)return;if(file.size>5*1024*1024){showNotice("Файл слишком большой","Размер резервной копии не должен превышать 5 МБ.");importFile.value="";return;}const reader=new FileReader();reader.onload=()=>{showConfirm("Восстановить данные?","Текущие записи будут заменены данными из выбранной копии. Перед заменой SAVORA сохранит резервную копию текущих данных.",()=>{try{SavoraStore.importData(String(reader.result||""));showNotice("Данные восстановлены","Резервная копия загружена. SAVORA обновит экран.");render();}catch(error){showNotice("Не удалось восстановить копию",error.message);}},"Восстановить");};reader.onerror=()=>showNotice("Ошибка чтения","Не удалось прочитать выбранный файл.");reader.readAsText(file);importFile.value="";};}
    const goalEdit=document.getElementById("edit-monthly-goal"),goalForm=document.getElementById("monthly-goal-form"); if(goalEdit&&goalForm)goalEdit.onclick=()=>{goalForm.hidden=!goalForm.hidden; if(!goalForm.hidden)document.getElementById("monthly-goal-input").focus();}; if(goalForm)goalForm.onsubmit=e=>{e.preventDefault();const amount=Number(String(new FormData(goalForm).get("goal")).replace(",","."));if(!Number.isFinite(amount)||amount<=0){showNotice("Некорректная сумма","Укажи цель больше нуля.");return;}try{SavoraStore.update(data=>{data.settings.monthlyGoal=amount;});render();}catch(err){showNotice("Не удалось сохранить цель",err.message);}};
    app.querySelectorAll("[data-open-dream]").forEach(b=>b.addEventListener("click",()=>{openedDreamId=b.dataset.openDream;SavoraNavigation.setPage("dreamDetail");const d=SavoraStore.getData().dreams.find(x=>x.id===openedDreamId);if(d&&Number(d.current)>=Number(d.target)&&Number(d.target)>0)setTimeout(showDreamConfetti,80);}));
    app.querySelectorAll("[data-edit-dream]").forEach(b=>b.addEventListener("click",()=>{editingDreamId=b.dataset.editDream;const d=SavoraStore.getData().dreams.find(x=>x.id===editingDreamId);if(d){selectedCategory=d.category;selectedEmoji=d.emoji;selectedDeadline=d.deadline;}SavoraNavigation.setPage("dreams");}));
    const cancelEdit=document.getElementById("cancel-edit");if(cancelEdit)cancelEdit.onclick=()=>{editingDreamId=null;render();};

    app.querySelectorAll("[data-history-day]").forEach(b=>b.addEventListener("click",()=>showDayDetails(b.dataset.historyDay)));
    const purchaseHistory=document.getElementById("purchase-history-scroll"),pageTopButton=document.getElementById("history-page-top");
    if(purchaseHistory&&pageTopButton){const syncArrow=()=>pageTopButton.classList.toggle("visible",purchaseHistory.scrollTop>220);purchaseHistory.addEventListener("scroll",syncArrow,{passive:true});syncArrow();pageTopButton.addEventListener("click",()=>{pageTopButton.classList.remove("visible");purchaseHistory.scrollTo({top:0,behavior:"smooth"});window.scrollTo({top:0,left:0,behavior:"smooth"});});}
    const purchase=document.getElementById("purchase-form");
    const purchaseCategory=document.getElementById("purchase-category"),marketplaceWrap=document.getElementById("purchase-marketplace-wrap");const categoryDescription=document.getElementById("purchase-category-description");if(categoryDescription)categoryDescription.textContent="Повседневные вещи и покупки для личных нужд";
    if(purchaseCategory&&marketplaceWrap){app.querySelectorAll("[data-purchase-category]").forEach(button=>button.addEventListener("click",()=>{if(button.dataset.purchaseCategory!=="ordinary"&&SavoraStore.getData().settings.plan!=="plus"){showNotice("Категория SAVORA PLUS","Эта категория доступна в PLUS. Включи тестовый PLUS на странице планов.");return;}purchaseCategory.value=button.dataset.purchaseCategory;app.querySelectorAll("[data-purchase-category]").forEach(option=>option.classList.toggle("active",option===button));marketplaceWrap.hidden=purchaseCategory.value!=="marketplace";const descriptions={ordinary:"Повседневные покупки, которые не подходят под другие категории",food:"Продукты питания, напитки, кафе и готовая еда",marketplace:"Заказы с торговых площадок и интернет-магазинов",transport:"Проезд, такси, топливо и обслуживание транспорта",services:"Связь, ремонт, доставка и другие услуги",subscriptions:"Регулярные платежи за цифровые сервисы и подписки",tobacco_alcohol:"Расходы на табачные изделия и алкоголь",beauty_care:"Косметика, уход за кожей и волосами, средства гигиены и салонные процедуры",health:"Лекарства, витамины, аптека и медицинские товары",sport_fitness:"Абонементы, тренировки, спортивный инвентарь и экипировка",clothing:"Одежда, обувь и аксессуары",home_life:"Товары для дома, бытовая химия, посуда и мелкий ремонт"};const description=document.getElementById("purchase-category-description");if(description)description.textContent=descriptions[purchaseCategory.value]||"";}));}
    const marketplacePicker=document.getElementById("open-marketplace-picker");if(marketplacePicker)marketplacePicker.onclick=()=>{const options=[{name:"Ozon",icon:"🟣"},{name:"Wildberries",icon:"🟪"},{name:"Яндекс Маркет",icon:"🟡"},{name:"Мегамаркет",icon:"🟢"},{name:"AliExpress",icon:"🟠"},{name:"Avito",icon:"🔵"},{name:"Lamoda",icon:"⚫"},{name:"Другая площадка",icon:"＋"}];const modal=document.createElement("div");modal.className="savora-modal-backdrop";modal.innerHTML='<section class="savora-modal marketplace-modal"><button class="modal-close" aria-label="Закрыть">×</button><div class="marketplace-modal-heading"><span class="marketplace-modal-icon">📦</span><div><h2>Где ты купил товар?</h2><p>Выбери маркетплейс или магазин</p></div></div><div class="marketplace-options">'+options.map(x=>'<button type="button" class="marketplace-choice" data-marketplace="'+esc(x.name)+'"><span class="marketplace-choice-icon">'+x.icon+'</span><span>'+esc(x.name)+'</span><span class="marketplace-choice-arrow">›</span></button>').join("")+'</div></section>';document.body.appendChild(modal);const close=()=>modal.remove();modal.querySelector(".modal-close").onclick=close;modal.onclick=e=>{if(e.target===modal)close();};modal.querySelectorAll(".marketplace-choice").forEach(b=>b.onclick=()=>{const name=b.dataset.marketplace;document.getElementById("purchase-marketplace").value=name;marketplacePicker.textContent=name;close();});};
    if(purchase)purchase.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(purchase),category=String(f.get("category")||"ordinary"),marketplace=category==="marketplace"?String(f.get("marketplace")||""):"";if(category==="marketplace"&&!marketplace){showNotice("Выбери площадку","Укажи маркетплейс или выбери «Другая площадка».");return;}try{if(SavoraPurchases.addPurchase(f.get("name"),String(f.get("price")).replace(",","."),marketplace,category))render();}catch(err){showNotice("Не удалось сохранить покупку",err.message);}});
    const saving=document.getElementById("saving-form");
    if(saving)saving.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(saving),name=String(f.get("name")||"").trim(),amount=Number(String(f.get("price")).replace(",","."));if(!name||!Number.isFinite(amount)||amount<=0){showNotice("Проверь данные","Укажи название товара и корректную сумму.");return;}showConfirm("Подтверди отказ","Ты действительно решил не покупать «"+name+"» и сохранить "+money(amount)+"?",()=>{try{if(SavoraPurchases.refusePurchase(name,amount))render();}catch(err){showNotice("Не удалось сохранить отказ",err.message);}},"Подтвердить");});
    const dream=document.getElementById("dream-form");
    if(dream)dream.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(dream),category=dream.dataset.category||selectedCategory;if(!dream.dataset.editId&&SavoraStore.getData().settings.plan!=="plus"&&SavoraStore.getData().dreams.filter(item=>Number(item.current||0)<Number(item.target||0)).length>=2){showNotice("Лимит бесплатного плана","Можно создать до 2 активных мечт. В PLUS лимит снимается.");return;}try{if(dream.dataset.editId){SavoraDreams.updateDream(dream.dataset.editId,{name:f.get("name"),category, target:Number(String(f.get("target")).replace(",",".")),deadline:f.get("deadline"),emoji:selectedEmoji});editingDreamId=null;openedDreamId=dream.dataset.editId;SavoraNavigation.setPage("dreamDetail");}else{SavoraDreams.addDream(f.get("name"),category,Number(f.get("target")),f.get("deadline"),selectedEmoji);selectedEmoji=(SavoraDreams.getCatalog()[category].items[0]||{}).avatar||(SavoraDreams.getCatalog()[category].items[0]||{}).emoji;selectedDeadline="";render();}}catch(err){showNotice("Не получилось сохранить",err.message);}});
    app.querySelectorAll(".dream-money-form").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();try{SavoraDreams.addMoney(form.dataset.dreamId,new FormData(form).get("amount"));render();}catch(err){alert(err.message);}}));
    app.querySelectorAll("[data-delete-dream]").forEach(b=>b.addEventListener("click",()=>{showConfirm("Удалить мечту?","История её пополнений тоже будет удалена.",()=>{SavoraDreams.deleteDream(b.dataset.deleteDream);openedDreamId=null;SavoraNavigation.setPage("dreams");});}));
    app.querySelectorAll("[data-refund-purchase]").forEach(b=>b.addEventListener("click",()=>{const left=Number(b.dataset.refundLeft);showAmountModal("Оформить возврат","Сколько денег вернули? Максимум: "+money(left),left,amount=>{try{SavoraStore.refundPurchase(b.dataset.refundPurchase,amount);showNotice("Возврат учтён","Сумма добавлена в экономию и историю операций.");render();}catch(err){showNotice("Не удалось оформить возврат",err.message);}});}));
    app.querySelectorAll("[data-delete-purchase]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Удалить эту покупку?")){try{SavoraStore.deletePurchase(b.dataset.deletePurchase);render();}catch(err){showNotice("Не удалось удалить запись",err.message);}}}));
  }
  document.addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(b&&b.dataset.page==="plans")SavoraNavigation.setPage("plans");});
  window.addEventListener("savora:navigate",render);
  if(SavoraNavigation.getPage()==="statistics")SavoraTasks.recordReview();
  render();
})();