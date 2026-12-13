(function(){
 const dayNames=["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"];
 const categoryLabels={ordinary:"Обычные покупки",food:"Еда и продукты",marketplace:"Маркетплейсы",transport:"Транспорт",services:"Услуги",subscriptions:"Подписки",tobacco_alcohol:"Табак и алкоголь",health:"Красота и здоровье",clothing:"Одежда и обувь"};
 const money=value=>new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB",maximumFractionDigits:0}).format(value||0);
 function netAmount(p){const refunded=(Array.isArray(p.refundHistory)?p.refundHistory:[]).reduce((sum,r)=>sum+Math.max(0,Number(r.amount)||0),0);return Math.max(0,(Number(p.price)||0)-refunded);}
 function analyzeData(data,now=new Date()){
  const purchases=(data&&Array.isArray(data.purchases)?data.purchases:[]).filter(p=>{const d=new Date(p.createdAt);return Number(p.price)>0&&Number.isFinite(d.getTime())&&d<=now;});
  if(!purchases.length)return{level:"empty",title:"Пока нечего анализировать",text:"Добавляй покупки по мере их совершения. Анализ выполняется локально.",findings:[],topProviders:[],weekdayRanking:[],savingPlans:[]};
  const dates=purchases.map(p=>new Date(p.createdAt)),first=new Date(Math.min(...dates.map(d=>d.getTime()))),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),start=new Date(first.getFullYear(),first.getMonth(),first.getDate()),days=Math.max(1,Math.floor((today-start)/86400000)+1);
  const total=purchases.reduce((s,p)=>s+netAmount(p),0),refunded=purchases.reduce((s,p)=>s+(Number(p.price)||0)-netAmount(p),0);
  const findings=["За период сохранено "+purchases.length+" покупок на сумму "+money(total)+" с учётом возвратов."];
  if(refunded>0)findings.push("Учтено возвратов на "+money(refunded)+".");
  const vendors=new Map();
  purchases.forEach(p=>{const name=String(p.category==="marketplace"?p.marketplace:(p.provider||p.service||p.vendor||"")).trim();if(!name)return;const row=vendors.get(name)||{name,count:0,amount:0,category:p.category||"ordinary"};row.count++;row.amount+=netAmount(p);vendors.set(name,row);});
  const topProviders=[...vendors.values()].sort((a,b)=>b.amount-a.amount).slice(0,5).map((v,i)=>({...v,rank:i+1,share:total?Math.round(v.amount/total*100):0}));
  if(topProviders.length)findings.push("Самый затратный сервис или продавец — "+topProviders[0].name+": "+money(topProviders[0].amount)+" за "+topProviders[0].count+" покупок ("+topProviders[0].share+"% всех расходов).");
  const weekdays=Array.from({length:7},(_,day)=>{let occurrences=0;for(let d=new Date(start);d<=today;d.setDate(d.getDate()+1))if(d.getDay()===day)occurrences++;const items=purchases.filter(p=>new Date(p.createdAt).getDay()===day);return{day,name:dayNames[day],occurrences,count:items.length,amount:items.reduce((s,p)=>s+netAmount(p),0),average:occurrences?items.reduce((s,p)=>s+netAmount(p),0)/occurrences:0};});
  const weekdayRanking=[...weekdays].sort((a,b)=>b.average-a.average);
  if(days>=14&&weekdayRanking[0]&&weekdayRanking[0].count)findings.push("Самый затратный день недели по средним расходам за один такой день — "+weekdayRanking[0].name+": "+money(weekdayRanking[0].average)+". Это корреляция записей, а не причина расходов.");
  const categoryMap=new Map();purchases.forEach(p=>{const key=p.category||"ordinary",r=categoryMap.get(key)||{count:0,amount:0};r.count++;r.amount+=netAmount(p);categoryMap.set(key,r);});
  const categories=[...categoryMap.entries()].map(([key,v])=>({key,label:categoryLabels[key]||key,...v})).sort((a,b)=>b.amount-a.amount);
  const savingPlans=[];
  const subscriptionRows=purchases.filter(p=>p.category==="subscriptions");
  if(subscriptionRows.length>=2){const amount=subscriptionRows.reduce((s,p)=>s+netAmount(p),0);savingPlans.push({title:"Проверить подписки",reason:"За период в категории «Подписки» учтено "+money(amount)+".",action:"Проверь каждую подписку: дату последнего использования, дубли и возможность более дешёвого тарифа.",potential:Math.round(amount*.2)});}
  const marketplaceRows=purchases.filter(p=>p.category==="marketplace");
  if(marketplaceRows.length>=3){const amount=marketplaceRows.reduce((s,p)=>s+netAmount(p),0);savingPlans.push({title:"Ввести паузу перед заказом",reason:"На маркетплейсах потрачено "+money(amount)+" за "+marketplaceRows.length+" покупок.",action:"Собирай необязательные товары в список и возвращайся к нему через 24 часа; сравнивай итоговую цену с доставкой.",potential:Math.round(amount*.1)});}
  if(categories[0]&&categories[0].amount>0){const c=categories[0];savingPlans.push({title:"Лимит для категории «"+c.label+"»",reason:"Это крупнейшая категория: "+money(c.amount)+" ("+(total?Math.round(c.amount/total*100):0)+"% расходов).",action:"Установи на следующий месяц ориентир на 5–10% ниже текущего уровня и отслеживай остаток раз в неделю.",potential:Math.round(c.amount*.05)});}
  if(days>=14&&weekdayRanking[0]&&weekdayRanking[0].average>0){const d=weekdayRanking[0];savingPlans.push({title:"План покупок на "+d.name,reason:"В этот день средние расходы выше остальных дней.",action:"Заранее составь список необходимых покупок и объедини дела в одну поездку; сравни результат через месяц.",potential:Math.round(d.average*.1)});}
  if(topProviders.length>=2&&topProviders[0].amount>0)savingPlans.push({title:"Сравнить цены у продавцов",reason:"Лидер расходов — "+topProviders[0].name+".",action:"Для одинаковых товаров сравнивай цену за единицу, доставку и возвраты у нескольких продавцов. Не считай разные услуги взаимозаменяемыми.",potential:0});
  if(days<7)findings.push("Период короче недели: рейтинги пока предварительные.");
  const level=days>=28?"extended":days>=14?"cautious":"preliminary";
  return{level,title:"Анализ записей",text:days>=28?"Есть данные примерно за месяц. Выводы описывают только внесённые записи.":days>=14?"Сравнения предварительные: для устойчивых выводов нужно больше наблюдений.":"Период короткий — доступны только базовые наблюдения.",days,total,refunded,findings,topProviders,weekdayRanking,savingPlans,categories};
 }
 function analyze(now=new Date()){return analyzeData(SavoraStore.getData(),now);}
 window.SavoraIntelligence={analyze,analyzeData,netAmount};
})();