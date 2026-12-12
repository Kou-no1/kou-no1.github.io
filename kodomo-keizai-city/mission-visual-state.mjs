import {getMission,missionCompare} from './mission-model.mjs';
export function startMission(id){
 const c=getMission(id);if(!c)throw Error('不明なミッション');
 return {id:c.id,env:c.initialEnv,a:c.initialA,b:c.initialB,step:0,shown:false,priority:null};
}
export function missionTransition(s,action,id){
 const c=getMission(s.id);if(!c)return s;
 if(action==='topic')return getMission(id)?startMission(id):s;
 if(action==='reset')return startMission(s.id);
 if(action==='step'){
  const n=Number(id);return Number.isInteger(n)&&n>=0&&n<=2?{...s,step:n,shown:false,priority:null}:s;
 }
 if(action==='next'&&s.step<2)return {...s,step:s.step+1,shown:false,priority:null};
 if(action==='back'&&s.step>0)return {...s,step:s.step-1,shown:false,priority:null};
 if(action==='env'&&s.step===0&&c.environments.some(x=>x.id===id))return {...s,env:id,shown:false,priority:null};
 if(action==='plan-a'&&s.step===1&&c.plans.some(x=>x.id===id))return {...s,a:id,shown:false,priority:null};
 if(action==='plan-b'&&s.step===2&&c.plans.some(x=>x.id===id))return {...s,b:id,shown:false,priority:null};
 if(action==='compare'&&s.step===2)return {...s,step:3,shown:true,priority:null};
 if(action==='priority'&&s.shown&&s.step===3&&c.priorities.some(x=>x.id===id))return {...s,priority:id};
 return s;
}
export function missionPresentation(s){
 const c=getMission(s.id);if(!c||!s.shown||s.step!==3)return null;
 const result=missionCompare(s.id,s.env,s.a,s.b);if(!result)return null;
 return {...result,labels:{env:c.environments.find(x=>x.id===s.env).label,a:c.plans.find(x=>x.id===s.a).label,b:c.plans.find(x=>x.id===s.b).label}};
}
