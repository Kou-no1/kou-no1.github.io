// RC78: collection of saved completion categories and opt-in self-reported reflections.
import {STORAGE_KEY,validateSave} from './core.mjs';
import {replaceSnapshot} from './storage-guard.mjs';
export const PASSPORT_KEY='manabitane.s09.passport.v1';
export const PASSPORT_MAX=4096;
const item=(id,title,art,goal,href,source,historyKey=null)=>Object.freeze({id,title,art,goal,href,source,historyKey});
const w=n=>'index.html?worksheet=S09-W'+n;
export const HISTORY_BADGES=Object.freeze([
 item('family','家計の探検家','interior-family','100コインの街の体験を完了し、記録を残す。',w('02'),'history','history'),
 item('market','買い物名人','interior-market','買い物を完了し、支払いや残額を確かめる。',w('01'),'history','shopping'),
 item('store','お店の経営体験','interior-store','5日間のお店経営を完了する。',w('03'),'history','store'),
 item('bank','お金のしくみ研究','interior-bank','銀行の体験を完了する。',w('04'),'history','bank'),
 item('mayor','街の予算会議','interior-mayor','市長の3年間の体験を完了する。',w('05'),'history','mayor'),
 item('logistics','物流の調査員','interior-logistics','物流ミッションを完了する。',w('06'),'history','logistics'),
 item('cycle','街のお金の観察者','city-map','街全体の5日間の体験を完了する。',w('07'),'history','cycle'),
 item('detective','経済調査隊','products/bread','資料を調べ、経済調査を完了する。',w('08'),'history','story'),
 item('trade','世界経済の探検家','trade-port','世界経済の体験を完了する。',w('09'),'history','trade')
]);
const stamp=(id,title,art,goal,href)=>item(id,title,art,goal,href,'reflection');
export const REFLECTION_BADGES=Object.freeze([
 stamp('journey','7つの仕事をつないだ','city-map','一日の結果を見て、お米とお金の流れを説明する。','city-journey.html'),
 ...[
  ['farm','農家','products/rice'],['factory','工場','interior-logistics'],['carrier','運送会社','trade-port'],['shop','お店','interior-store'],['home','家計','interior-family'],['city','市役所','interior-mayor'],['bank','銀行','interior-bank']
 ].map(([id,title,art])=>stamp('job-'+id,title+'の仕事を比較',''+art,'条件を一つ変え、変化した数字を説明する。','city-lab.html?mode=job')),
 stamp('event-harvest','収穫不足を調査','products/rice','収穫不足の影響と対応策の結果を比べ、理由を説明する。','city-lab.html?mode=event'),
 stamp('event-transport','配送障害を調査','trade-port','配送障害の影響と対応策の結果を比べ、理由を説明する。','city-lab.html?mode=event'),
 ...[
  ['lower','おつかい探検隊','interior-market'],['middle','お店の仕事','interior-store'],['upper','みんなの街','interior-mayor'],['advanced','経済の変化','trade-port']
 ].map(([id,title,art])=>stamp('story-'+id,title+'の物語',art,'2章を体験し、結果と理由を説明する。','learning-stories.html?band='+id)),
 stamp('free-city','5日間の自由経営','city-map','5日間の結果を比べ、選択と結果のつながりを説明する。','city-free.html')
]);
export const PASSPORT_BADGES=Object.freeze([...HISTORY_BADGES,...REFLECTION_BADGES]);
const ids=REFLECTION_BADGES.map(x=>x.id);
export const reflectionBadge=id=>REFLECTION_BADGES.find(x=>x.id===id);
function require(ok){if(!ok)throw Error('パスポートの形式が不正です');}
export function encodePassport(stamps){
 require(Array.isArray(stamps)&&stamps.every(x=>ids.includes(x))&&new Set(stamps).size===stamps.length);
 return JSON.stringify({version:1,stamps:ids.filter(id=>stamps.includes(id))});
}
export function decodePassport(raw){
 require(typeof raw==='string'&&raw.length>0&&raw.length<=PASSPORT_MAX);
 const data=JSON.parse(raw);
 require(data&&typeof data==='object'&&!Array.isArray(data)&&Object.keys(data).length===2&&data.version===1&&Object.hasOwn(data,'stamps'));
 return JSON.parse(encodePassport(data.stamps)).stamps;
}
export function readPassport(storage){
 let raw;
 try{raw=storage.getItem(PASSPORT_KEY);}catch{return {raw:null,stamps:[],error:'unreadable'};}
 if(raw===null)return {raw:null,stamps:[],error:null};
 try{return {raw,stamps:decodePassport(raw),error:null};}catch{return {raw,stamps:[],error:'invalid'};}
}
export function readHistory(storage){
 try{const raw=storage.getItem(STORAGE_KEY);return {state:raw===null?null:validateSave(JSON.parse(raw)),error:null};}
 catch{return {state:null,error:'unreadable'};}
}
export function collectionRows(history,passport){
 return PASSPORT_BADGES.map(b=>{
  const count=b.source==='history'?(b.historyKey==='history'?history.state?.history?.length:history.state?.[b.historyKey]?.history?.length)??0:0;
  const unknown=b.source==='history'?!!history.error:!!passport.error;
  return {...b,status:unknown?'unknown':b.source==='history'?(count>0?'earned':'open'):(passport.stamps.includes(b.id)?'earned':'open')};
 });
}
export function recordReflection(storage,id){
 if(!reflectionBadge(id))return {ok:false,reason:'invalid'};
 const old=readPassport(storage);
 if(old.error)return {ok:false,reason:old.error};
 if(old.stamps.includes(id))return {ok:true,already:true,stamps:old.stamps};
 const raw=encodePassport([...old.stamps,id]),result=replaceSnapshot(storage,PASSPORT_KEY,old.raw,raw);
 return result.ok?{ok:true,already:false,stamps:decodePassport(raw)}:result;
}
export function mergePassport(storage,expected,incoming){
 const old=readPassport(storage);
 if(old.error)return {ok:false,reason:old.error};
 if(old.raw!==expected)return {ok:false,reason:'changed'};
 let raw;try{raw=encodePassport([...new Set([...old.stamps,...incoming])]);}catch{return {ok:false,reason:'invalid'};}
 return replaceSnapshot(storage,PASSPORT_KEY,expected,raw);
}
export function clearPassport(storage,expected){return replaceSnapshot(storage,PASSPORT_KEY,expected,null);}
