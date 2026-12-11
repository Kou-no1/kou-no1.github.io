import {tradeFresh,validateTradeSave} from './trade.mjs';
import {storyFresh,validateStorySave} from './story.mjs';
import {cycleFresh,validateCycleSave} from './cycle.mjs';
import {logisticsFresh,validateLogisticsSave} from './logistics.mjs';
import {mayorFresh,validateMayorSave} from './mayor.mjs';
import {bankFresh,validateBankSave} from './bank.mjs';
import {shopFresh,validateShopSave} from './shop.mjs';
import {marketFresh,validateMarketSave} from './shopping.mjs';
// S09: a deterministic, fictional, closed 100-coin teaching model.
export const VERSION = '1.0.0-rc.34';
export const STORAGE_KEY = 'manabitane.s09.economy-city.v1';
export const ACCOUNTS = Object.freeze({home:'家計',shop:'お店',city:'行政',outside:'街の外・サービス提供者'});
export const START = Object.freeze({home:50,shop:35,city:15,outside:0});
export const SCENARIOS = Object.freeze([
 {id:'normal',title:'いつもの一日',description:'まずは、100コインのお金の流れを見てみよう。',wage:10,cost:3,need:2,tax:10,level:'入門'},
 {id:'cost-up',title:'仕入れ値が上がった日',description:'材料が高くなると、店や家計の選択はどう変わる？',wage:10,cost:4,need:2,tax:10,level:'比較'},
 {id:'more-needs',title:'必要な品が増えた日',description:'いつもより必要な品が1個多い日。予算を考え直そう。',wage:10,cost:3,need:3,tax:10,level:'比較'},
 {id:'tax-zero',title:'売上に税をかけない街',description:'この仮想モデルで、税のない場合の行政予算を比較しよう。',wage:10,cost:3,need:2,tax:0,level:'発展'},
 {id:'tax-high',title:'売上への税が20%の街',description:'この仮想モデルで、税と店・公共サービスの予算を比べよう。',wage:10,cost:3,need:2,tax:20,level:'発展'},
]);
export const SERVICES = Object.freeze([
 {id:'library',name:'図書館',cost:6,icon:'📚',benefit:'本や情報を利用できる場所を支える'},
 {id:'road',name:'道路の整備',cost:8,icon:'🚍',benefit:'移動や物流に使う道路を整える'},
 {id:'park',name:'公園の管理',cost:4,icon:'🌳',benefit:'みんなが使う遊び場や休憩場所を守る'},
 {id:'water',name:'水の設備',cost:10,icon:'💧',benefit:'生活に必要な水の設備を整える'},
]);
export const LESSONS = Object.freeze([
 {id:'allowance',title:'おこづかいを使おう',icon:'🪙',goal:'必要なものと、ほしいものを考え、残るお金を見よう。',topic:'お金の使い方',scenario:'normal',stage:'home',kind:'入門'},
 {id:'shop',title:'パン屋さんをひらこう',icon:'🥐',goal:'仕入れ・売上・支出と、店に残るお金の関係を考えよう。',topic:'買い物と店の仕事',scenario:'normal',stage:'shop',kind:'体験'},
 {id:'budget',title:'100コインでくらそう',icon:'🏠',goal:'必要なものを優先し、いくら残しておくか計画しよう。',topic:'物や金銭の計画的な使い方',scenario:'normal',stage:'home',kind:'体験'},
 {id:'city',title:'みんなの街を支えよう',icon:'🏛️',goal:'税がどこへ入り、公共サービスの選択につながるか見よう。',topic:'公共サービスと財政',scenario:'normal',stage:'city',kind:'体験'},
 {id:'prices',title:'値段が変わったら？',icon:'🏪',goal:'材料費・価格・買う数が変わると、家計と店はどうなる？',topic:'価格と収支の比較',scenario:'cost-up',stage:'shop',kind:'発展'},
 {id:'policy',title:'税のある街とない街',icon:'⚖️',goal:'条件をそろえて税率だけを変え、各勘定の変化と使える予算を比較しよう。',topic:'税・財政の比較',scenario:'tax-zero',stage:'city',kind:'発展'},
]);
// Developmental guidance, not a claim that every course is a mandatory grade unit.
export const GRADES = Object.freeze([
 ...Array.from({length:6},(_,i)=>({id:'p'+(i+1),label:'小'+(i+1),lessons:i<2?['allowance','shop']:i<4?['shop','allowance','city']:['budget','shop','city','prices'],basis:i<2?'生活の中のお金（発達段階別）':i<4?'地域の仕事・買い物への接続（関連学習）':'家庭科「物や金銭の使い方と買物」への関連学習'})),
 ...Array.from({length:3},(_,i)=>({id:'j'+(i+1),label:'中'+(i+1),lessons:['prices','budget','city','policy'],basis:'技術・家庭／社会（公民）への関連・発展学習。履修時期は学校により異なる。'})),
 {id:'high',label:'高校',lessons:['policy','prices','budget','city'],basis:'家庭科の家計管理・公共の経済分野への関連・発展学習'},
 {id:'free',label:'自由にえらぶ',lessons:LESSONS.map(x=>x.id),basis:'学年を問わず好きなテーマから始められます。'}
]);
export const getScenario=id=>SCENARIOS.find(s=>s.id===id);
export const getLesson=id=>LESSONS.find(s=>s.id===id);
export function defaults(scenario='normal',lesson='budget') {return {scenario,lesson,stock:4,price:8,buy:2,services:['library'],prediction:'',note:''};}
export function validateInput(input){
 if(!input||typeof input!=='object'||!getScenario(input.scenario)||!getLesson(input.lesson))throw Error('不明なミッション');
 for(const [k,min,max] of [['stock',1,6],['price',5,12],['buy',0,6]]) if(!Number.isInteger(input[k])||input[k]<min||input[k]>max)throw Error('数値の範囲外: '+k);
 if(!Array.isArray(input.services)||new Set(input.services).size!==input.services.length||input.services.some(s=>!SERVICES.some(t=>t.id===s)))throw Error('不明な公共サービス');
 for(const key of ['prediction','note']) if(typeof input[key]!=='string'||input[key].length>400)throw Error('メモの形式が違います');
 return input;
}
export function simulate(input){
 validateInput(input);const s=getScenario(input.scenario),balances={...START},ledger=[],errors=[];
 function transfer(from,to,amount,label){if(!Number.isInteger(amount)||amount<0||balances[from]<amount)throw Error('残高不足または不正な取引: '+label);if(!amount)return;balances[from]-=amount;balances[to]+=amount;ledger.push({from,to,amount,label});}
 const maxStock=Math.min(6,Math.floor((START.shop-s.wage)/s.cost));
 const stock=Math.min(input.stock,maxStock);if(stock!==input.stock)errors.push(`仕入れの予算が足りないため、最大${maxStock}個までです。`);
 transfer('shop','outside',stock*s.cost,'商品の仕入れ');transfer('shop','home',s.wage,'仕事の報酬');
 const maxBuy=Math.min(stock,Math.floor(balances.home/input.price));const bought=Math.min(input.buy,maxBuy);
 if(bought!==input.buy)errors.push(`在庫または家計の予算に合わせ、購入は最大${maxBuy}個です。`);
 const sales=bought*input.price;transfer('home','shop',sales,'商品の買い物');
 const tax=Math.floor(sales*s.tax/100);transfer('shop','city',tax,'モデル税（売上を基準）');
 const publicBudget=balances.city;const chosen=SERVICES.filter(x=>input.services.includes(x.id));const serviceCost=chosen.reduce((sum,v)=>sum+v.cost,0);
 const affordable=serviceCost<=publicBudget; if(!affordable)errors.push('公共サービスの合計が予算を超えています。選び直しましょう。');
 if(affordable)for(const v of chosen)transfer('city','outside',v.cost,v.name+'の費用');
 const accounts=Object.keys(START).map(id=>{const incoming=ledger.filter(x=>x.to===id).reduce((a,x)=>a+x.amount,0),outgoing=ledger.filter(x=>x.from===id).reduce((a,x)=>a+x.amount,0);return {id,initial:START[id],incoming,outgoing,final:balances[id]}});
 const total=Object.values(balances).reduce((a,b)=>a+b,0);const verified=total===100&&accounts.every(a=>a.initial+a.incoming-a.outgoing===a.final&&a.final>=0);
 return {balances,ledger,accounts,stock,bought,maxStock,maxBuy,sales,tax,publicBudget,serviceCost,affordable,needed:s.need,needMet:bought>=s.need,neededBought:Math.min(bought,s.need),optionalBought:Math.max(0,bought-s.need),unsold:stock-bought,stockCost:stock*s.cost,wage:s.wage,shopCashChange:balances.shop-START.shop,total,verified,errors};
}
export function compare(a,b){return Object.fromEntries(Object.keys(START).map(k=>[k,b.balances[k]-a.balances[k]]));}
export function fresh(){return {version:1,grade:null,draft:null,history:[],contrast:false,shopping:marketFresh(),store:shopFresh(),bank:bankFresh(),mayor:mayorFresh(),logistics:logisticsFresh(),cycle:cycleFresh(),story:storyFresh(),trade:tradeFresh()};}
export function validateSave(data){
 if(!data||data.version!==1||!Array.isArray(data.history)||data.history.length>30||typeof data.contrast!=='boolean'||(data.grade!==null&&!GRADES.some(g=>g.id===data.grade)))throw Error('保存形式が異なります');
 function checkEntry(e){if(!e||typeof e.id!=='string'||e.id.length>100||typeof e.time!=='string'||!Number.isFinite(Date.parse(e.time)))throw Error('記録形式が異なります');validateInput(e.input);const result=simulate(e.input);if(result.errors.length)throw Error('未確定の結果');return {id:e.id,time:e.time,input:{...e.input,services:[...e.input.services]}}}
 const history=data.history.map(checkEntry);if(new Set(history.map(x=>x.id)).size!==history.length)throw Error('重複する記録');
 let draft=null;if(data.draft!==null){validateInput(data.draft?.input);if(!Number.isInteger(data.draft.step)||data.draft.step<0||data.draft.step>3)throw Error('不明な途中記録');draft={step:data.draft.step,input:{...data.draft.input,services:[...data.draft.input.services]}}}
 return {version:1,grade:data.grade,draft,history,contrast:data.contrast,shopping:validateMarketSave(data.shopping),store:validateShopSave(data.store),bank:validateBankSave(data.bank),mayor:validateMayorSave(data.mayor),logistics:validateLogisticsSave(data.logistics),cycle:validateCycleSave(data.cycle),story:validateStorySave(data.story),trade:validateTradeSave(data.trade)};
}
