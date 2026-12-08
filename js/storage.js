(function () {
  const KEY = "savora_data_v1";

  const initialData = {
    purchases: [],
    savings: [],
    dreams: [],
    settings: {
      monthlyGoal: 10000,
      currency: "₽"
    }
  };

  function load() {
    try {
      const saved = localStorage.getItem(KEY);
      if (!saved) return structuredClone(initialData);

      const data = JSON.parse(saved);

      return {
        ...initialData,
        ...data,
        purchases: Array.isArray(data.purchases) ? data.purchases : [],
        savings: Array.isArray(data.savings) ? data.savings : [],
        dreams: Array.isArray(data.dreams) ? data.dreams : []
      };
    } catch (error) {
      console.error("SAVORA storage error:", error);
      return structuredClone(initialData);
    }
  }

  let data = load();

  function save() {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function getData() {
    return data;
  }

  function addPurchase(purchase) {
    data.purchases.unshift({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...purchase
    });
    save();
  }

  function addSaving(saving) {
    data.savings.unshift({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...saving
    });
    save();
  }

  function addDream(dream) {
    data.dreams.unshift({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      saved: 0,
      ...dream
    });
    save();
  }

  function updateDream(id, updates) {
    const dream = data.dreams.find(item => item.id === id);
    if (!dream) return;

    Object.assign(dream, updates);
    save();
  }

  function deleteDream(id) {
    data.dreams = data.dreams.filter(item => item.id !== id);
    save();
  }

  function deletePurchase(id) {
    data.purchases = data.purchases.filter(item => item.id !== id);
    save();
  }

  function getCurrency() {
    return data.settings.currency || "₽";
  }

  window.SavoraStore = {
    getData,
    addPurchase,
    addSaving,
    addDream,
    updateDream,
    deleteDream,
    deletePurchase,
    getCurrency
  };
})();
