(function () {
  let currentPage = (() => { try { return sessionStorage.getItem("savora_last_page") || "home"; } catch (_) { return "home"; } })();

  const pages = [
    { id: "home", label: "Главная", icon: "⌂" },
    { id: "purchases", label: "Покупки", icon: "🛍" },
    { id: "dreams", label: "Мечты", icon: "♡" },
    { id: "statistics", label: "Статистика", icon: "◉" }
  ];

  function getPage() {
    return currentPage;
  }

  function setPage(page) {
    if (!pages.some(item => item.id === page) && !["plans","history","dreamDetail"].includes(page)) return;

    currentPage = page;
    try { sessionStorage.setItem("savora_last_page", page); } catch (_) {}
    if (page === "statistics" && window.SavoraTasks) SavoraTasks.recordReview();
    window.dispatchEvent(new Event("savora:navigate"));
  }

  function getPages() {
    return pages;
  }

  window.SavoraNavigation = {
    getPage,
    setPage,
    getPages
  };
})();
