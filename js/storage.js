(function () {
  const KEY = "savora_data_v1";
  const BACKUP_KEY = "savora_data_backup_v1";
  const RECOVERY_KEY = "savora_recovery_copy_v1";
  const initialData = {
    purchases: [], savings: [], dreams: [],
    settings: { monthlyGoal: 10000, currency: "₽", plan: "free" }
  };
  let recoveryStatus = "ok";
  const makeId = () => (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID() : "sv-" + Date.now() + "-" + Math.random().toString(16).slice(2);

  function normalizeData(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Файл не похож на резервную копию SAVORA.");
    const normalized = {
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
    if (!Number.isFinite(Number(normalized.settings.monthlyGoal)) || Number(normalized.settings.monthlyGoal) <= 0) normalized.settings.monthlyGoal = 10000;
    normalized.purchases = normalized.purchases.filter(x => x && typeof x === "object");
    normalized.savings = normalized.savings.filter(x => x && typeof x === "object");
    return normalized;
  }

  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (error) { recoveryStatus = "unavailable"; return structuredCloneSafe(initialData); }
    if (!raw) return structuredCloneSafe(initialData);
    try { return normalizeData(JSON.parse(raw)); }
    catch (error) {
      recoveryStatus = "recovered";
      try {
        const backup = localStorage.getItem(BACKUP_KEY);
        if (backup) {
          const restored = normalizeData(JSON.parse(backup));
          localStorage.setItem(KEY, JSON.stringify(restored));
          return restored;
        }
        localStorage.setItem(RECOVERY_KEY, raw);
      } catch (backupError) {
        console.error("SAVORA recovery error:", backupError);
      }
      return structuredCloneSafe(initialData);
    }
  }

  function structuredCloneSafe(value) { return JSON.parse(JSON.stringify(value)); }
  let data = load();

  function save() {
    try {
      const previous = localStorage.getItem(KEY);
      if (previous) {
        try { normalizeData(JSON.parse(previous)); localStorage.setItem(BACKUP_KEY, previous); }
        catch (ignored) { /* Never replace a known-good backup with damaged data. */ }
      }
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("SAVORA save error:", error);
      recoveryStatus = "save-error";
      return false;
    }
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
  function exportData() { return JSON.stringify({ ...structuredCloneSafe(data), exportedAt: new Date().toISOString(), app: "SAVORA", schemaVersion: 1 }, null, 2); }
  function importData(raw) {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    const imported = normalizeData(parsed);
    const previous = JSON.stringify(data);
    try {
      if (previous) localStorage.setItem(BACKUP_KEY, previous);
      localStorage.setItem(KEY, JSON.stringify(imported));
      data = imported;
      recoveryStatus = "ok";
      return true;
    } catch (error) {
      recoveryStatus = "save-error";
      throw new Error("Не удалось сохранить резервную копию. Проверь свободное место в браузере.");
    }
  }

  window.SavoraStore = { getData: () => data, update, addPurchase, addSaving, addDream, updateDream, deleteDream, deletePurchase, getCurrency, exportData, importData, getRecoveryStatus: () => recoveryStatus };
})();
