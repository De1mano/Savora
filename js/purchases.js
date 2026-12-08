(function () {
  function addPurchase(name, price) {
    if (!name.trim() || price <= 0) {
      alert("Укажи название товара и корректную цену.");
      return false;
    }

    SavoraStore.addPurchase({
      name: name.trim(),
      price: Number(price)
    });

    return true;
  }

  function refusePurchase(name, price) {
    if (!name.trim() || price <= 0) {
      alert("Укажи название товара и его цену.");
      return false;
    }

    SavoraStore.addSaving({
      name: name.trim(),
      amount: Number(price)
    });

    return true;
  }

  window.SavoraPurchases = {
    addPurchase,
    refusePurchase
  };
})();
