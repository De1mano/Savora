(function () {
  function getStats() {
    const data = SavoraStore.getData();

    const purchases = data.purchases;
    const savings = data.savings;

    const spent = purchases.reduce(
      (sum, item) => sum + Number(item.price || 0), 0
    );

    const saved = savings.reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    );

    const total = purchases.length + savings.length;

    const successRate = total
      ? Math.round((savings.length / total) * 100)
      : 0;

    const score = savings.length * 10;

    const monthlySavings = savings
      .filter(item => {
        const date = new Date(item.createdAt);
        const now = new Date();

        return date.getMonth() === now.getMonth()
          && date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    return {
      spent,
      saved,
      total,
      successful: savings.length,
      savingOperations: savings.length,
      unsuccessful: purchases.length,
      successRate,
      score,
      monthlySavings,
      monthlyGoal: Number(data.settings.monthlyGoal || 10000)
    };
  }

  function formatMoney(value) {
    return new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: 0
    }).format(value) + " ₽";
  }

  window.SavoraStats = {
    getStats,
    formatMoney
  };
})();
