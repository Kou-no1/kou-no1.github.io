import {getMapCase,mapResult} from './economy-map.mjs';
export function mapGraph(result){
 if(!result||!Array.isArray(result.groups)||!result.groups.length)throw Error('つながりがありません');
 const known=new Map(),links=[],groups=[];
 let number=0;
 for(const [index,group] of result.groups.entries()){
  if(!Array.isArray(group)||!group.length)throw Error('空の段階');
  const next=group.map(n=>{
   if(known.has(n.id)||!Array.isArray(n.from)||!Number.isFinite(n.before)||!Number.isFinite(n.value)||!Number.isFinite(n.delta)||n.value-n.before!==n.delta)throw Error('不正な項目');
   const parents=n.from.map(id=>{const p=known.get(id);if(!p)throw Error('先に表示されない関係');return {id:p.id,number:p.number,title:p.title};});
   if((index===0&&parents.length)||(index>0&&!parents.length))throw Error('不正な始点');
   const node={...n,number:++number,level:index+1,parents};
   for(const p of parents)links.push({from:p.id,to:n.id});
   return node;
  });
  for(const n of next){if(known.has(n.id))throw Error('重複項目');known.set(n.id,n);}
  groups.push(next);
 }
 if(!known.has(result.target.id))throw Error('予想対象がありません');
 return {groups,links,target:known.get(result.target.id),total:number};
}
export function createMapState(id){
 const c=getMapCase(id);if(!c)throw Error('不明なテーマ');
 return {id:c.id,choice:c.initial,prediction:null,visibleLevels:0};
}
export function mapTransition(state,action,id){
 const c=getMapCase(state.id);if(!c)return state;
 if(action==='topic')return getMapCase(id)?createMapState(id):state;
 if(action==='reset')return {...state,prediction:null,visibleLevels:0};
 if(action==='choice')return c.values.some(v=>v.id===id)?{...state,choice:id,prediction:null,visibleLevels:0}:state;
 if(action==='predict')return ['up','same','down'].includes(id)?{...state,prediction:id,visibleLevels:0}:state;
 if(!['up','same','down'].includes(state.prediction))return state;
 const max=mapResult(c.id,state.choice).groups.length;
 if(action==='reveal'&&state.visibleLevels===0)return {...state,visibleLevels:1};
 if(action==='next'&&state.visibleLevels>0&&state.visibleLevels<max)return {...state,visibleLevels:state.visibleLevels+1};
 if(action==='all'&&state.visibleLevels>0&&state.visibleLevels<max)return {...state,visibleLevels:max};
 return state;
}
export function signedDelta(n,unit){
 const direction=n>0?'up':n<0?'down':'same';
 return {direction,sign:n>0?'+':n<0?'−':'±',amount:Math.abs(n),unit:unit==='%'?'ポイント':unit};
}
