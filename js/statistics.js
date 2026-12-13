(function () {
  function getStats() {
    const data = SavoraStore.getData();
    const purchases = data.purchases || [];
    const savings = data.savings || [];
    const refundEvents = purchases.flatMap(item => (item.refundHistory || []).map(refund => ({ ...refund, purchaseName: item.name })));
    const grossSpent = purchases.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const refunded = refundEvents.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const spent = Math.max(0, grossSpent - refunded);
    const refusedSavings = savings.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const saved = refusedSavings + refunded;
    // Refunds are adjustments to purchases, not additional decisions.
    const total = purchases.length + savings.length;
    const successRate = total ? Math.round((savings.length / total) * 100) : 0;
    const inCurrentMonth = item => {
      const date = new Date(item.createdAt), now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    };
    const monthlySavings = savings.filter(inCurrentMonth).reduce((sum, item) => sum + Number(item.amount || 0), 0)
      + refundEvents.filter(inCurrentMonth).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const categoryLabels = { ordinary: "Обычные покупки", food: "Еда и продукты", marketplace: "Маркетплейсы", transport: "Транспорт", services: "Услуги", subscriptions: "Подписки", tobacco_alcohol: "Табак и алкоголь", beauty_care: "Красота и уход", health: "Здоровье и аптека", sport_fitness: "Спорт и фитнес", clothing: "Одежда и обувь", home_life: "Дом и быт" };
    const categoryTotals = new Map();
    purchases.forEach(item => {
      const key = ["ordinary", "food", "marketplace", "transport", "services", "subscriptions", "tobacco_alcohol", "beauty_care", "health", "sport_fitness", "clothing", "home_life"].includes(item.category) ? item.category : "ordinary";
      const row = categoryTotals.get(key) || { category: key, label: categoryLabels[key], gross: 0, refunded: 0, net: 0, purchases: 0 };
      const returned = (item.refundHistory || []).reduce((sum, refund) => sum + Number(refund.amount || 0), 0);
      row.gross += Number(item.price || 0); row.refunded += returned; row.net += Math.max(0, Number(item.price || 0) - returned); row.purchases += 1;
      categoryTotals.set(key, row);
    });
    const categoryBreakdown = [...categoryTotals.values()].sort((a, b) => b.net - a.net);
    const marketplaceTotals = new Map();
    purchases.filter(item => item.category === "marketplace").forEach(item => {
      const key = typeof item.marketplace === "string" && item.marketplace.trim() ? item.marketplace.trim() : "Без площадки";
      const row = marketplaceTotals.get(key) || { marketplace: key, gross: 0, refunded: 0, net: 0, purchases: 0 };
      const returned = (item.refundHistory || []).reduce((sum, refund) => sum + Number(refund.amount || 0), 0);
      row.gross += Number(item.price || 0);
      row.refunded += returned;
      row.net += Math.max(0, Number(item.price || 0) - returned);
      row.purchases += 1;
      marketplaceTotals.set(key, row);
    });
    const marketplaceBreakdown = [...marketplaceTotals.values()].sort((a, b) => b.net - a.net);
    return {
      spent, grossSpent, refunded, marketplaceBreakdown, categoryBreakdown, saved, total,
      successful: savings.length + refundEvents.length,
      savingOperations: savings.length + refundEvents.length,
      unsuccessful: purchases.length, refundCount: refundEvents.length,
      successRate, score: savings.length * 10, pointsFromRefusals: savings.length * 10, pointsFromRefunds: 0,
      achievements: [
        { id: "first-refusal", title: "Первый осознанный выбор", description: "Первый подтверждённый отказ от необязательной покупки", icon: "🌱", progress: Math.min(savings.length, 1), target: 1, unlocked: savings.length >= 1 },
        { id: "five-refusals", title: "Новая привычка", description: "Пять осознанных отказов", icon: "✨", progress: Math.min(savings.length, 5), target: 5, unlocked: savings.length >= 5 },
        { id: "twenty-refusals", title: "Уверенный курс", description: "Двадцать осознанных отказов", icon: "🧭", progress: Math.min(savings.length, 20), target: 20, unlocked: savings.length >= 20 },
        { id: "saved-1000", title: "Первые 1 000 ₽", description: "Сохранил 1 000 ₽ благодаря отказам", icon: "💎", progress: Math.min(refusedSavings, 1000), target: 1000, unlocked: refusedSavings >= 1000 },
        { id: "saved-10000", title: "10 000 ₽ для мечты", description: "Сохранил 10 000 ₽ благодаря отказам", icon: "🏆", progress: Math.min(refusedSavings, 10000), target: 10000, unlocked: refusedSavings >= 10000 },
        { id: "saved-50000", title: "Большая цель", description: "Сохранил 50 000 ₽ благодаря отказам", icon: "🌟", progress: Math.min(refusedSavings, 50000), target: 50000, unlocked: refusedSavings >= 50000 }
      ],
      monthlySavings, monthlyGoal: Number(data.settings.monthlyGoal || 10000)
    };
  }
  function formatMoney(value) {
    return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(value) + " ₽";
  }
  window.SavoraStats = { getStats, formatMoney };
})();
