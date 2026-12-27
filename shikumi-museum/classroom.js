(()=>{'use strict';
const C=S58CARDS,T=S58CLASSROOM,$=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const b=(label,fn,id,cls='guide-entry')=>{const x=make('button',cls,label);x.type='button';if(id)x.id=id;x.addEventListener('click',fn);return x;};
const access=S58ACCESS.mount({host:$('class-access'),status:$('class-speech-status')});
let mode='name',shelf='all',count=5,state=null;
function group(id,options,value,set){const box=$(id);box.replaceChildren(...options.map(([key,label])=>{const x=b(label,()=>{set(key);config();box.querySelector('[aria-pressed="true"]')?.focus();},null,'');x.setAttribute('aria-pressed',String(key===value));return x;}));}
function config(){
 group('class-modes',[['name','部品名 → 働き'],['role','働き → 部品名'],['compare','2つの道具を比較']],mode,v=>mode=v);
 group('class-shelves',[['all','すべて'],...Object.entries(C.labels)],shelf,v=>shelf=v);
 group('class-counts',[[5,'5問'],[10,'10問']],count,v=>count=v);
 $('class-pool').hidden=mode==='compare';$('class-count-note').textContent=mode==='compare'?'6つの比較テーマを順に出題します。':Math.min(count,C.search('',shelf).length)+'問出題します。';
}
function update(action){const n=T.step(state,action);if(n){access.stop();state=n;render();(action==='reveal'&&state.revealed?$('class-answer'):$('class-title'))?.focus({preventScroll:true});}}
function end(){access.stop();if(document.fullscreenElement===$('class-board'))document.exitFullscreen?.().catch(()=>{});state=null;$('class-main').append($('class-access-panel'));$('class-board').hidden=true;$('class-config').hidden=false;$('class-start').focus();}
function render(){
 const body=$('class-body'),controls=$('class-controls');body.replaceChildren();controls.replaceChildren();
 $('class-progress').textContent=state.index===state.ids.length?'全'+state.ids.length+'問 終了':(state.index+1)+' / '+state.ids.length+' 問';
 const q=T.question(state);
 const box=make('section','class-question'),title=make('h2','',q?q.prompt:'みんなで考えられたね！');title.id='class-title';title.tabIndex=-1;box.append(title);
 if(!q){box.append(make('p','','部品の働きや、道具の共通点・違いを自分の言葉で説明してみよう。'));controls.append(b('前の問題へ',()=>update('prev'),'class-prev','guide-entry guide-secondary'),b('出題設定に戻る',end,'class-end'));body.append(box);return;}
 const grid=make('div','class-objects');grid.dataset.count=String(q.cards.length);
 for(const c of q.cards){const face=make('article','class-object'),img=make('img');img.width=240;img.height=180;img.src=c.image;img.alt=c.objectName+'の外観イラスト';img.addEventListener('error',()=>img.hidden=true);face.append(img,make('h3','',c.objectName));if(c.partName)face.append(make('p','',c.partName));if(c.partView){const a=make('a','guide-entry guide-secondary','部品を模型で確認');a.href=c.partView;face.append(a);}grid.append(face);}
 box.append(grid,make('p','cards-small','絵は道具の外観です。部品そのものの形や寸法を示す図ではありません。'));
 if(q.answer!==null){const ans=make('div','class-answer');ans.id='class-answer';ans.tabIndex=-1;ans.append(make('h3','','答え・解説'),make('strong','',q.answer));if(q.detail)ans.append(make('p','',q.detail));box.append(ans);}
 body.append(box);
 const prev=b('← 前の問題',()=>update('prev'),'class-prev','guide-entry guide-secondary');prev.disabled=state.index===0;
 const flip=b(state.revealed?'答えをとじる':'答えを表示',()=>update('reveal'),'class-reveal');
 const next=b(state.index+1===state.ids.length?'まとめへ →':'次の問題 →',()=>update('next'),'class-next','guide-entry guide-secondary');
 const read=b('問題を読む',()=>access.speak(q.cards.map(c=>c.objectName).join(' と ')+ '。'+q.prompt),'class-read','guide-entry guide-secondary');
 controls.append(prev,flip,next,read);
 if(q.answer!==null)controls.append(b('答えを読む',()=>access.speak(q.answer+'。'+(q.detail||'')),'class-read-answer','guide-entry guide-secondary'));
 controls.append(b('出題設定に戻る',end,'class-end','guide-entry guide-secondary'));
}
$('class-start').addEventListener('click',()=>{state=T.create(mode,shelf,count,Math.floor(Math.random()*0x100000000));if(!state)return;$('class-config').hidden=true;$('class-board').hidden=false;$('class-board').append($('class-access-panel'));render();$('class-title').focus();});
const full=$('class-fullscreen');
function syncFull(){full.textContent=document.fullscreenElement===$('class-board')?'全画面を終了':'全画面表示';}
full.disabled=!$('class-board').requestFullscreen||!document.fullscreenEnabled;
full.addEventListener('click',async()=>{try{if(document.fullscreenElement===$('class-board'))await document.exitFullscreen();else await $('class-board').requestFullscreen();syncFull();}catch{$('class-speech-status').textContent='この端末では全画面表示を利用できません。';}});
document.addEventListener('fullscreenchange',syncFull);config();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
})();
