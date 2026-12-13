(function () {
  const KEY = "savora_data_v1";
  const BACKUP_KEY = "savora_data_backup_v1";
  const RECOVERY_KEY = "savora_recovery_copy_v1";
  const initialData = {
    purchases: [], savings: [], dreams: [],
    settings: { monthlyGoal: 10000, currency: "₽", plan: "free" },
    points: { lifetimeEarned: 0, balance: 0, ledger: [], claimed: [] }
  };
  let recoveryStatus = "ok";
  const makeId = () => (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID() : "sv-" + Date.now() + "-" + Math.random().toString(16).slice(2);

  function normalizeData(data, strict = false) {
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Файл не похож на резервную копию SAVORA.");
    if (strict) {
      if (data.app !== "SAVORA" || data.schemaVersion !== 1) throw new Error("Это не поддерживаемая резервная копия SAVORA.");
      for (const key of ["purchases", "savings", "dreams"]) {
        if (!Array.isArray(data[key])) throw new Error("В резервной копии отсутствует раздел «" + key + "».");
      }
      if (!data.settings || typeof data.settings !== "object" || Array.isArray(data.settings)) throw new Error("В резервной копии отсутствуют настройки.");
    }
    for (const key of ["purchases", "savings", "dreams"]) {
      if (data[key] !== undefined && !Array.isArray(data[key])) throw new Error("Повреждён раздел данных: " + key + ".");
    }
    const settings = { ...initialData.settings, ...(data.settings || {}) };
    if (!Number.isFinite(Number(settings.monthlyGoal)) || Number(settings.monthlyGoal) <= 0) settings.monthlyGoal = 10000;
    if (typeof settings.currency !== "string" || !settings.currency.trim()) settings.currency = "₽";
    if (!["free", "plus"].includes(settings.plan)) settings.plan = "free";

    const safeId = value => typeof value === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(value) ? value : makeId();
    const safeDate = value => typeof value === "string" && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : new Date().toISOString();
    const safeDeadline = value => {
      if (typeof value !== "string" || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return "";
      const date = new Date(value + "T12:00:00Z");
      return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : "";
    };
    const purchases = (Array.isArray(data.purchases) ? data.purchases : []).filter(item =>
      item && typeof item === "object" && typeof item.name === "string" && item.name.trim() &&
      Number.isFinite(Number(item.price)) && Number(item.price) > 0
    ).map(item => ({ ...item, id: safeId(item.id), createdAt: safeDate(item.createdAt), name: item.name.trim(), price: Number(item.price), category: ["ordinary", "food", "marketplace", "transport", "services", "subscriptions", "tobacco_alcohol", "beauty_care", "health", "sport_fitness", "clothing", "home_life"].includes(item.category) ? item.category : (item.marketplace ? "marketplace" : "ordinary"), marketplace: typeof item.marketplace === "string" && item.marketplace.length <= 40 ? item.marketplace : "", refundHistory: (Array.isArray(item.refundHistory) ? item.refundHistory : []).filter(refund => refund && Number.isFinite(Number(refund.amount)) && Number(refund.amount) > 0 && Number(refund.amount) <= Number(item.price)).map(refund => ({ id: safeId(refund.id), createdAt: safeDate(refund.createdAt), amount: Number(refund.amount), note: typeof refund.note === "string" ? refund.note.slice(0, 120) : "" })) }));

    const savings = (Array.isArray(data.savings) ? data.savings : []).filter(item =>
      item && typeof item === "object" && typeof item.name === "string" && item.name.trim() &&
      Number.isFinite(Number(item.amount)) && Number(item.amount) > 0
    ).map(item => ({ ...item, id: safeId(item.id), createdAt: safeDate(item.createdAt), name: item.name.trim(), amount: Number(item.amount) }));

    const dreams = (Array.isArray(data.dreams) ? data.dreams : []).filter(item =>
      item && typeof item === "object" && typeof item.name === "string" && item.name.trim() &&
      Number.isFinite(Number(item.target ?? item.price)) && Number(item.target ?? item.price) > 0
    ).map(dream => {
      const target = Number(dream.target ?? dream.price);
      const current = Math.min(target, Math.max(0, Number(dream.current ?? dream.saved ?? 0) || 0));
      const history = (Array.isArray(dream.history) ? dream.history : []).filter(entry =>
        entry && typeof entry === "object" && Number.isFinite(Number(entry.amount)) && Number(entry.amount) > 0
      ).map(entry => ({ ...entry, id: safeId(entry.id), createdAt: safeDate(entry.createdAt), amount: Number(entry.amount) }));
      const categories = ["travel", "transport", "technology", "accessories", "home", "recreation", "pets", "other"];
      const deadline = safeDeadline(dream.deadline);
      return { ...dream, id: safeId(dream.id), createdAt: safeDate(dream.createdAt), name: dream.name.trim(), target, current, deadline, category: categories.includes(dream.category) ? dream.category : "other", emoji: typeof dream.emoji === "string" && dream.emoji.length <= 64 ? dream.emoji : "✨", history };
    });

    const rawPoints = data.points && typeof data.points === "object" ? data.points : {};
    const ledger = (Array.isArray(rawPoints.ledger) ? rawPoints.ledger : []).filter(item => item && typeof item === "object" && Number.isFinite(Number(item.amount)) && Number(item.amount) > 0).map(item => ({ ...item, amount: Number(item.amount), createdAt: safeDate(item.createdAt), type: item.type === "spend" ? "spend" : "earn" }));
    const points = {
      lifetimeEarned: Math.max(0, Number(rawPoints.lifetimeEarned) || 0),
      balance: Math.max(0, Number(rawPoints.balance) || 0),
      ledger,
      claimed: [...new Set((Array.isArray(rawPoints.claimed) ? rawPoints.claimed : []).filter(item => typeof item === "string" && item.length <= 100))],
      reviewDays: [...new Set((Array.isArray(rawPoints.reviewDays) ? rawPoints.reviewDays : []).filter(item => typeof item === "string" && /^\\d{4}-\\d{2}-\\d{2}$/.test(item)))].slice(-90)
    };
    return { ...initialData, ...data, settings, purchases, savings, dreams, points };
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
      } catch (backupError) {
        console.error("SAVORA backup recovery error:", backupError);
      }
      try { localStorage.setItem(RECOVERY_KEY, raw); }
      catch (copyError) { console.error("SAVORA recovery copy error:", copyError); }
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
    const previous = structuredCloneSafe(data);
    try {
      callback(data);
      if (!save()) throw new Error("Не удалось сохранить изменения. Проверь свободное место в браузере.");
      return data;
    } catch (error) {
      data = previous;
      throw error;
    }
  }
  function normalizeMarketplace(value) {
    const key = String(value || "").trim().toLowerCase();
    if (["ozon", "озон"].includes(key)) return "Ozon";
    if (["wildberries", "wb", "вайлдберриз"].includes(key)) return "Wildberries";
    if (["yandex", "яндекс маркет", "yandex market"].includes(key)) return "Яндекс Маркет";
    if (["other", "другой", "другая площадка / магазин", "другой маркетплейс"].includes(key)) return "Другие покупки";
    return String(value || "").trim().slice(0, 40) || "Без площадки";
  }
  function addPurchase(purchase) { const normalized = { ...purchase, category: ["ordinary", "food", "marketplace", "transport", "services", "subscriptions", "tobacco_alcohol", "beauty_care", "health", "sport_fitness", "clothing", "home_life"].includes(purchase.category) ? purchase.category : (purchase.marketplace ? "marketplace" : "ordinary"), marketplace: normalizeMarketplace(purchase.marketplace) }; update(current => current.purchases.unshift({ id: makeId(), createdAt: new Date().toISOString(), ...normalized })); return true; }
  function addSaving(saving) { update(current => current.savings.unshift({ id: makeId(), createdAt: new Date().toISOString(), ...saving })); return true; }
  function addDream(dream) { update(current => current.dreams.unshift({ id: makeId(), createdAt: new Date().toISOString(), current: 0, history: [], ...dream })); return true; }
  function updateDream(id, changes) {
    const dream = data.dreams.find(item => item.id === id);
    if (!dream) return false;
    update(current => {
      const item = current.dreams.find(entry => entry.id === id);
      Object.assign(item, changes, { id: item.id, current: item.current, history: item.history || [], createdAt: item.createdAt });
    });
    return true;
  }
  function deleteDream(id) { update(current => { current.dreams = current.dreams.filter(d => d.id !== id); }); }
  function refundPurchase(id, amount, note = "") {
    const purchase = data.purchases.find(item => item.id === id);
    if (!purchase) throw new Error("Покупка не найдена.");
    const refunded = (purchase.refundHistory || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const remaining = Math.round((Number(purchase.price) - refunded) * 100) / 100;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || value > remaining + 0.001) throw new Error("Сумма возврата должна быть больше нуля и не превышать остаток покупки.");
    update(current => {
      const item = current.purchases.find(entry => entry.id === id);
      if (!Array.isArray(item.refundHistory)) item.refundHistory = [];
      item.refundHistory.push({ id: makeId(), createdAt: new Date().toISOString(), amount: Math.round(value * 100) / 100, note: String(note || "").trim().slice(0, 120) });
    });
    return true;
  }
  function deletePurchase(id) { update(current => { current.purchases = current.purchases.filter(p => p.id !== id); }); }

  function getCurrency() { return data.settings.currency || "₽"; }
  function exportData() { return JSON.stringify({ ...structuredCloneSafe(data), exportedAt: new Date().toISOString(), app: "SAVORA", schemaVersion: 1 }, null, 2); }
  function importData(raw) {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    const imported = normalizeData(parsed, true);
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

  window.SavoraStore = { getData: () => data, update, addPurchase, addSaving, addDream, updateDream, deleteDream, deletePurchase, refundPurchase, getCurrency, exportData, importData, getRecoveryStatus: () => recoveryStatus };
})();
