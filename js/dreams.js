(function () {
  const catalog = {
    travel: {
      title: "Путешествия",
      emoji: "✈️",
      items: [
        { name: "Самолёт", emoji: "✈️" },
        { name: "Море", emoji: "🏝️" },
        { name: "Круиз", emoji: "🛳️" },
        { name: "Горы", emoji: "🏔️" }
      ]
    },
    transport: {
      title: "Транспорт",
      emoji: "🚗",
      items: [
        { name: "Автомобиль", emoji: "🚗" },
        { name: "Мотоцикл", emoji: "🏍️" },
        { name: "Велосипед", emoji: "🚲" },
        { name: "Лодка", emoji: "🚤" }
      ]
    },
    technology: {
      title: "Технологии",
      emoji: "💻",
      items: [
        { name: "Смартфон", emoji: "📱" },
        { name: "Ноутбук", emoji: "💻" },
        { name: "Наушники", emoji: "🎧" },
        { name: "Камера", emoji: "📷" }
      ]
    },
    accessories: {
      title: "Аксессуары",
      emoji: "👜",
      items: [
        { name: "Сумка", emoji: "👜" },
        { name: "Часы", emoji: "⌚" },
        { name: "Украшение", emoji: "💍" },
        { name: "Очки", emoji: "🕶️" }
      ]
    },
    home: {
      title: "Для дома",
      emoji: "🏡",
      items: [
        { name: "Мебель", emoji: "🛋️" },
        { name: "Интерьер", emoji: "🪴" },
        { name: "Кухня", emoji: "🍽️" },
        { name: "Дом мечты", emoji: "🏡" }
      ]
    },
    recreation: {
      title: "Отдых",
      emoji: "🎮",
      items: [
        { name: "Игры", emoji: "🎮" },
        { name: "Спорт", emoji: "⚽" },
        { name: "Музыка", emoji: "🎸" },
        { name: "Хобби", emoji: "🎨" }
      ]
    }
  };

  function getCatalog() {
    return catalog;
  }

  function calculateDaily(target, current, deadline) {
    const remaining = Math.max(0, Number(target) - Number(current));
    const days = Math.max(
      1,
      Math.ceil((new Date(deadline) - new Date()) / 86400000)
    );
    return Math.ceil(remaining / days);
  }

  function addDream(name, target, deadline, category, emoji) {
    const value = Number(target);
    if (!name.trim() || !Number.isFinite(value) || value <= 0) {
      throw new Error("Проверь название и сумму мечты");
    }

    if (!deadline || new Date(deadline) <= new Date()) {
      throw new Error("Выбери будущую дату");
    }

    SavoraStore.update(data => {
      if (data.settings.plan !== "plus" && data.dreams.length >= 3) {
        throw new Error("В бесплатной версии можно создать до 3 активных мечт");
      }

      data.dreams.unshift({
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        name: name.trim(),
        target: value,
        current: 0,
        deadline,
        category: category || "other",
        emoji: emoji || "✨",
        createdAt: new Date().toISOString()
      });
    });
  }

  function addMoney(id, amount) {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error("Введи корректную сумму");
    }

    SavoraStore.update(data => {
      const dream = data.dreams.find(item => item.id === id);
      if (!dream) throw new Error("Мечта не найдена");
      dream.current = Math.min(
        Number(dream.target),
        Number(dream.current || 0) + value
      );
    });
  }

  function deleteDream(id) {
    SavoraStore.update(data => {
      data.dreams = data.dreams.filter(item => item.id !== id);
    });
  }

  window.SavoraDreams = {
    getCatalog,
    calculateDaily,
    addDream,
    addMoney,
    deleteDream
  };
})();
