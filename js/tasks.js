(function () {
  const DAY=86400000;
  function monday(date=new Date()){const d=new Date(date.getFullYear(),date.getMonth(),date.getDate());d.setDate(d.getDate()-((d.getDay()+6)%7));return d;}
  function weekKey(date=new Date()){const d=monday(date);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function getWeekly(){
    const data=SavoraStore.getData(),now=new Date(),start=monday(now),key=weekKey(now);
    const purchases=(data.purchases||[]).filter(item=>{const d=new Date(item.createdAt);return Number.isFinite(d.getTime())&&d>=start&&d<new Date(start.getTime()+7*DAY);});
    const days=new Set(purchases.map(item=>{const d=new Date(item.createdAt);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate();}));
    const categories=new Set(purchases.map(item=>item.category||"ordinary")),plus=data.settings.plan==="plus";
    const reviewDays=new Set((data.points&&data.points.reviewDays||[]).filter(day=>day>=key&&day<weekKey(new Date(start.getTime()+7*DAY))));
    const pool=[
      {id:"stats-review-three-days",title:"Три коротких обзора",icon:"📊",days:3,count:0,reward:30,description:"Открой статистику в три разных дня недели.",activity:"review"},
      {id:"observe-three-days",title:"Три дня наблюдений",icon:"🗓️",days:3,count:3,reward:25,description:"Фиксируй покупки в разные дни недели."},
      {id:"observe-four-days",title:"Неделя в фокусе",icon:"📘",days:4,count:4,reward:35,description:"Запиши покупки минимум в четыре разных дня."},
      {id:"steady-records",title:"Последовательный учёт",icon:"📍",days:3,count:5,reward:35,description:"Сохрани пять покупок, распределённых минимум на три дня."},
      {id:"review-records",title:"Внимательный учёт",icon:"🧾",days:4,count:5,reward:40,description:"Сохрани пять покупок в четыре разных дня."},
      {id:"weekly-rhythm",title:"Ритм недели",icon:"📅",days:4,count:6,reward:45,description:"Сохрани шесть покупок, распределённых минимум на четыре дня."},
      {id:"detailed-review",title:"Подробная картина",icon:"🔎",days:4,count:6,reward:45,description:"Сохрани шесть покупок в четыре разных дня и используй минимум две категории.",plusOnly:true}
    ];
    const n=Math.floor(start.getTime()/(7*DAY)),reviewTask=pool.find(t=>t.activity==="review"),free=pool.filter(t=>!t.plusOnly&&!t.activity);
    const rotating=[free[n%free.length],free[(n+1)%free.length]];
    const selected=plus?[reviewTask,pool.find(t=>t.plusOnly),rotating[0]]:[reviewTask,...rotating];
    const claimed=data.points&&Array.isArray(data.points.claimed)?data.points.claimed:[];
    return [...new Map(selected.map(t=>[t.id,t])).values()].map(t=>{
      const progressDays=t.activity==="review"?reviewDays.size:days.size,complete=t.activity==="review"?progressDays>=t.days:progressDays>=t.days&&purchases.length>=t.count&&(!t.plusOnly||categories.size>=2),wasClaimed=claimed.includes(key+":"+t.id);
      return {...t,complete,claimed:wasClaimed,progress:Math.min(100,Math.round(t.activity==="review"?progressDays/t.days*100:Math.min(progressDays/t.days,purchases.length/t.count,t.plusOnly?categories.size/2:1)*100)),progressLabel:t.activity==="review"?progressDays+"/"+t.days+" дней с просмотром статистики":progressDays+"/"+t.days+" дней · "+purchases.length+"/"+t.count+" покупок"};
    });
  }
  function claim(id){const key=weekKey(),task=getWeekly().find(t=>t.id===id);if(!task||!task.complete||task.claimed)throw new Error("Задание ещё не выполнено или награда уже получена.");SavoraStore.update(data=>{if(!data.points)data.points={lifetimeEarned:0,balance:0,ledger:[],claimed:[]};const claimKey=key+":"+task.id;if(data.points.claimed.includes(claimKey))throw new Error("Награда уже получена.");data.points.lifetimeEarned+=task.reward;data.points.balance+=task.reward;data.points.claimed.push(claimKey);data.points.ledger.unshift({id:"task-"+claimKey,type:"earn",taskId:task.id,amount:task.reward,createdAt:new Date().toISOString(),week:key});});return task.reward;}
  function recordReview(){const now=new Date(),today=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");SavoraStore.update(data=>{if(!data.points)data.points={lifetimeEarned:0,balance:0,ledger:[],claimed:[]};if(!Array.isArray(data.points.reviewDays))data.points.reviewDays=[];if(!data.points.reviewDays.includes(today))data.points.reviewDays.push(today);});}
  function getWallet(){const p=SavoraStore.getData().points||{};return{lifetimeEarned:Number(p.lifetimeEarned||0),balance:Number(p.balance||0)};}
  window.SavoraTasks={getWeekly,claim,getWallet,weekKey,recordReview};
})();
