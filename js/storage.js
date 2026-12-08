(function () {
  const KEY = "savora_data_v1";
  const initialData = {
    purchases: [], savings: [], dreams: [],
    settings: { monthlyGoal: 10000, currency: "₽", plan: "free" }
  };
  const makeId = () => (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID() : "sv-" + Date.now() + "-" + Math.random().toString(16).slice(2);

  function load() {
    try {
      const saved = localStorage.getItem(KEY);
      if (!saved) return JSON.parse(JSON.stringify(initialData));
      const data = JSON.parse(saved);
      return {
        ...initialData, ...data,
        settings: { ...initialData.settings, ...(data.settings || {}) },
        purchases: Array.isArray(data.purchases) ? data.purchases : [],
        savings: Array.isArray(data.savings) ? data.savings : [],
        dreams: Array.isArray(data.dreams) ? data.dreams.map(d => ({
          ...d,
          target: Number(d.target ?? d.price ?? 0),
          current: Number(d.current ?? d.saved ?? 0),
          category: d.category || "other",
          emoji: d.emoji || "✨",
          history: Array.isArray(d.history) ? d.history : []
        })) : []
      };
    } catch (error) {
      console.error("SAVORA storage error:", error);
      return JSON.parse(JSON.stringify(initialData));
    }
  }

  let data = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (error) { console.error("SAVORA save error:", error); }
  }
  function update(callback) {
    callback(data);
    save();
    return data;
  }
  function addPurchase(purchase) {
    data.purchases.unshift({ id: makeId(), createdAt: new Date().toISOString(), ...purchase });
    save();
  }
  function addSaving(saving) {
    data.savings.unshift({ id: makeId(), createdAt: new Date().toISOString(), ...saving });
    save();
  }
  function addDream(dream) {
    data.dreams.unshift({ id: makeId(), createdAt: new Date().toISOString(), current: 0, history: [], ...dream });
    save();
  }
  function updateDream(id, changes) {
    const dream = data.dreams.find(item => item.id === id);
    if (!dream) return false;
    Object.assign(dream, changes, { id: dream.id, current: dream.current, history: dream.history || [], createdAt: dream.createdAt });
    save(); return true;
  }
  function deleteDream(id) { data.dreams = data.dreams.filter(d => d.id !== id); save(); }
  function deletePurchase(id) { data.purchases = data.purchases.filter(p => p.id !== id); save(); }
  function getCurrency() { return data.settings.currency || "₽"; }

  window.SavoraStore = { getData: () => data, update, addPurchase, addSaving, addDream, updateDream, deleteDream, deletePurchase, getCurrency };
})();