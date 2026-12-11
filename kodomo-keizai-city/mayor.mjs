// S09 Phase 5A: independent fictional municipal budget model. Integer coins.
export const MAYOR_YEARS=3, MAYOR_START=20, MAYOR_RATES=Object.freeze([5,10,15]), MAYOR_LEVELS=Object.freeze([0,4,8,12]);
export const MAYOR_SERVICES=Object.freeze([
 {id:'school',name:'学校・教育',icon:'🏫',benefit:'学習環境や通学の支援'},
 {id:'health',name:'医療・福祉',icon:'🏥',benefit:'健康相談や暮らしの支援'},
 {id:'roads',name:'道路・交通',icon:'🚌',benefit:'安全な移動や道路の補修'},
 {id:'water',name:'水・防災',icon:'💧',benefit:'水の設備や防災への備え'},
 {id:'culture',name:'図書館・公園',icon:'📚',benefit:'読書や交流、休憩の場所'}
]);
// Each year has a fictional taxable base, external revenue, basic service cost, and additional funding requests.
const year=(base,grant,basic,requests,description)=>({base,grant,basic,requests:Object.fromEntries(MAYOR_SERVICES.map((s,i)=>[s.id,requests[i]])),description});
export const MAYOR_SCENARIOS=Object.freeze([
 {id:'everyday',title:'みんなが暮らす街',icon:'🏘️',level:'入門',goal:'限られた予算を5つのサービスに配分する。',years:[year(200,20,24,[8,8,8,8,4],'学校や道路など、身近なサービスを支える計画を立てよう。'),year(220,20,24,[8,12,8,4,8],'健康相談の要望が増えました。'),year(200,20,24,[8,8,4,12,8],'水の設備を点検・補修したいという要望が出ました。')]},
 {id:'growing',title:'人口が増える街',icon:'🏙️',level:'比較',goal:'税収と住民の要望が変わるときの配分を考える。',years:[year(200,20,24,[8,8,4,4,4],'新しい家が増えています。'),year(260,20,28,[12,8,12,8,4],'児童数と交通量が増えました。'),year(300,20,32,[12,12,12,8,8],'基礎サービスの費用も増えました。')]},
 {id:'repair',title:'設備を直す街',icon:'🛠️',level:'発展',goal:'修繕費が増えるときに、翌年への備えを考える。',years:[year(220,20,24,[8,8,8,8,4],'古くなった設備の点検を始めます。'),year(180,20,32,[4,8,12,12,4],'道路や水の設備の修繕が必要になりました。'),year(200,24,28,[8,12,8,8,8],'外部からの支援が増えました。次の備えも考えよう。')]}
]);
export const getMayorScenario=id=>MAYOR_SCENARIOS.find(s=>s.id===id);
export const mayorRecommended=grade=>grade==='high'||grade==='j3'?'repair':grade?.startsWith('j')?'growing':'everyday';
function requireMayor(ok,msg='街の予算の入力が不正です'){if(!ok)throw Error(msg);}
const zero=()=>Object.fromEntries(MAYOR_SERVICES.map(s=>[s.id,0]));
const cleanPlan=p=>({rate:p.rate,allocations:Object.fromEntries(MAYOR_SERVICES.map(s=>[s.id,p.allocations[s.id]]))});
export function mayorReplay(scenario,decisions){
 const s=getMayorScenario(scenario);requireMayor(s&&Array.isArray(decisions)&&decisions.length<=MAYOR_YEARS);
 let balance=MAYOR_START,rows=[],totalTax=0,totalGrant=0,totalBasic=0,totalExtra=0,totals=zero(),requests=zero(),totalUnfunded=zero();
 for(const [i,p] of decisions.entries()){
  const y=s.years[i];requireMayor(p&&MAYOR_RATES.includes(p.rate)&&p.allocations&&Object.keys(p.allocations).length===MAYOR_SERVICES.length);
  requireMayor(MAYOR_SERVICES.every(v=>MAYOR_LEVELS.includes(p.allocations[v.id])&&p.allocations[v.id]<=y.requests[v.id]));
  const opening=balance,tax=Math.floor(y.base*p.rate/100),taxpayerRemaining=y.base-tax,revenue=tax+y.grant,available=opening+revenue-y.basic,extra=Object.values(p.allocations).reduce((a,b)=>a+b,0);
  requireMayor(available>=0&&extra<=available,'追加予算を超えています');balance=available-extra;
  const gap=Object.fromEntries(MAYOR_SERVICES.map(v=>[v.id,y.requests[v.id]-p.allocations[v.id]]));
  for(const v of MAYOR_SERVICES){totals[v.id]+=p.allocations[v.id];requests[v.id]+=y.requests[v.id];totalUnfunded[v.id]+=gap[v.id];}
  totalTax+=tax;totalGrant+=y.grant;totalBasic+=y.basic;totalExtra+=extra;
  rows.push({year:i+1,opening,base:y.base,rate:p.rate,tax,taxpayerRemaining,grant:y.grant,revenue,basic:y.basic,available,extra,allocations:cleanPlan(p).allocations,requests:{...y.requests},gap,closing:balance});
 }
 const verified=balance===MAYOR_START+totalTax+totalGrant-totalBasic-totalExtra&&rows.every(r=>r.opening+r.tax+r.grant-r.basic-r.extra===r.closing&&r.closing>=0&&r.base===r.tax+r.taxpayerRemaining)&&MAYOR_SERVICES.every(v=>totals[v.id]+totalUnfunded[v.id]===requests[v.id]);
 requireMayor(verified,'帳簿の不整合');return {scenario,year:rows.length,complete:rows.length===MAYOR_YEARS,balance,rows,totalTax,totalGrant,totalBasic,totalExtra,totals,requests,totalUnfunded,verified};
}
export function mayorDraft(scenario){requireMayor(getMayorScenario(scenario));return {scenario,stage:'plan',decisions:[],plan:{rate:10,allocations:zero()},note:''};}
export function validateMayorDraft(d){
 requireMayor(d&&getMayorScenario(d.scenario)&&['plan','reflect'].includes(d.stage)&&typeof d.note==='string'&&d.note.length<=400);
 const r=mayorReplay(d.scenario,d.decisions);requireMayor((d.stage==='reflect')===r.complete);
 if(r.complete)requireMayor(d.plan===null);else mayorReplay(d.scenario,[...d.decisions,d.plan]);
 return {scenario:d.scenario,stage:d.stage,decisions:d.decisions.map(cleanPlan),plan:r.complete?null:cleanPlan(d.plan),note:d.note};
}
export function mayorAdjust(d,key,value){if(d?.stage!=='plan')return null;try{const p=cleanPlan(d.plan);if(key==='rate'){if(!MAYOR_RATES.includes(value))return null;p.rate=value;}else{if(!MAYOR_SERVICES.some(s=>s.id===key)||![-4,4].includes(value))return null;p.allocations[key]+=value;}return validateMayorDraft({...d,plan:p});}catch{return null;}}
export function mayorAdvance(d){if(d?.stage!=='plan')return null;try{const v=validateMayorDraft(d),decisions=[...v.decisions,v.plan],complete=decisions.length===MAYOR_YEARS;return validateMayorDraft({...v,decisions,stage:complete?'reflect':'plan',plan:complete?null:{rate:10,allocations:zero()}});}catch{return null;}}
export function mayorFresh(){return {draft:null,history:[]};}
export function validateMayorSave(v){if(v===undefined)return mayorFresh();requireMayor(v&&Array.isArray(v.history)&&v.history.length<=30);const history=v.history.map(e=>{requireMayor(e&&typeof e.id==='string'&&e.id.length>0&&e.id.length<=100&&typeof e.time==='string'&&Number.isFinite(Date.parse(e.time)));const data=validateMayorDraft(e.data);requireMayor(data.stage==='reflect');return {id:e.id,time:e.time,data};});requireMayor(new Set(history.map(e=>e.id)).size===history.length);return {draft:v.draft===null?null:validateMayorDraft(v.draft),history};}
