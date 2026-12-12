(function(g){'use strict';
// A storyboard uses the existing discrete concept model. It is not the pending generated video.
const D=typeof module==='object'?require('./data.js'):g.MUSEUM,G=typeof module==='object'?require('./gallery.js'):g.GALLERY;
const specs=[
 {id:'S58-VID-001',objectId:'ballpoint',title:'ノック式ボールペンの出入り',storyTitle:'ボールがインクを運ぶ',scope:'今見られる模式図は筆記のしくみです。ノック機構の保持・解除は未制作の別の教材です。',parts:['tip','ball','reservoir'],ref:'REF-S58-VID-001',referenceNeeds:'同じ1型式の収納・押下・保持・解除・復帰の接触図。筆記模型からカム形状を推定しない。'},
 {id:'S58-VID-002',objectId:'mechanical-pencil',title:'シャープペンシル・芯送り',storyTitle:'芯が出るまでを見よう',scope:'一般的なノック式の一例。すでに芯が入っている場合の段階モデルです。',parts:['chuck','ring','retainer'],ref:'REF-S58-VID-002',referenceNeeds:'1型式の通常ノックについてチャック・リング・戻り止めの相対位置と接触の資料。'},
 {id:'S58-VID-003',objectId:'zipper',title:'ファスナーの歯のかみ合い',storyTitle:'歯が合わさるまでを見よう',scope:'開閉を説明する模式図です。特定の金属歯・コイル方式の正確な歯形ではありません。',parts:['tape','slider','elements'],ref:'REF-S58-VID-003',referenceNeeds:'同一方式の歯形・左右の配列・スライダー通路・固定した歯数の独自モデル。'},
 {id:'S58-VID-004',objectId:'bicycle',title:'自転車のペダルから後輪へ',storyTitle:'回転が伝わるまでを見よう',scope:'前40歯・後20歯の既存理想模型です。予定映像の24/12歯・24/24歯の比較とは区別します。実走速度や摩擦は扱いません。',parts:['front','chain','rear'],ref:'REF-S58-VID-004',referenceNeeds:'同一軸位置と歯数を固定した参照モデル。24/12と24/24の比較用角度表を照合し、連続接触を別途検証する。'}
];
const assetManifest=Object.freeze({}); // Add only accepted production files after scientific/rights/media review.
const credit='🌱まなびたね/manabitane.jp';
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
function assetPath(spec,suffix){return 'assets/video/'+spec.id.toLowerCase()+'-v11-'+suffix;}
function approved(id,a){
 const spec=specs.find(s=>s.id===id);if(!spec||!a||a.id!==id||a.objectId!==spec.objectId||a.version!=='v1.1')return false;
 const date=a.reviewedAt;
 const record=a.reviewStatus==='approved-for-learning'&&a.rightsStatus==='cleared-for-app'&&a.sourceChecked===true&&a.allFramesChecked===true&&a.creditChecked===true&&a.credit===credit&&a.silent===true&&typeof a.reviewedBy==='string'&&!!a.reviewedBy.trim()&&typeof a.reviewNotes==='string'&&!!a.reviewNotes.trim()&&typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date&&Array.isArray(a.sourceUrls)&&a.sourceUrls.length>0&&a.sourceUrls.every(u=>typeof u==='string'&&/^https:\/\/[^\s/]+(?:\/[^\s]*)?$/.test(u))&&typeof a.transcript==='string'&&!!a.transcript.trim()&&a.referenceId===spec.ref&&hash(a.originalSha256);
 if(!record||a.widthPx!==1280||a.heightPx!==720||a.fps!==30||a.seconds!==24||a.frames!==720)return false;
 const file=(f,suffix)=>!!f&&f.path===assetPath(spec,suffix)&&hash(f.sha256)&&Number.isInteger(f.bytes)&&f.bytes>0;
 return file(a.mp4,'web.mp4')&&file(a.poster,'poster.webp')&&(a.webm===undefined||file(a.webm,'web.webm'));
}
function get(objectId){
 const spec=specs.find(s=>s.objectId===objectId),o=D.objects.find(o=>o.objectId===objectId);if(!spec||!o)return null;
 const stages=G.stages(o).map((s,i)=>{const part=o.parts.find(p=>p.partId===spec.parts[i]);if(!part)throw Error('missing storyboard part');return {index:i,name:s.name,desc:s.desc,partId:part.partId,partName:part.name,partRole:part.function};});
 const a=assetManifest[spec.id],ready=approved(spec.id,a);
 return {...spec,parts:spec.parts.slice(),stages,ready,asset:ready?JSON.parse(JSON.stringify(a)):null};
}
function fresh(id){return get(id)?{objectId:id,index:0}:null;}
function normalize(s,id){const p=get(id);return p&&s&&s.objectId===id&&Number.isInteger(s.index)&&s.index>=0&&s.index<p.stages.length?{objectId:id,index:s.index}:null;}
function step(s,command,value){const valid=normalize(s,s?.objectId);if(!valid)return null;const n=get(valid.objectId).stages.length,i=valid.index;let next;
 if(command==='next')next=Math.min(n-1,i+1);
 else if(command==='previous')next=Math.max(0,i-1);
 else if(command==='reset')next=0;
 else if(command==='select'&&Number.isInteger(value)&&value>=0&&value<n)next=value;
 else return null;
 return {objectId:valid.objectId,index:next};
}
// Model-reference angle tables: rational turns at 181 samples over 180 intervals.
// Not an encoded film; chain contact and actual frame art still require review.
function bicycleReference(front,rear){
 if(front!==24||![12,24].includes(rear))return null;
 return Array.from({length:181},(_,frame)=>({frame,timeSeconds:frame/30,frontTurns:frame/180,rearTurns:frame*front/(180*rear),chainPitches:frame*front/180}));
}
const api={ids:()=>specs.map(s=>s.objectId),get,fresh,normalize,step,approved,bicycleReference,credit};
if(typeof module==='object')module.exports=api;else g.EXHIBITFILMS=api;
})(globalThis);
