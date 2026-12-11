(function () {
  const catalog = {
    travel: { title: "Путешествия", emoji: "✈️", items: [
      {name:"Самолёт",emoji:"✈️"},{name:"Море",emoji:"🏝️"},{name:"Горы",emoji:"🏔️"},{name:"Лес",emoji:"🌲"},
      {name:"Музей",emoji:"🏛️",plus:true},{name:"Озеро",emoji:"🏞️",plus:true},{name:"Кемпинг",emoji:"⛺",plus:true},{name:"Путешествия",emoji:"🚙",avatar:"avatar:travel-sunset-car",plus:true},{name:"Круиз",emoji:"🛳️",plus:true},{name:"Северное сияние",emoji:"🌌",plus:true}
    ] },
    transport: { title: "Транспорт", emoji: "🚗", items: [
      {name:"Автомобиль",emoji:"🚗"},{name:"Велосипед",emoji:"🚲"},{name:"Лодка",emoji:"🚤"},{name:"Электросамокат",emoji:"🛴",plus:true},
      {name:"Tesla Model S",emoji:"🚘",avatar:"avatar:tesla-model-s",plus:true},{name:"Спорткар",emoji:"🏎️",plus:true},{name:"Кроссовер",emoji:"🚙",avatar:"avatar:crossover-coupe",plus:true},{name:"Кемпер",emoji:"🚐",plus:true},{name:"Моторная яхта",emoji:"🛥️",plus:true}
    ] },
    technology: { title: "Технологии", emoji: "💻", items: [
      {name:"Смартфон",emoji:"📱"},{name:"Ноутбук",emoji:"💻"},{name:"Смарт-часы",emoji:"⌚",avatar:"avatar:smartwatch"},{name:"Планшет",emoji:"📲",avatar:"avatar:tablet"},
      {name:"Наушники",emoji:"🎧",avatar:"avatar:wireless-earbuds-case",plus:true},{name:"Компьютер",emoji:"🖥️",avatar:"avatar:gaming-pc-case",plus:true},{name:"Телевизор",emoji:"📺",avatar:"avatar:modern-tv",plus:true},{name:"Видеокарта",emoji:"🖥️",avatar:"avatar:rtx-graphics-card",plus:true},{name:"Консоль",emoji:"🎮",avatar:"avatar:white-console",plus:true},{name:"Современный кинотеатр",emoji:"🎞️",plus:true},{name:"VR-шлем",emoji:"🥽",avatar:"avatar:vr-headset",plus:true}
    ] },
    accessories: { title: "Аксессуары", emoji: "👜", items: [
      {name:"Рюкзак",emoji:"🎒"},{name:"Очки",emoji:"🕶️"},{name:"Чемодан",emoji:"🧳"},{name:"Спортивный костюм",emoji:"👕",avatar:"avatar:tracksuit"},
      {name:"Пальто",emoji:"🧥",plus:true},{name:"Сумка",emoji:"👜",avatar:"avatar:savora-bag",plus:true},{name:"Кольцо",emoji:"💍",plus:true},{name:"Украшение",emoji:"📿",avatar:"avatar:gold-necklace",plus:true}
    ] },
    home: { title: "Для дома", emoji: "🏡", items: [
      {name:"Мебель",emoji:"🛋️"},{name:"Интерьер",emoji:"🪴"},{name:"Кухня",emoji:"🍽️"},{name:"Компьютерное кресло",emoji:"🪑",avatar:"avatar:gaming-chair",plus:true},{name:"Дом мечты",emoji:"🏡",plus:true},{name:"Сад",emoji:"🌳",plus:true}
    ] },
    pets: { title: "Питомцы", emoji: "🐾", items: [
      {name:"Кошка",emoji:"🐈"},{name:"Собака",emoji:"🐕"},{name:"Кролик",emoji:"🐇"},{name:"Попугай",emoji:"🦜"},{name:"Аквариум",emoji:"🐠",plus:true},{name:"Породистая кошка",emoji:"🐈",plus:true},{name:"Породистая собака",emoji:"🐕",plus:true},{name:"Экзотический питомец",emoji:"🦎",plus:true}
    ] },
    recreation: { title: "Хобби", emoji: "🎨", items: [
      {name:"Игры",emoji:"🎮"},{name:"Спорт",emoji:"⚽"},{name:"Музыка",emoji:"🎸"},{name:"Концерт",emoji:"🎤",plus:true},
      {name:"Настольные занятия",emoji:"🧩",plus:true},{name:"Воздушный шар",emoji:"🎈",avatar:"avatar:hot-air-balloon",plus:true},{name:"Барабаны",emoji:"🥁",avatar:"avatar:electronic-drums",plus:true},{name:"Пианино",emoji:"🎹",plus:true},{name:"Живопись",emoji:"🎨",plus:true},{name:"Рыбалка",emoji:"🎣",plus:true}
    ] }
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
      if (data.settings.plan !== "plus" && data.dreams.filter(dream => Number(dream.current || 0) < Number(dream.target || 0)).length >= 2) throw new Error("В бесплатной версии можно создать до 2 активных мечт. Подключи PLUS, чтобы создавать больше.");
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