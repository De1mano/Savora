(function(){
 const dayNames=["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"];
 const categoryLabels={ordinary:"Обычные покупки",food:"Еда и продукты",marketplace:"Маркетплейсы",transport:"Транспорт",services:"Услуги",subscriptions:"Подписки",tobacco_alcohol:"Табак и алкоголь",health:"Красота и здоровье",clothing:"Одежда и обувь"};
 function netAmount(p){
  const refunded=(Array.isArray(p.refundHistory)?p.refundHistory:[]).reduce((sum,r)=>sum+Math.max(0,Number(r.amount)||0),0);
  return Math.max(0,(Number(p.price)||0)-refunded);
 }
 function analyze(now=new Date()){
  const purchases=(SavoraStore.getData().purchases||[]).filter(p=>{
   const date=new Date(p.createdAt);
   return Number(p.price)>0&&Number.isFinite(date.getTime())&&date<=now;
  });
  if(!purchases.length)return{level:"empty",title:"Пока нечего анализировать",text:"Добавляй покупки по мере их совершения. Диагностика использует только записи SAVORA на этом устройстве.",findings:[]};
  const dates=purchases.map(p=>new Date(p.createdAt)),first=new Date(Math.min(...dates.map(d=>d.getTime()))),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),start=new Date(first.getFullYear(),first.getMonth(),first.getDate()),days=Math.max(1,Math.floor((today-start)/86400000)+1);
  const total=purchases.reduce((sum,p)=>sum+netAmount(p),0),refunded=purchases.reduce((sum,p)=>sum+(Number(p.price)||0)-netAmount(p),0);
  const findings=["За период сохранено "+purchases.length+" покупок на сумму "+SavoraStats.formatMoney(total)+" с учётом возвратов."];
  if(refunded>0)findings.push("Учтено возвратов на "+SavoraStats.formatMoney(refunded)+".");
  if(days<7)return{level:"basic",title:"Первые наблюдения",text:"Период слишком короткий для сравнения дней и привычек. Сейчас доступна только сводка записей.",findings};
  const map=new Map();
  purchases.forEach(p=>{
   const key=p.category||"ordinary",row=map.get(key)||{count:0,amount:0,dates:new Set()};
   row.count++;row.amount+=netAmount(p);row.dates.add(new Date(p.createdAt).toDateString());map.set(key,row);
  });
  const category=[...map.entries()].filter(([,row])=>row.count>=3&&row.dates.size>=2).sort((a,b)=>b[1].count-a[1].count||b[1].amount-a[1].amount)[0];
  if(category)findings.push("Чаще других встречалась категория «"+(categoryLabels[category[0]]||category[0])+"» — "+category[1].count+" записей на сумму "+SavoraStats.formatMoney(category[1].amount)+". Это наблюдение, а не постоянное предпочтение.");
  if(days>=14){
   const end=new Date(today.getTime()+86400000),currentStart=new Date(end.getTime()-7*86400000),previousStart=new Date(end.getTime()-14*86400000);
   const inRange=(p,from,to)=>{const d=new Date(p.createdAt);return d>=from&&d<to;};
   const current=purchases.filter(p=>inRange(p,currentStart,end)),previous=purchases.filter(p=>inRange(p,previousStart,currentStart));
   const currentAmount=current.reduce((sum,p)=>sum+netAmount(p),0),previousAmount=previous.reduce((sum,p)=>sum+netAmount(p),0),diff=current.length-previous.length,amountDiff=currentAmount-previousAmount;
   findings.push("За последние 7 дней записано "+current.length+" покупок на "+SavoraStats.formatMoney(currentAmount)+", за предыдущие 7 дней — "+previous.length+" на "+SavoraStats.formatMoney(previousAmount)+".");
   if(diff!==0)findings.push("Количество записей "+(diff>0?"увеличилось на ":"уменьшилось на ")+Math.abs(diff)+".");
   if(previousAmount>0){const pct=Math.round(Math.abs(amountDiff)/previousAmount*100);findings.push("Сумма покупок "+(amountDiff===0?"не изменилась":amountDiff>0?"увеличилась на "+SavoraStats.formatMoney(amountDiff)+" ("+pct+"%)":"уменьшилась на "+SavoraStats.formatMoney(Math.abs(amountDiff))+" ("+pct+"%)")+". Это сравнение записей, а не оценка качества решений.");}
   else if(currentAmount>0)findings.push("В предыдущей неделе не было записей о расходах, поэтому процентное сравнение суммы пока невозможно.");
  }
  if(days>=28){
   const byDay=new Map();purchases.forEach(p=>{const key=new Date(p.createdAt).getDay();byDay.set(key,(byDay.get(key)||0)+1);});
   const occurrences=Array.from({length:7},(_,day)=>{let count=0;for(let d=new Date(start);d<=today;d.setDate(d.getDate()+1))if(d.getDay()===day)count++;return{day,count,items:byDay.get(day)||0};});
   if(occurrences.every(row=>row.count>=4)){
    const top=[...occurrences].sort((a,b)=>b.items/b.count-a.items/a.count)[0];
    findings.push("Наибольшая частота записей относительно числа таких дней пришлась на "+dayNames[top.day]+". Алгоритм не определяет причины покупок.");
   }
  }
  const level=days>=28?"extended":days>=14?"cautious":"preliminary",texts={preliminary:"Наблюдения предварительные: период ещё короткий для устойчивых закономерностей.",cautious:"Можно осторожно сравнивать записи, но выводы пока нельзя считать устойчивыми.",extended:"Период достаточно длинный для некоторых сравнений, если по каждому показателю хватает записей."};
  return{level,title:"Анализ записей",text:texts[level],findings};
 }
 window.SavoraIntelligence={analyze};
})();