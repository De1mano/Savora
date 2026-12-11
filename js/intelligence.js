(function(){
 const dayNames=["воскресенье","понедельник","вторник","среду","четверг","пятницу","субботу"];
 function analyze(now=new Date()){
  const purchases=(SavoraStore.getData().purchases||[]).filter(p=>Number(p.price)>0&&Number.isFinite(new Date(p.createdAt).getTime()));
  if(!purchases.length)return{level:"empty",title:"Пока нечего анализировать",text:"Добавляй покупки по мере их совершения. Диагностика использует только записи SAVORA на этом устройстве.",findings:[]};
  const dates=purchases.map(p=>new Date(p.createdAt)),first=new Date(Math.min(...dates.map(d=>d.getTime()))),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),start=new Date(first.getFullYear(),first.getMonth(),first.getDate()),days=Math.floor((today-start)/86400000)+1,total=purchases.reduce((s,p)=>s+Number(p.price),0);
  const findings=["За период сохранено "+purchases.length+" покупок на сумму "+SavoraStats.formatMoney(total)+"."];
  if(days<7)return{level:"basic",title:"Первые наблюдения",text:"Период слишком короткий для сравнения дней и привычек. Сейчас доступна только сводка записей.",findings};
  const categoryLabels={ordinary:"Обычные покупки",food:"Еда и продукты",marketplace:"Маркетплейсы",transport:"Транспорт",services:"Услуги",subscriptions:"Подписки"};
  const map=new Map();purchases.forEach(p=>{const key=p.category||"ordinary",r=map.get(key)||{count:0,amount:0,dates:new Set()};r.count++;r.amount+=Number(p.price);r.dates.add(new Date(p.createdAt).toDateString());map.set(key,r);});
  const category=[...map.entries()].filter(([,r])=>r.count>=3&&r.dates.size>=2).sort((a,b)=>b[1].count-a[1].count)[0];
  if(category)findings.push("Чаще других встречалась категория «"+(categoryLabels[category[0]]||category[0])+"» — "+category[1].count+" записей на сумму "+SavoraStats.formatMoney(category[1].amount)+". Это наблюдение, а не постоянное предпочтение.");
  if(days>=14){
   const end=new Date(today.getTime()+86400000),currentStart=new Date(end.getTime()-7*86400000),previousStart=new Date(end.getTime()-14*86400000);
   const current=purchases.filter(p=>{const d=new Date(p.createdAt);return d>=currentStart&&d<end;}),previous=purchases.filter(p=>{const d=new Date(p.createdAt);return d>=previousStart&&d<currentStart;});
   const diff=current.length-previous.length;
   findings.push("За последние 7 дней записано "+current.length+" покупок, за предыдущие 7 дней — "+previous.length+". "+(diff===0?"Количество не изменилось.":diff>0?"Это на "+diff+" больше.":"Это на "+Math.abs(diff)+" меньше.")+" Сравнение описывает только внесённые записи.");
  }
  if(days>=28){
   const byDay=new Map();purchases.forEach(p=>{const k=new Date(p.createdAt).getDay();byDay.set(k,(byDay.get(k)||0)+1);});
   const occurrences=Array.from({length:7},(_,day)=>{let count=0;for(let d=new Date(start);d<=today;d.setDate(d.getDate()+1))if(d.getDay()===day)count++;return{day,count,items:byDay.get(day)||0};});
   if(occurrences.every(r=>r.count>=4)){const top=[...occurrences].sort((a,b)=>b.items/b.count-a.items/a.count)[0];findings.push("Наибольшая частота записей относительно числа таких дней пришлась на "+dayNames[top.day]+". Алгоритм не определяет причины покупок.");}
  }
  const level=days>=28?"extended":days>=14?"cautious":"preliminary",texts={preliminary:"Наблюдения предварительные: период ещё короткий для устойчивых закономерностей.",cautious:"Можно осторожно сравнивать записи, но выводы пока нельзя считать устойчивыми.",extended:"Период достаточно длинный для некоторых сравнений, если по каждому показателю хватает записей."};
  return{level,title:"Анализ записей",text:texts[level],findings};
 }
 window.SavoraIntelligence={analyze};
})();
