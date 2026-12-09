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
    const marketplaceTotals = new Map();
    purchases.forEach(item => {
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
      spent, grossSpent, refunded, marketplaceBreakdown, saved, total,
      successful: savings.length + refundEvents.length,
      savingOperations: savings.length + refundEvents.length,
      unsuccessful: purchases.length, refundCount: refundEvents.length,
      successRate, score: (savings.length + refundEvents.length) * 10,
      monthlySavings, monthlyGoal: Number(data.settings.monthlyGoal || 10000)
    };
  }
  function formatMoney(value) {
    return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) + " ₽";
  }
  window.SavoraStats = { getStats, formatMoney };
})();
