// Original teaching model, not real business advice. Fixed model version; replay decisions to derive records.
export const SHOPS=Object.freeze([
 {id:'stationery',title:'文房具屋さん',item:'ノート',icon:'📒',level:'入門',start:60,fee:4,costs:[3,3,3,3,3],demand:[7,8,6,9,7],basePrice:6,minPrice:3,maxPrice:10,defaultPrice:6,cap:12,description:'仕入れたノートを数日かけて売ろう。売上と利益の違いを発見！'},
 {id:'snacks',title:'おかし屋さん',item:'個包装の焼き菓子',icon:'🍪',level:'比較',start:64,fee:5,costs:[3,3,4,4,3],demand:[6,9,8,5,10],basePrice:7,minPrice:3,maxPrice:11,defaultPrice:7,cap:12,description:'材料の値段や、お客さんの希望数が変わる街。仕入れと売価を考えよう。'},
 {id:'garden',title:'園芸用品店',item:'植木鉢',icon:'🪴',level:'発展',start:75,fee:6,costs:[4,5,5,6,4],demand:[8,5,10,6,9],basePrice:8,minPrice:4,maxPrice:12,defaultPrice:8,cap:12,description:'仕入れ値の変動と在庫の繰り越しを見ながら経営を続けよう。'}
]);
export const SHOP_DAYS=5;
export const getShop=id=>SHOPS.find(s=>s.id===id);
export function shopRecommended(grade){return ['j1','j2','j3','high'].includes(grade)?'garden':['p5','p6'].includes(grade)?'snacks':'stationery';}
export function shopFresh(){return {draft:null,history:[]};}
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const sum=(a,key)=>a.reduce((n,x)=>n+x[key],0);
function opening(s){return {cash:s.start,lots:[],sales:0,expense:0,purchases:0,cogs:0,profit:0,units:0,unmet:0};}
function capacity(s,b,day){return Math.max(0,Math.min(s.cap-sum(b.lots,'qty'),Math.floor((b.cash-s.fee*(SHOP_DAYS-day))/s.costs[day])));}
export function shopReplay(id,decisions){const s=getShop(id);if(!s||!Array.isArray(decisions)||decisions.length>SHOP_DAYS)throw Error('不明な店舗記録');let b=opening(s),rows=[];
 for(let day=0;day<decisions.length;day++){
  const d=decisions[day];if(!d||!int(d.price,s.minPrice,s.maxPrice)||!int(d.qty,0,capacity(s,b,day)))throw Error('価格または仕入れ数が範囲外');
  const cashBefore=b.cash,stockBefore=sum(b.lots,'qty'),purchase=d.qty*s.costs[day];const lots=b.lots.map(x=>({...x}));if(d.qty)lots.push({qty:d.qty,cost:s.costs[day]});
  const demand=Math.max(0,s.demand[day]+s.basePrice-d.price);const sold=Math.min(demand,stockBefore+d.qty),sales=sold*d.price;let left=sold,cogs=0;
  for(const lot of lots){const take=Math.min(left,lot.qty);lot.qty-=take;left-=take;cogs+=take*lot.cost;}
  const remaining=lots.filter(x=>x.qty>0),stock=sum(remaining,'qty'),stockValue=remaining.reduce((n,x)=>n+x.qty*x.cost,0),profit=sales-cogs-s.fee,cash=cashBefore-purchase-s.fee+sales;
  b={cash,lots:remaining,sales:b.sales+sales,expense:b.expense+s.fee,purchases:b.purchases+purchase,cogs:b.cogs+cogs,profit:b.profit+profit,units:b.units+sold,unmet:b.unmet+demand-sold};
  if(cash<0||cash<s.fee*(SHOP_DAYS-day-1)||stock<0||stock>s.cap||s.start+b.sales-b.purchases-b.expense!==cash||b.purchases-b.cogs!==stockValue||s.start+b.profit!==cash+stockValue)throw Error('帳簿の不整合');
  rows.push({day:day+1,price:d.price,qty:d.qty,cost:s.costs[day],cashBefore,stockBefore,purchase,demand,sold,unmet:demand-sold,sales,cogs,fee:s.fee,profit,cash,stock,stockValue});
 }
 const day=decisions.length,stock=sum(b.lots,'qty'),stockValue=b.lots.reduce((n,x)=>n+x.qty*x.cost,0);return {...b,stock,stockValue,rows,day,complete:day===SHOP_DAYS,maxBuy:day===SHOP_DAYS?0:capacity(s,b,day),reserve:(SHOP_DAYS-day)*s.fee,verified:s.start+b.sales-b.purchases-b.expense===b.cash&&b.purchases-b.cogs===stockValue&&s.start+b.profit===b.cash+stockValue};
}
export function shopDraft(id){const s=getShop(id);if(!s)throw Error('不明なお店');return {model:1,shop:id,decisions:[],plan:{qty:0,price:s.defaultPrice},stage:'plan',note:''};}
export function validateShopDraft(d){if(!d||d.model!==1||typeof d.note!=='string'||d.note.length>400||!['plan','report','reflect'].includes(d.stage))throw Error('不明な店舗の途中記録');const s=getShop(d.shop),r=shopReplay(d.shop,d.decisions);if((d.stage==='plan'&&r.complete)||(d.stage==='report'&&!r.day)||(d.stage==='reflect'&&!r.complete))throw Error('途中記録の段階が不正');if(!d.plan||!int(d.plan.qty,0,d.stage==='plan'?r.maxBuy:s.cap)||!int(d.plan.price,s.minPrice,s.maxPrice))throw Error('仕入れ計画の形式が不正');if(d.stage!=='plan'&&(d.plan.qty!==0||d.plan.price!==s.defaultPrice))throw Error('未確定の計画');return {model:1,shop:d.shop,decisions:d.decisions.map(x=>({qty:x.qty,price:x.price})),plan:{qty:d.plan.qty,price:d.plan.price},stage:d.stage,note:d.note};}
export function shopAdjust(d,key,delta){d=validateShopDraft(d);if(d.stage!=='plan'||!['qty','price'].includes(key)||![-1,1].includes(delta))return null;const s=getShop(d.shop),r=shopReplay(d.shop,d.decisions),value=d.plan[key]+delta;if(!int(value,key==='qty'?0:s.minPrice,key==='qty'?r.maxBuy:s.maxPrice))return null;return {...d,plan:{...d.plan,[key]:value}};}
export function shopOpenDay(d){d=validateShopDraft(d);if(d.stage!=='plan')return null;const s=getShop(d.shop),decisions=[...d.decisions,{...d.plan}];shopReplay(d.shop,decisions);return {...d,decisions,stage:'report',plan:{qty:0,price:s.defaultPrice}};}
export function shopNext(d){d=validateShopDraft(d);if(d.stage!=='report')return null;return {...d,stage:d.decisions.length===SHOP_DAYS?'reflect':'plan'};}
export function validateShopSave(value){if(value===undefined)return shopFresh();if(!value||!Array.isArray(value.history)||value.history.length>30)throw Error('店舗記録の形式が不正');const history=value.history.map(e=>{if(!e||typeof e.id!=='string'||!e.id.length||e.id.length>100||typeof e.time!=='string'||!Number.isFinite(Date.parse(e.time)))throw Error('不明な店舗記録');const data=validateShopDraft(e.data);if(data.stage!=='reflect')throw Error('未完了の店舗記録');return {id:e.id,time:e.time,data};});if(new Set(history.map(e=>e.id)).size!==history.length)throw Error('重複する店舗記録');return {draft:value.draft===null?null:validateShopDraft(value.draft),history};}
