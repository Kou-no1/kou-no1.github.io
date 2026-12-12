(function(g){'use strict';
const D=typeof module==='object'?require('./data.js'):g.MUSEUM;
const plans=[
 {id:'first',title:'はじめての探検',level:'幼児・低学年と大人',time:'10分程度',ids:['ballpoint','zipper','umbrella'],goal:'中にある部品と、目に見える動きを結びつけよう。',talk:'どこが動く？ 何のために動く？'},
 {id:'school',title:'学校の道具のひみつ',level:'小学生',time:'20分程度',ids:['mechanical-pencil','stapler','scissors'],goal:'力を伝える部品や、働きの違いを説明しよう。',talk:'もしその部品がなければ、何が変わる？'},
 {id:'motion',title:'回転と力のつながり',level:'小学校高学年・中学生の発展',time:'45分程度',ids:['bicycle','spur-gears','pulley-system'],goal:'入力と出力の違いを比較し、模型で根拠を確かめよう。',talk:'どの条件が変わると、動きが変わる？'},
 {id:'energy',title:'電気とエネルギーの流れ',level:'小学校高学年・中高生の発展',time:'20〜45分程度',ids:['motor','generator','electromagnet'],goal:'電気・運動・磁力の関係を模型で比べよう。',talk:'入力と出力を入れ替えると、どんな違いがある？'},
 {id:'light',title:'光がつくる像',level:'小学校高学年・中高生の発展',time:'20〜45分程度',ids:['camera','microscope','telescope'],goal:'光が通る道とレンズの役割を比べよう。',talk:'何を見やすくするために、どんな工夫がある？'},
 {id:'fluid',title:'空気と水を動かす',level:'小学生・中学生の発展',time:'20〜45分程度',ids:['hand-pump','trigger-sprayer','hydraulic'],goal:'押す力や弁の働きが、空気・液体の動きにつながることを模型で確かめよう。',talk:'どこから入り、どこへ移動する？'}
];
const byId=new Map(D.objects.map(o=>[o.objectId,o]));
const copy=x=>JSON.parse(JSON.stringify(x));
function card(id){
 if(typeof id!=='string'||!byId.has(id))return null;
 const o=byId.get(id);
 const routes=Object.fromEntries(['open','gallery','workbook','part-quiz'].map(k=>[k,'./#/'+k+'/'+encodeURIComponent(id)]));
 return {id,name:o.name,reading:o.reading,shelf:o.shelf,intro:o.intro,question:o.question,choices:o.choices.slice(),answer:o.answer,explanation:o.explanation,safety:o.safety,parts:o.parts.map(p=>({id:p.partId,name:p.name,role:p.function})),image:'assets/exterior/'+id+'.webp',sources:o.sources.map(s=>({title:s.title,url:s.url,checkedAt:s.checkedAt})),routes};
}
function list(){return D.objects.map(o=>card(o.objectId));}
function plan(id){const p=plans.find(x=>x.id===id);return p?copy(p):null;}
function allPlans(){return plans.map(copy);}
function selected(id){return card(id)||card('ballpoint');}
const api={card,list,plan,allPlans,selected};
if(typeof module==='object')module.exports=api;else g.MUSEUMGUIDE=api;
})(globalThis);
