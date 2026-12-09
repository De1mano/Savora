(function () {
  function isValidEntry(name, amount) {
    const value = Number(amount);
    return typeof name === "string" && !!name.trim() && Number.isFinite(value) && value > 0;
  }

  function addPurchase(name, price) {
    if (!isValidEntry(name, price)) {
      alert("Укажи название товара и корректную цену.");
      return false;
    }
    SavoraStore.addPurchase({ name: name.trim(), price: Number(price) });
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
