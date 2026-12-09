(function () {
  function getStats() {
    const data = SavoraStore.getData(), purchases = data.purchases, savings = data.savings;
    const refundEvents = purchases.flatMap(item => (item.refundHistory || []).map(refund => ({ ...refund, purchaseName: item.name, marketplace: item.marketplace || "" })));
    const grossSpent = purchases.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const refunded = refundEvents.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const spent = Math.max(0, grossSpent - refunded);
    const refusedSavings = savings.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const saved = refusedSavings + refunded;
    const total = purchases.length + savings.length + refundEvents.length;
    const successRate = total ? Math.round(((savings.length + refundEvents.length) / total) * 100) : 0;
    const inCurrentMonth = item => { const date = new Date(item.createdAt), now = new Date(); return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear(); };
    const monthlySavings = savings.filter(inCurrentMonth).reduce((sum, item) => sum + Number(item.amount || 0), 0) + refundEvents.filter(inCurrentMonth).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const marketplaceTotals = new Map();\n    purchases.forEach(item => { const key = item.marketplace || "Без площадки"; const row = marketplaceTotals.get(key) || { marketplace: key, gross: 0, refunded: 0, net: 0, purchases: 0 }; row.gross += Number(item.price || 0); row.refunded += (item.refundHistory || []).reduce((sum, refund) => sum + Number(refund.amount || 0), 0); row.net += Number(item.price || 0) - (item.refundHistory || []).reduce((sum, refund) => sum + Number(refund.amount || 0), 0); row.purchases += 1; marketplaceTotals.set(key, row); });\n    const marketplaceBreakdown = [...marketplaceTotals.values()].map(row => ({ ...row, net: Math.max(0, row.net) })).sort((a, b) => b.net - a.net);\n    return { spent, grossSpent, refunded, marketplaceBreakdown, saved, total, successful: savings.length + refundEvents.length, savingOperations: savings.length + refundEvents.length, unsuccessful: purchases.length, refundCount: refundEvents.length, successRate, score: (savings.length + refundEvents.length) * 10, monthlySavings, monthlyGoal: Number(data.settings.monthlyGoal || 10000) };
  }
  function formatMoney(value) { return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) + " ₽"; }
  window.SavoraStats = { getStats, formatMoney };
})();
