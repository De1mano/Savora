(function () {
  function isValidEntry(name, amount) {
    const value = Number(String(amount).replace(",", "."));
    return typeof name === "string" && !!name.trim() && Number.isFinite(value) && value > 0;
  }

  function addPurchase(name, price, marketplace = "", category = "ordinary") {
    if (category !== "ordinary" && SavoraStore.getData().settings.plan !== "plus") {
      alert("Эта категория доступна в SAVORA PLUS.");
      return false;
    }
    if (!isValidEntry(name, price)) {
      alert("Укажи название товара и корректную цену.");
      return false;
    }
    SavoraStore.addPurchase({ name: name.trim(), price: Number(price), category: ["ordinary", "food", "marketplace", "transport", "services", "subscriptions", "tobacco_alcohol", "beauty_care", "health", "sport_fitness", "clothing", "home_life"].includes(category) ? category : "ordinary", marketplace: typeof marketplace === "string" ? marketplace.slice(0, 40) : "" });
    return true;
  }

  function refusePurchase(name, price) {
    if (!isValidEntry(name, price)) {
      alert("Укажи название товара и его цену.");
      return false;
    }
    SavoraStore.addSaving({ name: name.trim(), amount: Number(price) });
    return true;
  }

  window.SavoraPurchases = { addPurchase, refusePurchase };
})();
