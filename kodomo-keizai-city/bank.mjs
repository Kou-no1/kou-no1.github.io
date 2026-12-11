// Fictional learning models; no real products, rates, credit or money.
export const BANK_COURSES=Object.freeze([
 {id:'account',title:'貯金の計画を立てよう',icon:'🏦',level:'入門',goal:'4か月、預ける・引き出す・使うを選び、目標への道のりを見よう。'},
 {id:'interest',title:'利息のしくみを比べよう',icon:'🌱',level:'基本・発展',goal:'同じ元金・年率・期間で、単利と複利の違いを確かめよう。'},
 {id:'loan',title:'借りたお金を返そう',icon:'📅',level:'発展',goal:'元金と利息を分けて、返済額と残りの借入を調べよう。'},
]);
export const BANK_MONTHS=4, BANK_START=40, BANK_INCOME=20, BANK_NECESSARY=12, BANK_GOAL=50;
export const BANK_PRINCIPALS=[100,200,300,400,500], BANK_RATES=[0,2,5,10], BANK_YEARS=[1,2,3,4,5,6,7,8,9,10], BANK_LOAN_YEARS=[2,4,5];
export const getBankCourse=id=>BANK_COURSES.find(c=>c.id===id);
export function bankRecommended(grade){return grade==='high'||grade==='j3'?'loan':grade?.startsWith('j')?'interest':'account';}
function requireBank(ok,message='銀行の入力が不正です'){if(!ok)throw Error(message);}
export function bankAccountReplay(decisions){
 requireBank(Array.isArray(decisions)&&decisions.length<=BANK_MONTHS);
 let wallet=BANK_START,deposit=0,spent=0,rows=[];
 for(const [i,d] of decisions.entries()){
  requireBank(d&&[0,4,8].includes(d.spend)&&Number.isInteger(d.transfer));
  const before=wallet,bankBefore=deposit,available=wallet+BANK_INCOME-BANK_NECESSARY-d.spend;
  requireBank(available>=0&&d.transfer>=-deposit&&d.transfer<=available,'残高を超える取引');
  wallet=available-d.transfer;deposit+=d.transfer;spent+=BANK_NECESSARY+d.spend;
  rows.push({month:i+1,before,bankBefore,income:BANK_INCOME,necessary:BANK_NECESSARY,spend:d.spend,transfer:d.transfer,wallet,deposit,total:wallet+deposit});
 }
 const verified=wallet>=0&&deposit>=0&&wallet+deposit===BANK_START+decisions.length*BANK_INCOME-spent;
 requireBank(verified,'貯金帳簿の不整合');
 return {wallet,deposit,spent,rows,month:decisions.length,complete:decisions.length===BANK_MONTHS,goal:BANK_GOAL,remaining:Math.max(0,BANK_GOAL-deposit),verified};
}
// Monetary values in hundredths of a coin (integer); each year's interest is floored to 0.01 C.
export function bankInterest(principal,rate,years){
 requireBank(BANK_PRINCIPALS.includes(principal)&&BANK_RATES.includes(rate)&&BANK_YEARS.includes(years));
 const initial=principal*100,annualSimple=Math.floor(initial*rate/100);let simple=initial,compound=initial,rows=[];
 for(let year=1;year<=years;year++){const compoundInterest=Math.floor(compound*rate/100);simple+=annualSimple;compound+=compoundInterest;rows.push({year,simpleInterest:annualSimple,compoundInterest,simple,compound});}
 return {initial,rate,years,simple,compound,difference:compound-simple,rows};
}
export function bankLoan(principal,rate,years){
 requireBank(BANK_PRINCIPALS.includes(principal)&&BANK_RATES.includes(rate)&&BANK_LOAN_YEARS.includes(years));
 const initial=principal*100;let remaining=initial,totalInterest=0,totalPaid=0,rows=[];
 for(let year=1;year<=years;year++){
  const opening=remaining,principalPaid=year===years?remaining:Math.floor(initial/years),interest=Math.floor(opening*rate/100),payment=principalPaid+interest;
  remaining-=principalPaid;totalInterest+=interest;totalPaid+=payment;rows.push({year,opening,principalPaid,interest,payment,remaining});
 }
 requireBank(remaining===0&&totalPaid===initial+totalInterest);
 return {initial,rate,years,remaining,totalInterest,totalPaid,rows};
}
export function bankDraft(mode){requireBank(getBankCourse(mode));return mode==='account'?{mode,stage:'plan',decisions:[],plan:{spend:0,transfer:0},note:''}:{mode,stage:'plan',params:{principal:100,rate:5,years:mode==='loan'?4:5},note:''};}
export function validateBankDraft(d){
 requireBank(d&&getBankCourse(d.mode)&&['plan','reflect'].includes(d.stage)&&typeof d.note==='string'&&d.note.length<=400);
 if(d.mode==='account'){
  const r=bankAccountReplay(d.decisions);
  requireBank((d.stage==='reflect')===r.complete);
  if(!r.complete)bankAccountReplay([...d.decisions,d.plan]);else requireBank(d.plan===null);
  return {mode:d.mode,stage:d.stage,decisions:d.decisions.map(x=>({spend:x.spend,transfer:x.transfer})),plan:r.complete?null:{spend:d.plan.spend,transfer:d.plan.transfer},note:d.note};
 }
 const p=d.params;requireBank(p);(d.mode==='interest'?bankInterest:bankLoan)(p.principal,p.rate,p.years);
 return {mode:d.mode,stage:d.stage,params:{principal:p.principal,rate:p.rate,years:p.years},note:d.note};
}
export function bankAdjust(d,key,value){
 if(!d||d.stage!=='plan')return null;
 try{let n;if(d.mode==='account'){
  const plan={...d.plan};if(key==='spend'){if(![0,4,8].includes(value))return null;plan.spend=value;}else if(key==='transfer'){if(!Number.isInteger(value)||![1,-1,5,-5].includes(value))return null;plan.transfer+=value;}else return null;
  n={...d,plan};
 }else{if(!['principal','rate','years'].includes(key))return null;n={...d,params:{...d.params,[key]:value}};}
 return validateBankDraft(n);}catch{return null;}
}
export function bankAdvance(d){if(!d||d.stage!=='plan')return null;try{const valid=validateBankDraft(d);if(valid.mode!=='account')return {...valid,stage:'reflect'};const decisions=[...valid.decisions,valid.plan],complete=decisions.length===BANK_MONTHS;return validateBankDraft({...valid,decisions,stage:complete?'reflect':'plan',plan:complete?null:{spend:0,transfer:0}});}catch{return null;}}
export function bankFresh(){return {draft:null,history:[]};}
export function validateBankSave(v){if(v===undefined)return bankFresh();requireBank(v&&Array.isArray(v.history)&&v.history.length<=30);const history=v.history.map(e=>{requireBank(e&&typeof e.id==='string'&&e.id.length>0&&e.id.length<=100&&typeof e.time==='string'&&Number.isFinite(Date.parse(e.time)));const data=validateBankDraft(e.data);requireBank(data.stage==='reflect');return {id:e.id,time:e.time,data};});requireBank(new Set(history.map(e=>e.id)).size===history.length);return {draft:v.draft===null?null:validateBankDraft(v.draft),history};}
