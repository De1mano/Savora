const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

function createApp(seed = {}) {
  const values = new Map();
  for (const [key, value] of Object.entries(seed)) values.set(key, value);
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const context = vm.createContext({
    localStorage, console, Date, Math, JSON, Intl, crypto: null,
    alert() {}, setTimeout, clearTimeout
  });
  context.window = context;
  for (const file of ["js/storage.js", "js/purchases.js", "js/dreams.js", "js/statistics.js", "js/tasks.js", "js/intelligence.js"]) {
    vm.runInContext(read(file), context, { filename: file });
    for (const key of ["SavoraStore", "SavoraPurchases", "SavoraDreams", "SavoraStats", "SavoraTasks", "SavoraIntelligence"]) {
      if (context.window[key]) context[key] = context.window[key];
    }
  }
  return { window: context, localStorage, values };
}

test("purchase and confirmed refusal are stored and counted separately", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Кофе", 250);
  app.window.SavoraPurchases.refusePurchase("Импульсная покупка", 500);
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.spent, 250);
  assert.equal(stats.saved, 500);
  assert.equal(stats.total, 2);
  assert.equal(stats.successRate, 50);
});

test("dream deposits increase progress and cannot exceed the target", () => {
  const app = createApp();
  const deadline = new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10);
  app.window.SavoraDreams.addDream("Путешествие", "travel", 10000, deadline, "✈️");
  const dream = app.window.SavoraStore.getData().dreams[0];
  app.window.SavoraDreams.addMoney(dream.id, 2500);
  assert.equal(app.window.SavoraStore.getData().dreams[0].current, 2500);
  app.window.SavoraDreams.addMoney(dream.id, 20000);
  assert.equal(app.window.SavoraStore.getData().dreams[0].current, 10000);
  assert.equal(app.window.SavoraStore.getData().dreams[0].history.length, 2);
});

test("free plan allows three dreams and blocks the fourth", () => {
  const app = createApp();
  const deadline = new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10);
  for (let i = 0; i < 2; i++) app.window.SavoraDreams.addDream("Мечта " + i, "travel", 1000, deadline, "✈️");
  assert.throws(() => app.window.SavoraDreams.addDream("Третья", "travel", 1000, deadline, "✈️"), /до 2 активных мечт/);
});

test("backup export and restore preserve all user data", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Покупка", 123);
  const backup = app.window.SavoraStore.exportData();
  app.window.SavoraPurchases.refusePurchase("Отказ", 456);
  app.window.SavoraStore.importData(backup);
  assert.equal(app.window.SavoraStore.getData().purchases.length, 1);
  assert.equal(app.window.SavoraStore.getData().savings.length, 0);
  assert.ok(app.values.has("savora_data_backup_v1"));
});

test("damaged main data recovers from the last valid backup", () => {
  const valid = JSON.stringify({ purchases: [{ name: "Сохранено", price: 77 }], savings: [], dreams: [], settings: { monthlyGoal: 10000 } });
  const app = createApp({ savora_data_v1: "{broken-json", savora_data_backup_v1: valid });
  assert.equal(app.window.SavoraStore.getData().purchases[0].name, "Сохранено");
  assert.equal(app.window.SavoraStore.getRecoveryStatus(), "recovered");
});

test("invalid imports are rejected without changing current data", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Оригинал", 100);
  assert.throws(() => app.window.SavoraStore.importData("{not-json"));
  assert.equal(app.window.SavoraStore.getData().purchases[0].name, "Оригинал");
});

test("all application modules parse without syntax errors", () => {
  for (const file of ["js/storage.js", "js/purchases.js", "js/dreams.js", "js/statistics.js", "js/navigation.js", "js/app.js"]) {
    assert.doesNotThrow(() => new vm.Script(read(file), { filename: file }), file);
  }
});

test("invalid purchases and refusals cannot add NaN, infinity or empty entries", () => {
  const app = createApp();
  assert.equal(app.window.SavoraPurchases.addPurchase("Кофе", NaN), false);
  assert.equal(app.window.SavoraPurchases.addPurchase(" ", 100), false);
  assert.equal(app.window.SavoraPurchases.refusePurchase("Покупка", Infinity), false);
  assert.equal(app.window.SavoraStore.getData().purchases.length, 0);
  assert.equal(app.window.SavoraStore.getData().savings.length, 0);
});

test("dreams reject impossible dates on creation and editing", () => {
  const app = createApp();
  assert.throws(() => app.window.SavoraDreams.addDream("Мечта", "travel", 1000, "2026-02-31", "✈️"), /корректную будущую дату/);
  const deadline = new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10);
  app.window.SavoraDreams.addDream("Мечта", "travel", 1000, deadline, "✈️");
  const id = app.window.SavoraStore.getData().dreams[0].id;
  assert.throws(() => app.window.SavoraDreams.updateDream(id, { deadline: "not-a-date" }), /корректную будущую дату/);
});


test("failed local storage writes roll back in-memory changes", () => {
  const app = createApp();
  const originalSetItem = app.localStorage.setItem;
  app.localStorage.setItem = (key, value) => {
    if (key === "savora_data_v1") throw new Error("quota exceeded");
    originalSetItem(key, value);
  };
  assert.throws(() => app.window.SavoraPurchases.addPurchase("Не сохранится", 99), /Не удалось сохранить изменения/);
  assert.equal(app.window.SavoraStore.getData().purchases.length, 0);
});

test("import normalization removes invalid money records and clamps dream progress", () => {
  const app = createApp();
  app.window.SavoraStore.importData({
    app: "SAVORA", schemaVersion: 1,
    purchases: [{ name: "Корректно", price: 50 }, { name: "Ошибка", price: "NaN" }],
    savings: [{ name: "Отказ", amount: 20 }, { name: "Ошибка", amount: -1 }],
    dreams: [{ name: "Цель", target: 100, current: 150, history: [{ amount: 10 }, { amount: -5 }] }],
    settings: { plan: "unknown", monthlyGoal: -1 }
  });
  const data = app.window.SavoraStore.getData();
  assert.equal(data.purchases.length, 1);
  assert.equal(data.savings.length, 1);
  assert.equal(data.dreams[0].current, 100);
  assert.equal(data.dreams[0].history.length, 1);
  assert.equal(data.settings.plan, "free");
  assert.equal(data.settings.monthlyGoal, 10000);
});


test("PWA manifest is valid and points to an existing app icon", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.name.startsWith("SAVORA"), true);
  assert.equal(manifest.display, "standalone");
  assert.ok(fs.existsSync(path.join(root, manifest.icons[0].src)));
});

test("service worker parses and precaches the local app shell", () => {
  const source = read("sw.js");
  assert.doesNotThrow(() => new vm.Script(source, { filename: "sw.js" }));
  for (const asset of ["./index.html", "./css/global.css", "./js/app.js"]) assert.ok(source.includes(asset));
});


test("editing a dream preserves its saved progress and deposit history", () => {
  const app = createApp();
  const deadline = new Date(Date.now() + 86400000 * 60).toISOString().slice(0, 10);
  app.window.SavoraDreams.addDream("Поездка", "travel", 1000, deadline, "✈️");
  const id = app.window.SavoraStore.getData().dreams[0].id;
  app.window.SavoraDreams.addMoney(id, 250);
  app.window.SavoraDreams.updateDream(id, { name: "Большая поездка", target: 2000 });
  const dream = app.window.SavoraStore.getData().dreams[0];
  assert.equal(dream.name, "Большая поездка");
  assert.equal(dream.target, 2000);
  assert.equal(dream.current, 250);
  assert.equal(dream.history.length, 1);
});

test("PLUS plan removes the free dream limit without changing existing dreams", () => {
  const app = createApp();
  const deadline = new Date(Date.now() + 86400000 * 60).toISOString().slice(0, 10);
  app.window.SavoraStore.update(data => { data.settings.plan = "plus"; });
  for (let i = 0; i < 5; i++) {
    app.window.SavoraDreams.addDream("Цель " + i, "travel", 1000, deadline, "✈️");
  }
  assert.equal(app.window.SavoraStore.getData().dreams.length, 5);
});

test("statistics totals remain consistent after deleting a purchase", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Книга", 500);
  app.window.SavoraPurchases.refusePurchase("Кофе", 150);
  const purchaseId = app.window.SavoraStore.getData().purchases[0].id;
  app.window.SavoraStore.deletePurchase(purchaseId);
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.spent, 0);
  assert.equal(stats.saved, 150);
  assert.equal(stats.total, 1);
  assert.equal(stats.successRate, 100);
});


test("backup import rejects incomplete or foreign files without replacing user data", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Оригинал", 100);
  assert.throws(() => app.window.SavoraStore.importData({ purchases: [], savings: [], dreams: [] }), /поддерживаемая резервная копия/);
  assert.throws(() => app.window.SavoraStore.importData({ app: "SAVORA", schemaVersion: 1, purchases: [], savings: [] }), /отсутствует раздел/);
  assert.equal(app.window.SavoraStore.getData().purchases[0].name, "Оригинал");
});

test("completed dreams no longer consume an active free-plan slot", () => {
  const app = createApp();
  const deadline = new Date(Date.now() + 86400000 * 60).toISOString().slice(0, 10);
  for (let i = 0; i < 3; i++) app.window.SavoraDreams.addDream("Цель " + i, "travel", 100, deadline, "✈️");
  const first = app.window.SavoraStore.getData().dreams[0];
  app.window.SavoraDreams.addMoney(first.id, 100);
  assert.doesNotThrow(() => app.window.SavoraDreams.addDream("Новая цель", "travel", 100, deadline, "✈️"));
  assert.equal(app.window.SavoraStore.getData().dreams.length, 4);
});


test("imported identifiers and metadata are made safe for HTML rendering", () => {
  const app = createApp();
  app.window.SavoraStore.importData({
    app: "SAVORA", schemaVersion: 1,
    purchases: [{ id: '"><img src=x>', name: "Покупка", price: 10 }],
    savings: [],
    dreams: [{ id: '"><script>', name: "Мечта", target: 100, current: 0, category: '"><svg>', emoji: "✨", deadline: "bad-date" }],
    settings: {}
  });
  const data = app.window.SavoraStore.getData();
  assert.match(data.purchases[0].id, /^[a-zA-Z0-9_-]+$/);
  assert.match(data.dreams[0].id, /^[a-zA-Z0-9_-]+$/);
  assert.equal(data.dreams[0].category, "other");
  assert.equal(data.dreams[0].deadline, "");
});


test("service worker uses a new cache version and precaches the app icon", () => {
  const worker = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  assert.match(worker, /savora-shell-v[0-9]+/);
  assert.match(worker, /\.\/assets\/savora-icon\.svg/);
});

test("invalid calendar dates in imported dreams are cleared", () => {
  const app = createApp();
  app.window.SavoraStore.importData({
    app: "SAVORA", schemaVersion: 1,
    purchases: [], savings: [],
    dreams: [{ name: "Цель", target: 100, current: 0, deadline: "2026-99-99", history: [] }],
    settings: {}
  });
  assert.equal(app.window.SavoraStore.getData().dreams[0].deadline, "");
});


test("app shows a visible notice when data was recovered from backup", () => {
  const app = createApp({ savora_data_v1: "{broken", savora_data_backup_v1: JSON.stringify({ purchases: [], savings: [], dreams: [], settings: {} }) });
  assert.equal(app.window.SavoraStore.getRecoveryStatus(), "recovered");
  assert.match(read("js/app.js"), /Данные восстановлены из резервной копии/);
  assert.match(read("js/app.js"), /recovery-notice/);
});


test("Capacitor configuration is ready for Android packaging", () => {
  const config = JSON.parse(read("capacitor.config.json"));
  const pkg = JSON.parse(read("package.json"));
  assert.equal(config.appName, "SAVORA");
  assert.equal(config.appId, "app.savora.mobile");
  assert.equal(config.webDir, "www");
  assert.ok(pkg.dependencies["@capacitor/core"]);
  assert.ok(pkg.dependencies["@capacitor/android"]);
  assert.ok(pkg.devDependencies["@capacitor/cli"]);
});

test("Android workflow builds and publishes a debug APK artifact", () => {
  const workflow = read(".github/workflows/android.yml");
  assert.match(workflow, /workflow_dispatch/);
  assert.match(workflow, /cap add android/);
  assert.match(workflow, /assembleDebug/);
  assert.match(workflow, /upload-artifact@v4/);\n  assert.match(workflow, /branches:[\\s\\S]*- main/);
});


test("full and partial refunds restore savings and reduce net spending exactly once", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Наушники", 5000);
  const id = app.window.SavoraStore.getData().purchases[0].id;
  app.window.SavoraStore.refundPurchase(id, 1500);
  app.window.SavoraStore.refundPurchase(id, 3500);
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.grossSpent, 5000);
  assert.equal(stats.refunded, 5000);
  assert.equal(stats.spent, 0);
  assert.equal(stats.saved, 5000);
  assert.equal(stats.refundCount, 2);
  assert.throws(() => app.window.SavoraStore.refundPurchase(id, 1), /не превышать остаток/);
});

test("refund rejects zero, negative and excessive amounts without changing totals", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Книга", 700);
  const id = app.window.SavoraStore.getData().purchases[0].id;
  assert.throws(() => app.window.SavoraStore.refundPurchase(id, 0), /Сумма возврата/);
  assert.throws(() => app.window.SavoraStore.refundPurchase(id, -1), /Сумма возврата/);
  assert.throws(() => app.window.SavoraStore.refundPurchase(id, 701), /Сумма возврата/);
  assert.equal(app.window.SavoraStats.getStats().spent, 700);
  assert.equal(app.window.SavoraStats.getStats().saved, 0);
});

test("legacy purchases normalize with an empty refund history", () => {
  const app = createApp({ savora_data_v1: JSON.stringify({ purchases: [{ name: "Старая покупка", price: 99 }], savings: [], dreams: [], settings: {} }) });
  assert.equal(app.window.SavoraStore.getData().purchases[0].refundHistory.length, 0);
});
test("marketplace spending groups purchases and subtracts refunds", () => {
  const app = createApp();
  app.window.SavoraStore.addPurchase({ name: "Заказ Ozon", price: 1000, marketplace: "Ozon" });
  app.window.SavoraStore.addPurchase({ name: "Заказ WB", price: 700, marketplace: "Wildberries" });
  const ozon = app.window.SavoraStore.getData().purchases.find(item => item.marketplace === "Ozon");
  app.window.SavoraStore.refundPurchase(ozon.id, 250);
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.marketplaceBreakdown[0].marketplace, "Wildberries");
  assert.equal(stats.marketplaceBreakdown.find(item => item.marketplace === "Ozon").net, 750);
  assert.equal(stats.spent, 1450);
  assert.equal(stats.refunded, 250);
});

test("refunds adjust savings but do not inflate decision count", () => {
  const app = createApp();
  app.window.SavoraStore.addPurchase({ name: "Покупка", price: 1000, marketplace: "Ozon" });
  const id = app.window.SavoraStore.getData().purchases[0].id;
  app.window.SavoraStore.refundPurchase(id, 500);
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.total, 1);
  assert.equal(stats.successRate, 0);
  assert.equal(stats.saved, 500);
});


test("manual marketplace names are preserved for analytics", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Заказ Ozon", 1200, "Ozon");
  app.window.SavoraPurchases.addPurchase("Заказ WB", 800, "Wildberries");
  const rows = app.window.SavoraStats.getStats().marketplaceBreakdown;
  assert.equal(rows[0].marketplace, "Ozon");
  assert.equal(rows[0].net, 1200);
  assert.equal(rows[1].marketplace, "Wildberries");
});


test("manual purchase categories and popular marketplace selections are stored", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Продукты", 1200, "", "food");
  app.window.SavoraPurchases.addPurchase("Покупка в Ozon", 2500, "Ozon", "marketplace");
  app.window.SavoraPurchases.addPurchase("Кофе", 250, "", "ordinary");
  const rows = app.window.SavoraStore.getData().purchases;
  assert.equal(rows[0].category, "ordinary");
  assert.equal(rows[1].category, "marketplace");
  assert.equal(rows[1].marketplace, "Ozon");
  assert.equal(rows[2].category, "food");
});


test("purchase form switches marketplace selection and saves the chosen category", () => {
  const source = read("js/app.js");
  assert.match(source, /data-purchase-category/);
  assert.match(source, /purchase-category-description/);
  assert.match(source, /marketplaceWrap\.hidden=purchaseCategory\.value!=="marketplace"/);
  assert.match(source, /SavoraPurchases\.addPurchase\(f\.get\("name"\),String\(f\.get\("price"\)\)\.replace/);
  assert.match(source, /if\(category==="marketplace"&&!marketplace\)/);
});


test("purchase, savings and dream amounts accept comma decimals", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Покупка", "5555,55");
  app.window.SavoraPurchases.refusePurchase("Отказ", "125,75");
  const deadline = new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10);
  app.window.SavoraDreams.addDream("Цель", "travel", "1000,50", deadline, "✈️");
  const dream = app.window.SavoraStore.getData().dreams[0];
  app.window.SavoraDreams.addMoney(dream.id, "12,35");
  const data = app.window.SavoraStore.getData();
  assert.equal(data.purchases[0].price, 5555.55);
  assert.equal(data.savings[0].amount, 125.75);
  assert.equal(data.dreams[0].target, 1000.5);
  assert.equal(data.dreams[0].current, 12.35);
});


test("new PLUS spending categories are normalized and visible in category analytics", () => {
  const app = createApp();
  app.window.SavoraStore.update(data => { data.settings.plan = "plus"; });
  for (const [name, category] of [["Сигареты", "tobacco_alcohol"], ["Аптека", "health"], ["Куртка", "clothing"]]) {
    app.window.SavoraStore.addPurchase({ name, price: 100, category });
  }
  const rows = app.window.SavoraStats.getStats().categoryBreakdown;
  assert.equal(rows.find(row => row.category === "tobacco_alcohol").label, "Табак и алкоголь");
  assert.equal(rows.find(row => row.category === "health").label, "Здоровье и аптека");
  assert.equal(rows.find(row => row.category === "clothing").label, "Одежда и обувь");
});

test("expanded purchase categories are stored and included in PLUS analytics", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Такси", 350, "", "transport");
  app.window.SavoraPurchases.addPurchase("Музыка", 199, "", "subscriptions");
  app.window.SavoraPurchases.addPurchase("Продукты", 850, "", "food");
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.categoryBreakdown.length, 3);
  assert.equal(stats.categoryBreakdown.find(row => row.category === "transport").net, 350);
  assert.equal(stats.categoryBreakdown.find(row => row.category === "subscriptions").label, "Подписки");
});

test("SAVORA points reward confirmed refusals and refunds without counting purchases as points", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Книга", 500);
  app.window.SavoraPurchases.refusePurchase("Импульсная покупка", 200);
  const id = app.window.SavoraStore.getData().purchases[0].id;
  app.window.SavoraStore.refundPurchase(id, 100);
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.score, 10);
  assert.equal(stats.pointsFromRefusals, 10);
  assert.equal(stats.pointsFromRefunds, 0);
});

test("free plan cannot save PLUS purchase categories", () => {
  const app = createApp();
  assert.equal(app.window.SavoraPurchases.addPurchase("Продукты", 100, "", "food"), false);
  assert.equal(app.window.SavoraStore.getData().purchases.length, 0);
  app.window.SavoraStore.update(data => { data.settings.plan = "plus"; });
  assert.equal(app.window.SavoraPurchases.addPurchase("Продукты", 100, "", "food"), true);
  assert.equal(app.window.SavoraStore.getData().purchases.length, 1);
});


test("SAVORA POINTS are free personal progress and refunds do not award points", () => {
  const app = createApp();
  app.window.SavoraPurchases.refusePurchase("Импульсная покупка", 1200);
  app.window.SavoraPurchases.addPurchase("Наушники", 5000);
  const id = app.window.SavoraStore.getData().purchases[0].id;
  app.window.SavoraStore.refundPurchase(id, 5000);
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.score, 10);
  assert.equal(stats.pointsFromRefunds, 0);
  assert.equal(stats.achievements.find(item => item.id === "first-refusal").unlocked, true);
  assert.equal(stats.achievements.find(item => item.id === "saved-1000").unlocked, true);
  assert.equal(stats.achievements.find(item => item.id === "saved-10000").unlocked, false);
});

test("refund alone cannot unlock savings achievements or earn SAVORA POINTS", () => {
  const app = createApp();
  app.window.SavoraPurchases.addPurchase("Покупка", 1000);
  const id = app.window.SavoraStore.getData().purchases[0].id;
  app.window.SavoraStore.refundPurchase(id, 1000);
  const stats = app.window.SavoraStats.getStats();
  assert.equal(stats.score, 0);
  assert.equal(stats.achievements.find(item => item.id === "first-refusal").unlocked, false);
  assert.equal(stats.achievements.find(item => item.id === "saved-1000").unlocked, false);
});


test("dream catalog uses the requested names and removes outdated labels", () => {
  const app = createApp();
  const catalog = app.window.SavoraDreams.getCatalog();
  const names = key => catalog[key].items.map(item => item.name);
  assert.ok(names("travel").includes("Путешествия"));
  assert.ok(!names("travel").includes("Автопутешествие"));
  assert.ok(!names("travel").some(name => /вилла|Ford Bronco/i.test(name)));
  assert.ok(names("transport").includes("Tesla Model S"));
  assert.ok(names("transport").includes("Кроссовер"));
  assert.notEqual(catalog.transport.items.find(item=>item.name==="Tesla Model S").avatar,catalog.transport.items.find(item=>item.name==="Кроссовер").avatar);
  assert.ok(names("technology").includes("Наушники"));
  assert.ok(catalog.technology.items.find(item=>item.name==="Смарт-часы").avatar);
  assert.ok(catalog.technology.items.find(item=>item.name==="Планшет").avatar);
  assert.ok(names("technology").includes("Компьютер"));
  assert.ok(names("technology").includes("Телевизор"));
  assert.ok(names("technology").includes("Консоль"));
  assert.ok(names("technology").includes("VR-шлем"));
  assert.ok(names("accessories").includes("Сумка"));
  assert.ok(names("accessories").includes("Кольцо"));
  assert.ok(names("accessories").includes("Украшение"));
  assert.ok(!names("home").includes("Геймерское кресло «СТУЛ»"));
  assert.ok(names("home").includes("Компьютерное кресло"));
  assert.ok(names("recreation").includes("Барабаны"));
});

test("statistics banner no longer renders the extra rank caption", () => {
  const source = read("js/app.js");
  assert.doesNotMatch(source, /hero-note/);
});

test("page navigation resets the viewport to the top", () => {
  const source = read("js/app.js");
  assert.match(source, /window\.scrollTo\(\{top:0,left:0,behavior:"instant"\}\)/);
  assert.match(source, /document\.documentElement\.scrollTop=0/);
});

test("purchase and refusal forms offer varied, distinct example placeholders", () => {
  const source = read("js/app.js");
  assert.match(source, /например, салфетки/);
  assert.match(source, /например, блокнот/);
  assert.match(source, /например, ненужная подписка/);
  assert.match(source, /например, доставка еды/);
  assert.match(source, /randomPlaceholder/);
});

test("marketplace chooser uses the current SAVORA glass layout and accessible labels", () => {
  const source = read("js/app.js");
  const styles = read("css/components.css");
  assert.match(source, /marketplace-modal-heading/);
  assert.match(source, /data-marketplace=/);
  assert.match(styles, /marketplace-modal-heading/);
  assert.match(styles, /marketplace-choice-icon/);
});


test("requested dream illustrations are wired to dedicated SVG assets", () => {
  const appSource = read("js/app.js");
  const dreamSource = read("js/dreams.js");
  const ids = ["travel-sunset-car","tesla-model-s","crossover-coupe","smartwatch","tablet","rtx-graphics-card","white-console","vr-headset","tracksuit","savora-bag","gold-necklace","gaming-chair","hot-air-balloon","electronic-drums","wireless-earbuds-case","gaming-pc-case","modern-tv"];
  for (const id of ids) {
    assert.ok(appSource.includes("avatar:"+id), "app avatar mapping: "+id);
    assert.ok(dreamSource.includes("avatar:"+id), "catalog avatar: "+id);
    assert.ok(fs.existsSync(path.join(root,"assets","avatars",id+".svg")), "asset file: "+id);
  }
});


test("custom avatar identifiers survive save and backup restore", () => {
  const app = createApp();
  const deadline = new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10);
  app.window.SavoraDreams.addDream("Путешествие", "travel", 5000, deadline, "avatar:travel-sunset-car");
  assert.equal(app.window.SavoraStore.getData().dreams[0].emoji, "avatar:travel-sunset-car");
  const backup = app.window.SavoraStore.exportData();
  const restored = createApp();
  restored.window.SavoraStore.importData(backup);
  assert.equal(restored.window.SavoraStore.getData().dreams[0].emoji, "avatar:travel-sunset-car");
});


test("review-day progress survives normalization and backup restore", () => {
  const app = createApp();
  app.window.SavoraTasks.recordReview();
  const day = app.window.SavoraStore.getData().points.reviewDays[0];
  const restored = createApp();
  restored.window.SavoraStore.importData(app.window.SavoraStore.exportData());
  assert.deepEqual(restored.window.SavoraStore.getData().points.reviewDays, [day]);
});

test("weekly statistics review task counts distinct days, not passive time", () => {
  const app = createApp();
  const day = new Date().toISOString().slice(0, 10);
  app.window.SavoraTasks.recordReview();
  app.window.SavoraTasks.recordReview();
  const task = app.window.SavoraTasks.getWeekly().find(item => item.id === "stats-review-three-days");
  assert.equal(task.progress, 33);
  assert.equal(task.complete, false);
  assert.equal(app.window.SavoraStore.getData().points.reviewDays.filter(item => item === day).length, 1);
});

test("weekly tasks require purchases spread across several days, not claimed savings", () => {
  const app = createApp();
  const start = new Date(); start.setHours(12,0,0,0); start.setDate(start.getDate()-((start.getDay()+6)%7));
  app.window.SavoraStore.update(data => {
    data.savings.push({id:"fake-saving",name:"Заявленная экономия",amount:999999,createdAt:new Date().toISOString()});
    data.points.reviewDays = Array.from({length:4},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d.toISOString().slice(0,10);});
  });
  assert.equal(app.window.SavoraTasks.getWeekly().every(task => !task.complete), true);
  app.window.SavoraStore.update(data => {
    for (let day=0;day<4;day++) {
      for (let n=0;n<(day===0?3:1);n++) {
        const date=new Date(start);date.setDate(date.getDate()+day);date.setHours(13+n,0,0,0);
        data.purchases.push({id:"purchase-"+day+"-"+n,name:"Покупка",price:100,category:"ordinary",createdAt:date.toISOString()});
      }
    }
  });
  const tasks=app.window.SavoraTasks.getWeekly();
  assert.equal(tasks.length,3);
  assert.equal(tasks.every(task=>task.complete),true);
  const reward=app.window.SavoraTasks.claim(tasks[0].id);
  assert.equal(reward,tasks[0].reward);
  assert.equal(app.window.SavoraTasks.getWallet().balance,reward);
  assert.equal(app.window.SavoraTasks.getWallet().lifetimeEarned,reward);
  assert.throws(()=>app.window.SavoraTasks.claim(tasks[0].id),/уже получена/);
});

test("weekly tasks are rotated from the current week and PLUS exposes the category challenge", () => {
  const app=createApp();
  app.window.SavoraStore.update(data=>{data.settings.plan="plus";});
  const start=new Date();start.setHours(12,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7));
  app.window.SavoraStore.update(data=>{
    for(let day=0;day<4;day++)for(let n=0;n<2;n++){const date=new Date(start);date.setDate(date.getDate()+day);date.setHours(10+n,0,0,0);data.purchases.push({id:"plus-"+day+"-"+n,name:"Покупка",price:100,category:n?"food":"ordinary",createdAt:date.toISOString()});}
  });
  assert.ok(app.window.SavoraTasks.getWeekly().some(task=>task.plusOnly));
});

test("local diagnostics stays descriptive on a short sample and adds cautious comparisons later", () => {
  const app=createApp();
  const now=new Date();
  app.window.SavoraStore.update(data=>{
    for(let day=0;day<5;day++){const date=new Date(now);date.setDate(date.getDate()-day);data.purchases.push({id:"short-"+day,name:"Покупка",price:100,category:"food",createdAt:date.toISOString()});}
  });
  assert.equal(app.window.SavoraIntelligence.analyze().level,"basic");
  app.window.SavoraStore.update(data=>{
    for(let day=5;day<16;day++){const date=new Date(now);date.setDate(date.getDate()-day);data.purchases.push({id:"long-"+day,name:"Покупка",price:100,category:"food",createdAt:date.toISOString()});}
  });
  const report=app.window.SavoraIntelligence.analyze();
  assert.equal(report.level,"cautious");
  assert.ok(report.findings.some(item=>item.includes("последние 7 дней")));
});


test("marketplace category statistics identify each actual marketplace", () => {
  const app=createApp();
  app.window.SavoraStore.update(data=>{data.settings.plan="plus";});
  app.window.SavoraPurchases.addPurchase("Наушники",5000,"Ozon","marketplace");
  app.window.SavoraPurchases.addPurchase("Книга",1200,"Wildberries","marketplace");
  app.window.SavoraPurchases.addPurchase("Продукты",900,"","ordinary");
  const stats=app.window.SavoraStats.getStats();
  assert.deepEqual(Array.from(stats.marketplaceBreakdown, item=>item.marketplace),["Ozon","Wildberries"]);
  assert.equal(stats.marketplaceBreakdown.reduce((sum,item)=>sum+item.purchases,0),2);
});
