(function () {
  function addDream(name, category, price, deadline) {
    if (!name.trim() || price <= 0 || !deadline) {
      alert("Заполни название, стоимость и срок.");
      return false;
    }

    if (new Date(deadline) <= new Date()) {
      alert("Выбери будущую дату.");
      return false;
    }

    SavoraStore.addDream({
      name: name.trim(),
      category,
      price: Number(price),
      deadline
    });

    return true;
  }

  function calculateDaily(dream) {
    const remaining = Math.max(
      0,
      Number(dream.price) - Number(dream.saved || 0)
    );

    const days = Math.max(
      1,
      Math.ceil((new Date(dream.deadline) - new Date()) / 86400000)
    );

    return Math.ceil(remaining / days);
  }

  function addMoney(id, amount) {
    if (amount <= 0) {
      alert("Введи сумму больше нуля.");
      return false;
    }

    const dream = SavoraStore.getData().dreams
      .find(item => item.id === id);

    if (!dream) return false;

    SavoraStore.updateDream(id, {
      saved: Number(dream.saved || 0) + Number(amount)
    });

    return true;
  }

  window.SavoraDreams = {
    addDream,
    calculateDaily,
    addMoney
  };
})();
