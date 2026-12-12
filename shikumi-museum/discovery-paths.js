(function(g){'use strict';
// Guided observation reuses the existing canonical models. It never writes storage,
// promotes old progress, records speech, or treats a result as an ability diagnosis.
const node=typeof module==='object';
const D=node?require('./data.js'):g.MUSEUM;
const S=node?require('./section-lab.js'):g.SECTIONLAB;
const P=node?require('./part-lab.js'):g.PARTLAB;
const M=node?require('./motion-lab.js'):g.MOTIONLAB;
const T=node?require('./structure-study.js'):g.STRUCTURESTUDY;
const phases=['predict','observe','reason','transfer','reflect','complete'];
const MAX_SEED=2147483647, MAX_ATTEMPTS=50, MAX_STATE_TEXT=12000, MAX_COLLECTION_TEXT=64000;
const abilityStatus='provisional-r10-unmatched-research-master-v0.2';
const capabilityNote='能力IDはR10に基づく暫定対応です。研究室の能力マップ原本との照合・学習効果の実証は未完了です。';
const sourceNote='既存の学習用モデルを再利用しています。参照資料の再確認や実機検証の完了を示すものではありません。';
const reflections=[
 {id:'explain',label:'だれかに はなしてみる'},
 {id:'again',label:'もういちど ためしたい'},
 {id:'with-help',label:'いっしょに かんがえたい'}
];
const activities=[
 {
  id:'s58-path-section',title:'きると どうなる？',subtitle:'つつの あなと きりくちを くらべよう',entry:'なかを のぞく',kind:'section',art:'hand-pump',
  primary_id:'K11',secondary_ids:['K02','G04'],level:'L2–L3',
  goal:'同じ筒でも切る方向で切り口が変わることを、穴と壁を手がかりに説明する。',
  difficulty:{base:'筒の中心を通る横断面',transfer:'同じ筒の中心を通る縦断面',changedFactor:'切る方向だけ'},
  reason:{correct:'hole',choices:[{id:'hole',label:'あなの ところには、ものが ないから'},{id:'outside',label:'そとの かたちだけで きまるから'},{id:'disappear',label:'きると あなが なくなるから'}],hint:'しろい あなの ところにも、つつの かべは あるかな？'},
  prerequisite:{label:'あなと かべを さがす',action:'section-lab'},next:{label:'ぶひんの はたらきを みつける',activityId:'s58-path-zipper'},
  sources:[],modelFiles:['section-lab.js'],
  paper:{title:'つつの あなを えで あらわそう',materials:['紙','鉛筆','安全な紙の筒'],steps:['筒の端から穴を見る。刃物で切らない。','紙に、外側の輪と内側の穴を描く。','横からと縦からの切り口を、アプリの図と見比べる。'],prompts:['よそうの え','みつけた あな・かべ','どうして そうなる？'],conversation:'あなが つづいている ところを、ゆびで しめせるかな？',safety:'刃物を使わず、紙の筒の端や画面の模型を観察します。'},
  related:[{appId:'katachi-no-hoshi',title:'かたちのほし',purpose:'断面・向き・見え方を別の形で考える',status:'link-unverified',url:null}]
 },
 {
  id:'s58-path-zipper',title:'ぶひんを みつける',subtitle:'とじる ひみつは どこに ある？',entry:'ぶひんを みつける',kind:'zipper',art:'zipper',
  primary_id:'K02',secondary_ids:['G05','L04'],level:'L2–L3',
  goal:'スライダーの有無で歯のかみ合わせを比べ、部品と働きの関係を別の道具でも考える。',
  difficulty:{base:'ファスナーのスライダーの有無',transfer:'ボールペンのボールの有無',changedFactor:'道具と注目する部品。部品の有無という問いは同じ'},
  reason:{question:'スライダーが ひつようなのは、どうして？',correct:'guide',choices:[{id:'guide',label:'はを ならべる みちが あるから'},{id:'cloth',label:'ぬのだけが はを とじるから'},{id:'pull',label:'どこを ひいても おなじだから'}],hint:'スライダーの みちを、ひだりと みぎから たどろう。'},
  prerequisite:{label:'ファスナーの ぶひんを みる',action:'gallery:zipper'},next:{label:'うごきを つなぐ ぶひんを さがす',activityId:'s58-path-chain'},
  sources:['zipper','ballpoint'],modelFiles:['part-lab.js','structure-study.js','data.js'],
  paper:{title:'ぶひんと はたらきを せんで つなごう',materials:['紙','鉛筆','普段使うファスナー付きの袋'],steps:['袋を普通に開閉し、歯がつながる場所を外から見る。','全体と気づいた部品を紙に描き、線でつなぐ。','部品が何をしているか、ひとこと添えるか話す。'],prompts:['どうぐ ぜんたい','みつけた ぶひん','この ぶひんは 何を する？'],conversation:'うごかす ぶひんと、つながる ぶぶんは どこかな？',safety:'ファスナーを分解せず、指や布をはさまないよう、普段の開閉だけで観察します。'},
  related:[]
 },
 {
  id:'s58-path-chain',title:'うごきを つなぐ',subtitle:'つながると 何が うごく？',entry:'うごかす',kind:'chain',art:'bicycle',
  primary_id:'K02',secondary_ids:['G05','L04'],level:'L2–L3',
  goal:'動きを伝える部品の有無を比べ、自転車のチェーンと搬送ベルトに共通する関係を考える。',
  difficulty:{base:'自転車のチェーンの有無',transfer:'ベルトコンベヤーのベルトの有無',changedFactor:'道具と伝える部品。入力と部品の有無をそろえて比べる'},
  reason:{question:'チェーンが ひつようなのは、どうして？',correct:'link',choices:[{id:'link',label:'まえと うしろを つないでいるから'},{id:'color',label:'はぐるまの いろが おなじだから'},{id:'pedal',label:'ペダルを おもくするから'}],hint:'まえから うしろまで、うごきの みちを たどろう。'},
  prerequisite:{label:'ぶひんの はたらきを ためす',activityId:'s58-path-zipper'},next:{label:'はぐるまの うごきを くらべる',action:'transfer-lab'},
  sources:['bicycle','belt-conveyor'],modelFiles:['part-lab.js','data.js'],
  paper:{title:'うごきの みちを やじるしに しよう',materials:['紙','鉛筆','アプリの模型'],steps:['紙に「入力・つなぐ部品・動く先」の3つの枠を描く。','画面の模型を見て、枠を矢印でつなぐ。','自転車とベルトの模型で、似ている働きを話す。'],prompts:['さいしょに うごく ところ','うごきを つなぐ ぶひん','うごきが とどく ところ'],conversation:'つなぐ ぶひんが なくなったら、やじるしは どこで とまるかな？',safety:'実物の動くチェーンや歯車に手を近づけません。分解せず、画面や紙で確かめます。'},
  related:[{appId:'rika-lab',title:'ふしぎの実験室',purpose:'変える条件を一つにして、予想と観察を比べる',status:'link-unverified',url:null}]
 },
 {
  id:'s58-path-turn',title:'しるしは どこへ？',subtitle:'ハンドルを まわして たしかめよう',entry:'うごかす',kind:'rotate',art:'spur-gears',
  primary_id:'K07',secondary_ids:['S05','S06','G09'],level:'L2–L3',
  goal:'回転の中心、向き、回す量を区別し、印の移動を予想して説明する。',
  difficulty:{base:'4分の1回転',transfer:'同じ出発位置・同じ向きで半回転',changedFactor:'回す量だけ'},
  reason:{correct:'around',choices:[{id:'around',label:'しるしが ちゅうしんの まわりを うごくから'},{id:'center',label:'ちゅうしんが とんで いくから'},{id:'stay',label:'まわしても しるしは とまるから'}],hint:'ちゅうしんを おさえて、しるしだけを たどろう。'},
  prerequisite:{label:'上下左右の ことばを たしかめる',action:'motion-lab'},next:{label:'みる むきを かえてみる',activityId:'s58-path-view'},
  sources:[],modelFiles:['motion-lab.js'],
  paper:{title:'しるしを つけた かみを まわそう',materials:['紙','鉛筆'],steps:['紙に丸と中心、上側に印を描く。紙は切らない。','中心の位置を保ち、紙を4分の1回転する。','出発位置へ戻し、同じ向きに半回転して比べる。'],prompts:['まわす まえの しるし','まわした あとの しるし','どちらへ・どれだけ？'],conversation:'ちゅうしんと しるしの うち、どちらの ばしょが かわったかな？',safety:'紙を机の上で回します。実物の機械や歯車は回しません。'},
  related:[{appId:'katachi-no-hoshi',title:'かたちのほし',purpose:'同じ形の回転・向きの違いを考える',status:'link-unverified',url:null}]
 },
 {
  id:'s58-path-view',title:'どこから みえる？',subtitle:'まえと よこを くらべよう',entry:'なかを のぞく',kind:'view',art:'stapler',
  primary_id:'K07',secondary_ids:['S07','S08','G11'],level:'L3',
  goal:'同じ高さの部品が視線上で重なると隠れることを、前と右からの見え方で説明する。',
  difficulty:{base:'上面図から前方向の見え方を予想',transfer:'同じ配置を右から見る',changedFactor:'見る方向だけ'},
  reason:{correct:'overlap',choices:[{id:'overlap',label:'かさなった ぶひんは かくれるから'},{id:'gone',label:'みると ぶひんが なくなるから'},{id:'move',label:'みるだけで ぶひんが うごくから'}],hint:'やじるしから まっすぐ みると、てまえに 何が あるかな？'},
  prerequisite:{label:'しるしの ばしょを たどる',activityId:'s58-path-turn'},next:{label:'ほかの むきでも ためす',action:'motion-lab'},
  sources:[],modelFiles:['motion-lab.js'],
  paper:{title:'つみきを まえと よこから みよう',materials:['同じ高さの安全な積み木3個','紙','鉛筆'],steps:['画面の上面図と同じように、3個の積み木を並べる。','積み木を動かさず、目を同じ高さにして前から見る。','右へ移動して見比べ、見える位置を紙に描く。'],prompts:['うえから みた ならび','まえから みた え','みぎから みた え'],conversation:'つみきを うごかさなくても、かくれる ばしょは かわるかな？',safety:'積み木は机に安定して置きます。小さすぎる部品を使わず、目線の移動は無理のない姿勢で行います。'},
  related:[{appId:'katachi-no-hoshi',title:'かたちのほし',purpose:'見る位置・隠れた位置を別の配置で考える',status:'link-unverified',url:null}]
 }
];
function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
for(const a of activities){
 a.activityId=a.id;a.schemaVersion=1;a.version=1;a.abilityStatus=abilityStatus;a.capabilityNote=capabilityNote;
 a.sourceStatus='existing-model-not-reverified';a.sourceNote=sourceNote;
 a.sourceRefs=a.sources.flatMap(id=>D.objects.find(o=>o.objectId===id)?.sources||[]).map(s=>({...s,verification:'inherited-reference-not-rechecked'}));
 a.reviewStatus='internal-design-draft';a.timeLimit=null;a.supports=['hint','spoken-reason','step-buttons','read-aloud'];
 a.assessmentScope='現在の活動での選択・ヒント利用・本人の振り返り。能力診断や学年判定ではない。';freeze(a);
}
freeze(activities);freeze(reflections);freeze(phases);
function get(id){return activities.find(a=>a.id===id)||null;}
function list(){return activities.slice();}
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
function seedCheck(seed){if(!integer(seed,0,MAX_SEED))throw RangeError('invalid discovery seed');}
function partState(id,part,seed){const i=P.indexFor(id,part);if(i<0)throw Error('missing canonical part');return P.state(P.seedFor(i,seed%10000));}
function canonical(activity,seed,transfer=false){
 seedCheck(seed);const a=typeof activity==='string'?get(activity):activity;if(!a)throw RangeError('unknown discovery activity');
 if(a.kind==='section')return S.state((seed%10000)*8+(transfer?5:1));
 if(a.kind==='zipper')return transfer?partState('ballpoint','ball',seed):partState('zipper','slider',seed);
 if(a.kind==='chain')return transfer?partState('belt-conveyor','belt',seed):partState('bicycle','chain',seed);
 if(a.kind==='rotate')return M.state('rotate',(seed%8)+16*(Math.floor(seed/8)%10000)+(transfer?8:0));
 const patterns=[0,1,2,3,5,6];return M.state('view',patterns[seed%patterns.length]+16*(Math.floor(seed/patterns.length)%10000)+(transfer?8:0));
}
function reorder(items,seed){const out=items.slice();let n=(seed+1)>>>0;for(let i=out.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;}
const shapeLabels={circle:'まる',ring:'まるい わ',rectangle:'ながしかく',bars:'はなれた 2つの しかく',square:'ましかく'};
const partLabels={
 zipper:{missing:'とじられない', 'other-a':'おなじように とじる','other-b':'ぬのだけで とじる'},
 ballpoint:{missing:'ボールで インクを うつせない','other-a':'おなじしくみで かける','other-b':'かならず ほそく なる'},
 bicycle:{missing:'うしろへ うごきが とどかない','other-a':'うしろも おなじように まわる','other-b':'うしろが 2ばい はやくなる'},
 'belt-conveyor':{missing:'ベルトで ものを はこべない','other-a':'おなじように はこぶ','other-b':'2ばい はやく はこぶ'}
};
function choicesFor(a,q){
 if(a.kind==='section')return q.choices.map(id=>({id,label:shapeLabels[id],figure:S.face(id)}));
 if(a.kind==='zipper'||a.kind==='chain')return q.choices.map(c=>({id:c.id,label:partLabels[q.objectId][c.id],detail:c.label}));
 if(a.kind==='rotate')return q.choices.map(n=>({id:String(n),label:M.name(q,n),figure:M.wheel(n)}));
 return q.choices.map(n=>({id:String(n),label:M.name(q,n),figure:M.profile(n)}));
}
function correctFor(a,q,answer){
 if(a.kind==='section')return S.check(q,answer);
 if(a.kind==='zipper'||a.kind==='chain')return P.evaluate(q,answer);
 return M.check(q,Number(answer));
}
function emptyResponse(){return {first:null,answer:null,attempts:0};}
function create(activityId,seed=0){if(!get(activityId))throw RangeError('unknown discovery activity');seedCheck(seed);return {schemaVersion:1,activityId,seed,phase:'predict',prediction:emptyResponse(),observation:{step:0,seen:[]},reason:{...emptyResponse(),spoken:false},transfer:emptyResponse(),hints:{predict:false,observe:false,reason:false,transfer:false},reflection:null};}
function parse(value,max){if(typeof value==='string'){if(value.length>max)throw RangeError('discovery record too long');return JSON.parse(value);}return value;}
function decodeResponse(value,allowed){
 if(!plain(value)||!integer(value.attempts,0,MAX_ATTEMPTS))throw Error('invalid discovery answer');
 const validAnswer=x=>typeof x==='string'&&allowed.includes(x);
 if(value.attempts===0){if(value.first!==null||value.answer!==null)throw Error('unexpected discovery answer');}
 else if(!validAnswer(value.first)||!validAnswer(value.answer))throw Error('unknown discovery answer');
 if(value.attempts===1&&value.first!==value.answer)throw Error('inconsistent first discovery answer');
 return {first:value.first,answer:value.answer,attempts:value.attempts};
}
function decode(value){
 const v=parse(value,MAX_STATE_TEXT);if(!plain(v)||v.schemaVersion!==1||!get(v.activityId)||!phases.includes(v.phase))throw Error('unsupported discovery record');seedCheck(v.seed);
 const a=get(v.activityId),q=canonical(a,v.seed),qt=canonical(a,v.seed,true),s=create(a.id,v.seed);
 s.phase=v.phase;s.prediction=decodeResponse(v.prediction,choicesFor(a,q).map(c=>c.id));
 s.transfer=decodeResponse(v.transfer,choicesFor(a,qt).map(c=>c.id));
 if(!plain(v.reason)||typeof v.reason.spoken!=='boolean')throw Error('invalid spoken reason');
 s.reason={...decodeResponse(v.reason,a.reason.choices.map(c=>c.id)),spoken:v.reason.spoken};
 if(!plain(v.observation)||!integer(v.observation.step,0,1)||!Array.isArray(v.observation.seen)||v.observation.seen.length>2||new Set(v.observation.seen).size!==v.observation.seen.length||v.observation.seen.some(n=>!integer(n,0,1)))throw Error('invalid observation');
 if(v.observation.seen.length&&!v.observation.seen.includes(v.observation.step))throw Error('unseen observation step');
 if(!v.observation.seen.length&&v.observation.step!==0)throw Error('unseen observation step');
 s.observation={step:v.observation.step,seen:v.observation.seen.slice()};
 if(!plain(v.hints)||!['predict','observe','reason','transfer'].every(k=>typeof v.hints[k]==='boolean'))throw Error('invalid discovery support');
 s.hints={predict:v.hints.predict,observe:v.hints.observe,reason:v.hints.reason,transfer:v.hints.transfer};
 if(v.reflection!==null&&!reflections.some(r=>r.id===v.reflection))throw Error('invalid discovery reflection');s.reflection=v.reflection;
 const p=phases.indexOf(s.phase);
 if(p>=1&&s.prediction.answer===null||p>=2&&!s.observation.seen.includes(1)||p>=3&&s.reason.answer===null&&!s.reason.spoken||p>=4&&s.transfer.answer===null||p>=5&&s.reflection===null)throw Error('incomplete discovery checkpoint');
 // Unknown derived fields (correct/result/score/ability) are intentionally discarded.
 return s;
}
function decodeCollection(value){
 if(value===undefined)return {schemaVersion:1,records:[]};
 const v=parse(value,MAX_COLLECTION_TEXT);
 if(!plain(v)||v.schemaVersion!==1||!Array.isArray(v.records)||v.records.length>activities.length)throw Error('unsupported discovery collection');
 const records=v.records.map(decode);if(new Set(records.map(s=>s.activityId)).size!==records.length)throw Error('duplicate discovery activity');
 return {schemaVersion:1,records};
}
function canNext(s){return s.phase==='predict'?s.prediction.answer!==null:s.phase==='observe'?s.observation.seen.includes(1):s.phase==='reason'?s.reason.answer!==null||s.reason.spoken:s.phase==='transfer'?s.transfer.answer!==null:s.phase==='reflect'?s.reflection!==null:false;}
function setAnswer(r,id){if(r.answer===id)return {first:r.first,answer:r.answer,attempts:r.attempts};return {first:r.first??id,answer:id,attempts:Math.min(MAX_ATTEMPTS,r.attempts+1)};}
function transition(value,command,arg){
 const s=decode(value),a=get(s.activityId);
 if(command==='back'){const i=phases.indexOf(s.phase);if(i>0)s.phase=phases[i-1];return s;}
 if(command==='next'){if(canNext(s))s.phase=phases[phases.indexOf(s.phase)+1];return s;}
 if(command==='hint'){if(Object.hasOwn(s.hints,s.phase))s.hints[s.phase]=true;return s;}
 if(command==='observe'){if(s.phase!=='observe'||!integer(arg,0,1))throw RangeError('invalid observation action');s.observation.step=arg;if(!s.observation.seen.includes(arg))s.observation.seen.push(arg);return s;}
 if(command==='speak'){if(s.phase!=='reason')throw RangeError('invalid reason action');s.reason.spoken=true;return s;}
 if(command==='reflect'){if(s.phase!=='reflect'||!reflections.some(r=>r.id===arg))throw RangeError('invalid reflection action');s.reflection=arg;return s;}
 if(command==='answer'){
  const key={predict:'prediction',reason:'reason',transfer:'transfer'}[s.phase];if(!key||typeof arg!=='string')throw RangeError('invalid discovery answer action');
  const allowed=s.phase==='reason'?a.reason.choices.map(c=>c.id):choicesFor(a,canonical(a,s.seed,s.phase==='transfer')).map(c=>c.id);
  if(!allowed.includes(arg))throw RangeError('unknown discovery choice');
  s[key]={...s[key],...setAnswer(s[key],arg)};return s;
 }
 throw RangeError('unknown discovery command');
}
function questionFor(a,q,transfer){
 if(a.kind==='section')return transfer?'おなじ つつを、こんどは たてに きると？':'つつを よこに きると、どんな かたち？';
 if(a.kind==='zipper')return transfer?'ペンさきの ボールが ないと、どうなる？':'スライダーが ないと、ファスナーは どうなる？';
 if(a.kind==='chain')return transfer?'ベルトが ないと、ものは どうなる？':'チェーンが ないと、うしろの はぐるまは？';
 if(a.kind==='rotate')return `しるしを ${q.direction===1?'みぎまわり':'ひだりまわり'}に ${q.turns===1?'4ぶんの1かいてん':'はんかいてん'}。どこに くる？`;
 return `やじるしの ほう（${q.side==='front'?'まえ':'みぎ'}）から みると、どこに みえる？`;
}
function figureFor(a,q,reveal=false){
 if(a.kind==='section')return reveal?S.face(q.correct):S.model(q);
 if(a.kind==='zipper'||a.kind==='chain')return P.diagram(q,false,reveal);
 if(a.kind==='rotate')return M.wheel(reveal?M.at(q,q.turns):q.start,reveal?0:q.direction);
 return reveal?M.profile(q.correct):M.tray(q);
}
function explainFor(a,q){if(a.kind==='section')return S.explanation(q);if(a.kind==='zipper'||a.kind==='chain')return P.find(q).why;return M.explain(q);}
function hintFor(a,q){if(a.kind==='section')return S.hint(q);if(a.kind==='zipper'||a.kind==='chain')return P.find(q).hint;return M.hint(q);}
function reasonQuestion(a){return a.reason.question||'どうして そうなるのかな？';}
function observationFor(a,q,step){
 if(a.kind==='section')return {figure:step?S.face(q.correct):S.model(q),text:step?'きりくちは「'+shapeLabels[q.correct]+'」。あなの ところは あいているよ。':'せんの ところで きったら、どう みえるかな？',controls:[{step:0,label:'つつを みる'},{step:1,label:'きりくちを みる'}]};
 if(a.kind==='zipper'||a.kind==='chain'){const outcome=P.outcome(q,step===0);return {figure:P.diagram(q,step===0,true),text:outcome.input+' → '+outcome.output,controls:[{step:0,label:'ぶひんが ある'},{step:1,label:'ぶひんが ない'}]};}
 if(a.kind==='rotate')return {figure:M.wheel(M.at(q,step),step?0:q.direction),text:step?M.explain(q):'しるしは「'+M.name(q,q.start)+'」。やじるしの むきへ まわすよ。',controls:[{step:0,label:'まわす まえ'},{step:1,label:'まわした あと'}]};
 return {figure:step?M.profile(q.correct):M.tray(q),text:step?M.explain(q):'うえから みた ならび。やじるしから みると、どこが かくれるかな？',controls:[{step:0,label:'うえから みる'},{step:1,label:'まえから みる'}]};
}
function feedbackFor(a,q,response,reason=false){
 if(response.answer===null)return null;
 const correct=reason?response.answer===a.reason.correct:correctFor(a,q,response.answer);
 const choices=reason?a.reason.choices:choicesFor(a,q);
 const answer=choices.find(c=>c.id===response.answer).label;
 const expected=choices.find(c=>reason?c.id===a.reason.correct:correctFor(a,q,c.id)).label;
 return {correct,answer,expected,firstCorrect:reason?response.first===a.reason.correct:correctFor(a,q,response.first),text:correct?'たしかめると、そうなるね。':'よそうと くらべながら、もういちど みてみよう。'};
}
function view(value){
 const s=decode(value),a=get(s.activityId),base=canonical(a,s.seed),transfer=s.phase==='transfer',q=transfer?canonical(a,s.seed,true):base;
 const v={phase:s.phase,activity:a,question:'',figure:'',choices:[],hint:'',hintUsed:!!s.hints[s.phase],explanation:'',feedback:null,observationControls:[],observationIndex:s.observation.step,observationText:'',canNext:canNext(s),canBack:s.phase!=='predict',selected:null,allowSpoken:false,spokenReported:s.reason.spoken,paper:a.paper,reflection:s.reflection};
 if(s.phase==='predict'||transfer){const r=transfer?s.transfer:s.prediction;v.question=questionFor(a,q,transfer);v.figure=figureFor(a,q,false);v.choices=choicesFor(a,q);v.hint=hintFor(a,q);v.feedback=feedbackFor(a,q,r);v.selected=r.answer;if(r.answer!==null){if(transfer){v.explanation=explainFor(a,q);v.figure=figureFor(a,q,true);}else v.feedback.text='よそうを えらんだね。うごかして たしかめよう。';}}
 else if(s.phase==='observe'){const o=observationFor(a,base,s.observation.step);v.question='ボタンを おして、くらべよう。';v.figure=o.figure;v.observationControls=o.controls;v.observationText=o.text;v.hint=hintFor(a,base);if(s.observation.step===1){v.explanation=explainFor(a,base);v.feedback=feedbackFor(a,base,s.prediction);}}
 else if(s.phase==='reason'){v.question=reasonQuestion(a);v.figure=a.kind==='zipper'?T.draw('zipper',2,'slider'):figureFor(a,base,true);v.choices=reorder(a.reason.choices,s.seed).map(c=>({...c}));v.hint=a.reason.hint;v.feedback=feedbackFor(a,base,s.reason,true);v.selected=s.reason.answer;v.allowSpoken=true;if(s.reason.answer!==null||s.reason.spoken)v.explanation=explainFor(a,base);}
 else if(s.phase==='reflect'){v.question='つぎは どうしてみたい？';v.figure=figureFor(a,canonical(a,s.seed,true),true);v.choices=reflections.map(r=>({...r}));v.selected=s.reflection;v.explanation='こたえを えらぶ かわりに、ゆびを さしたり、ことばで はなしたりしても いいよ。';}
 else {v.question='みつけた しくみを はなしてみよう。';v.figure=figureFor(a,base,true);v.explanation=explainFor(a,base);v.summary=result(s);}
 // Read-aloud uses exactly the same question and option labels as the displayed state.
 v.speech=[v.question,...v.choices.map(c=>c.label),v.observationText,v.feedback?v.feedback.text:'',s.phase!=='predict'&&v.feedback&&!v.feedback.correct?'模型では「'+v.feedback.expected+'」。':'',v.hintUsed?v.hint:'',v.explanation].filter(Boolean).join('。');
 return v;
}
function result(value){
 const s=decode(value),a=get(s.activityId);
 const metric=(r,hint,q,reason=false)=>({answered:r.answer!==null,correct:r.answer===null?null:reason?r.answer===a.reason.correct:correctFor(a,q,r.answer),firstCorrect:r.first===null?null:reason?r.first===a.reason.correct:correctFor(a,q,r.first),attempts:r.attempts,attemptsCapped:r.attempts===MAX_ATTEMPTS,hintUsed:hint});
 const prediction=metric(s.prediction,s.hints.predict,canonical(a,s.seed));
 const reason={...metric(s.reason,s.hints.reason,canonical(a,s.seed),true),spokenReported:s.reason.spoken,assessment:s.reason.answer!==null?'choice':s.reason.spoken?'self-reported-spoken':'unanswered'};
 const transfer=metric(s.transfer,s.hints.transfer,canonical(a,s.seed,true));
 const completed=s.phase==='complete',hintUsed=Object.values(s.hints).some(Boolean),allFirstAnswersCorrect=[prediction,reason,transfer].every(r=>r.firstCorrect===true);
 return {schemaVersion:1,activityId:a.id,seed:s.seed,completed,phase:s.phase,prediction,reason,transfer,observed:s.observation.seen.includes(1),hintUsed,hintCount:Object.values(s.hints).filter(Boolean).length,observationHintUsed:s.hints.observe,allFirstAnswersCorrect,independent:!completed||reason.assessment!=='choice'?null:allFirstAnswersCorrect&&!hintUsed,reflection:s.reflection,abilityStatus,assessmentScope:a.assessmentScope};
}
function worksheet(value){
 const s=decode(value),a=get(s.activityId);
 const block=transfer=>{const q=canonical(a,s.seed,transfer),choices=choicesFor(a,q);return {question:questionFor(a,q,transfer),figure:figureFor(a,q,false),choices,correctId:choices.find(c=>correctFor(a,q,c.id)).id,answerFigure:figureFor(a,q,true),explanation:explainFor(a,q)};};
 const base=block(false),transfer=block(true),q=canonical(a,s.seed);
 return {activity:a,seed:s.seed,base,transfer,reason:{question:reasonQuestion(a),figure:figureFor(a,q,false),choices:reorder(a.reason.choices,s.seed).map(c=>({...c})),correctId:a.reason.correct,answerFigure:a.kind==='zipper'?T.draw('zipper',2,'slider'):figureFor(a,q,true),explanation:explainFor(a,q),spokenPrompt:'ことばで はなしたり、えに かいたりしても いいよ。'},paper:a.paper};
}
const api={get,list,create,transition,view,result,worksheet,decode,decodeCollection,phases,abilityStatus};
if(node)module.exports=api;else g.DISCOVERYPATHS=api;
})(globalThis);
