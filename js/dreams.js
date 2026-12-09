(function () {
  const catalog = {
    travel: { title: "Путешествия", emoji: "✈️", items: [{name:"Самолёт",emoji:"✈️"},{name:"Море",emoji:"🏝️"},{name:"Круиз",emoji:"🛳️"},{name:"Горы",emoji:"🏔️"},{name:"Европа",emoji:"🏛️"},{name:"Северное сияние",emoji:"🌌"},{name:"Пляжная вилла",emoji:"🏖️"},{name:"Япония",emoji:"🗾"},{name:"Париж",emoji:"🗼"},{name:"Сафари",emoji:"🦒"},{name:"Премиум-курорт",emoji:"🏝️",plus:true},{name:"Вилла у океана",emoji:"🏡",plus:true},{name:"Экспедиция в Арктику",emoji:"🧊",plus:true},{name:"Сафари-лодж",emoji:"🦓",plus:true},{name:"Яхтенное путешествие",emoji:"⛵",plus:true},{name:"Горнолыжный курорт",emoji:"🎿",plus:true}] },
    transport: { title: "Транспорт", emoji: "🚗", items: [{name:"Автомобиль",emoji:"🚗"},{name:"Мотоцикл",emoji:"🏍️"},{name:"Велосипед",emoji:"🚲"},{name:"Лодка",emoji:"🚤"},{name:"Электромобиль",emoji:"🚙"},{name:"Скутер",emoji:"🛵"},{name:"Кемпер",emoji:"🚐"},{name:"Спорткар",emoji:"🏎️",plus:true},{name:"Внедорожник",emoji:"🚙",plus:true},{name:"Кабриолет",emoji:"🚘",plus:true},{name:"Моторная яхта",emoji:"🛥️",plus:true},{name:"Туристический мотоцикл",emoji:"🏍️",plus:true},{name:"Электрокар",emoji:"🔋",plus:true}] },
    technology: { title: "Технологии", emoji: "💻", items: [{name:"Смартфон",emoji:"📱"},{name:"Ноутбук",emoji:"💻"},{name:"Наушники",emoji:"🎧"},{name:"Камера",emoji:"📷"},{name:"Планшет",emoji:"📲"},{name:"Игровой ПК",emoji:"🖥️"},{name:"Умные часы",emoji:"⌚"},{name:"Домашний кинотеатр",emoji:"📽️",plus:true},{name:"Профессиональная камера",emoji:"📸",plus:true},{name:"Игровая консоль",emoji:"🎮",plus:true},{name:"VR-система",emoji:"🥽",plus:true},{name:"Студийный компьютер",emoji:"🖥️",plus:true},{name:"Музыкальная студия",emoji:"🎹",plus:true}] },
    accessories: { title: "Аксессуары", emoji: "👜", items: [{name:"Сумка",emoji:"👜"},{name:"Часы",emoji:"⌚"},{name:"Украшение",emoji:"💍"},{name:"Очки",emoji:"🕶️"},{name:"Рюкзак",emoji:"🎒"},{name:"Кольцо",emoji:"💍"},{name:"Чемодан",emoji:"🧳"},{name:"Дизайнерская сумка",emoji:"👜",plus:true},{name:"Ювелирный комплект",emoji:"💎",plus:true},{name:"Механические часы",emoji:"⌚",plus:true},{name:"Кожаный портфель",emoji:"💼",plus:true},{name:"Премиальные очки",emoji:"🕶️",plus:true},{name:"Дорожный набор",emoji:"🧳",plus:true}] },
    home: { title: "Для дома", emoji: "🏡", items: [{name:"Мебель",emoji:"🛋️"},{name:"Интерьер",emoji:"🪴"},{name:"Кухня",emoji:"🍽️"},{name:"Дом мечты",emoji:"🏡"},{name:"Квартира",emoji:"🏢"},{name:"Сад",emoji:"🌳"},{name:"Рабочее место",emoji:"🪑"},{name:"Загородный дом",emoji:"🏡",plus:true},{name:"Дом у озера",emoji:"🏞️",plus:true},{name:"Дизайнерская кухня",emoji:"🍳",plus:true},{name:"Домашний спа",emoji:"🛁",plus:true},{name:"Сад с беседкой",emoji:"🌷",plus:true},{name:"Умный дом",emoji:"🏠",plus:true}] },
    recreation: { title: "Отдых", emoji: "🎮", items: [{name:"Игры",emoji:"🎮"},{name:"Спорт",emoji:"⚽"},{name:"Музыка",emoji:"🎸"},{name:"Хобби",emoji:"🎨"},{name:"Концерт",emoji:"🎤"},{name:"Фитнес",emoji:"🏋️"},{name:"Фотография",emoji:"📸"},{name:"Премиум-игровая зона",emoji:"🎮",plus:true},{name:"Музыкальная сцена",emoji:"🎤",plus:true},{name:"Горнолыжный отдых",emoji:"🎿",plus:true},{name:"Полет на воздушном шаре",emoji:"🎈",plus:true},{name:"Дайвинг",emoji:"🤿",plus:true},{name:"Гоночный симулятор",emoji:"🏁",plus:true}] }
  };
  function isValidFutureDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T23:59:59");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && date > new Date();
  }
  function calculateDaily(target, current, deadline) {
    const remaining = Math.max(0, Number(target) - Number(current));
    const days = Math.max(1, Math.ceil((new Date(deadline + "T23:59:59") - new Date()) / 86400000));
    return Math.ceil(remaining / days);
  }
  function addDream(name, category, target, deadline, emoji) {
    const value = Number(String(target).replace(",", "."));
    if (!String(name || "").trim() || !Number.isFinite(value) || value <= 0) throw new Error("Проверь название и сумму мечты.");
    if (!isValidFutureDate(deadline)) throw new Error("Выбери корректную будущую дату.");
    SavoraStore.update(data => {
      if (data.settings.plan !== "plus" && data.dreams.filter(dream => Number(dream.current || 0) < Number(dream.target || 0)).length >= 3) throw new Error("В бесплатной версии можно создать до 3 активных мечт.");
      data.dreams.unshift({ id: "dream-" + Date.now(), name: name.trim(), target: value, current: 0, deadline, category: category || "other", emoji: emoji || "✨", createdAt: new Date().toISOString() });
    });
    return true;
  }
  function updateDream(id, changes) {
    const allowed = {};
    ["name","category","emoji","target","deadline"].forEach(key => { if (changes[key] !== undefined) allowed[key] = changes[key]; });
    if (allowed.name !== undefined && !String(allowed.name).trim()) throw new Error("Название не может быть пустым.");
    if (allowed.target !== undefined && (!Number.isFinite(Number(String(allowed.target).replace(",", "."))) || Number(String(allowed.target).replace(",", ".")) <= 0)) throw new Error("Проверь целевую сумму.");
    if (allowed.target !== undefined) allowed.target = Number(String(allowed.target).replace(",", "."));
    if (allowed.deadline !== undefined && !isValidFutureDate(allowed.deadline)) throw new Error("Выбери корректную будущую дату.");
    if (!SavoraStore.updateDream(id, allowed)) throw new Error("Мечта не найдена.");
    return true;
  }
  function addMoney(id, amount) {
    const value = Number(String(amount).replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) throw new Error("Введи корректную сумму.");
    SavoraStore.update(data => {
      const dream = data.dreams.find(item => item.id === id);
      if (!dream) throw new Error("Мечта не найдена.");
      const added = Math.min(value, Math.max(0, Number(dream.target) - Number(dream.current || 0)));
      if (added <= 0) throw new Error("Цель уже накоплена.");
      dream.current = Number(dream.current || 0) + added;
      dream.history = Array.isArray(dream.history) ? dream.history : [];
      dream.history.unshift({ id: "deposit-" + Date.now(), amount: added, createdAt: new Date().toISOString(), type: "deposit" });
    });
    return true;
  }
  function deleteDream(id) { SavoraStore.deleteDream(id); return true; }
  window.SavoraDreams = { getCatalog: () => catalog, calculateDaily, addDream, updateDream, addMoney, deleteDream };
})();