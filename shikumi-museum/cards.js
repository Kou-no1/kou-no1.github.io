(()=>{'use strict';
const C=S58CARDS,$=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const button=(text,action,cls='guide-entry')=>{const b=make('button',cls,text);b.type='button';b.addEventListener('click',action);return b;};
const link=(text,href)=>{const a=make('a','guide-entry guide-secondary',text);a.href=href;return a;};
const access=S58ACCESS.mount({host:$('cards-access'),status:$('cards-speech-status')});
const params=new URLSearchParams(location.search),requested=params.get('card');
let selected=C.get(requested)||C.list()[0],shelf='all',shown=false,session=null,results=[];
const status=s=>{$('cards-status').textContent=s;};
const remember=()=>{try{const url=new URL(location.href);url.searchParams.set('card',selected.code);history.replaceState(history.state,'',url);}catch{}};
const stageFocus=()=>{$('cards-stage-title').focus({preventScroll:true});$('cards-stage').scrollIntoView({block:'start',behavior:'instant'});};
function filters(){const nodes=[['all','すべて'],...Object.entries(C.labels)].map(([id,label])=>{const b=button(label,()=>{shelf=id;filters();renderList();$('cards-filters').querySelector('[aria-pressed="true"]').focus();},'');b.setAttribute('aria-pressed',String(shelf===id));return b;});$('cards-filters').replaceChildren(...nodes);}
function renderList(){
 results=C.search($('cards-search').value,shelf);
 $('cards-count').textContent=results.length+' / 102 枚'+(results.length?'':' — 別の番号や名前を試してね。');
 $('cards-start5').disabled=$('cards-start10').disabled=!results.length;
 $('cards-list').replaceChildren(...results.map(c=>{const b=button('',()=>{session=null;selected=c;shown=false;remember();renderList();renderStage();stageFocus();},'');b.append(make('small','',c.code+' · '+c.objectName),make('strong','',c.partName));b.setAttribute('aria-pressed',String(c.code===selected.code));return b;}));
}
function renderStage(){
 access.stop();
 const content=$('cards-content');content.replaceChildren();
 $('cards-mode').textContent=session?'練習 / 自分で答え合わせ':'カードを見る';
 $('cards-position').textContent=session?Math.min(session.index+1,session.codes.length)+' / '+session.codes.length:selected.code;
 if(session&&session.index===session.codes.length){
  $('cards-stage-title').textContent='練習おわり！';
  const box=make('div','cards-summary'),n=session.codes.length,m=session.retry.length;
  box.append(make('h3','','今回の自己評価'),make('p','',(n-m)+' / '+n+' 枚を説明できたと振り返りました。'),make('p','','もう一度：'+m+' 枚。点数や学力の判定ではありません。'));
  const actions=make('div','cards-actions');if(m)actions.append(button('もう一度のカードだけ練習',()=>begin(session.retry)));
  actions.append(button('カード一覧に戻る',()=>{session=null;shown=false;renderList();renderStage();$('cards-search').focus();},'guide-entry guide-secondary'));content.append(box,actions);status('練習が終わりました');return;
 }
 $('cards-stage-title').textContent='どんな働き？';
 const c=selected,face=make('article','cards-face'),head=make('div','cards-face-head'),img=make('img'),info=make('div');
 img.src=c.image;img.alt=c.objectName+'の外観イラスト';img.width=160;img.height=120;img.addEventListener('error',()=>img.hidden=true);
 info.append(make('p','cards-small',c.code+' · '+c.shelfName),make('p','',c.objectName),make('h3','',c.partName),make('small','cards-small',c.partReading));head.append(img,info);face.append(head,make('p','cards-small','絵は道具の外観です。部品名を見て、働きを自分の言葉で説明しよう。'));
 const actions=make('div','cards-actions');
 if(!shown){const flip=button('答えをめくる',()=>{shown=true;renderStage();$('cards-answer-title').focus({preventScroll:true});});flip.id='cards-flip';actions.append(flip);}
 else{
  const answer=make('div','cards-answer'),title=make('strong','',c.role);title.id='cards-answer-title';title.tabIndex=-1;
  answer.append(title,make('p','',c.detail));face.append(answer);
  if(session){const yes=button('説明できた',()=>rate(true)),again=button('もう一度',()=>rate(false),'guide-entry guide-secondary');yes.id='cards-knew';again.id='cards-again';actions.append(yes,again);}
  else actions.append(button('答えを閉じる',()=>{shown=false;renderStage();$('cards-flip').focus();},'guide-entry guide-secondary'));
 }
 const read=button(shown?'答えを読む':'部品名を読む',()=>access.speak(shown?c.role+'。'+c.detail:c.objectName+'。'+c.partName+'。どんな働き？'),'guide-entry guide-secondary');read.id='cards-read';actions.append(read);
 face.append(actions);content.append(face);
 if(!session){const all=C.list(),i=all.findIndex(x=>x.code===c.code),nav=make('div','cards-actions');for(const [delta,label] of [[-1,'← 前のカード'],[1,'次のカード →']]){const b=button(label,()=>{selected=all[i+delta];shown=false;remember();renderList();renderStage();stageFocus();},'guide-entry guide-secondary');b.disabled=!all[i+delta];nav.append(b);}content.append(nav);}
 if(shown||!session){const links=make('div','cards-actions');links.append(link('この部品を模型で見る',c.partView),link('この道具の部品クイズ',c.quiz),link('観察ワーク',c.guide));content.append(links);}
 if(session){const end=button('練習をやめる',()=>{session=null;shown=false;renderList();renderStage();stageFocus();},'guide-entry guide-secondary');content.append(end);}
 status(shown?'答えを表示しました':'答えはまだ表示していません。');
}
function begin(codes){if(!codes.length)return;session={codes:codes.slice(),index:0,retry:[]};selected=C.get(codes[0]);shown=false;remember();renderList();renderStage();stageFocus();}
function rate(knew){if(!session||!shown)return;if(!knew)session.retry.push(selected.code);session.index++;shown=false;if(session.index<session.codes.length){selected=C.get(session.codes[session.index]);remember();}renderList();renderStage();stageFocus();}
function start(n){begin(C.deck(results.map(c=>c.code),n,Math.floor(Math.random()*0x100000000)));}
$('cards-search').addEventListener('input',renderList);
$('cards-clear').addEventListener('click',()=>{$('cards-search').value='';shelf='all';filters();renderList();$('cards-search').focus();});
$('cards-start5').addEventListener('click',()=>start(5));$('cards-start10').addEventListener('click',()=>start(10));
let pairId='motors',pairShown=false;
function renderPair(){
 access.stop();
 const p=C.pair(pairId);if(!p)return;
 $('cards-pair-buttons').replaceChildren(...C.pairs().map(t=>{const b=button(t.title,()=>{pairId=t.id;pairShown=false;renderPair();$('cards-pair-buttons').querySelector('[aria-pressed="true"]').focus();},'');b.setAttribute('aria-pressed',String(t.id===pairId));return b;}));
 const box=$('cards-pair-content'),grid=make('div','cards-pair-grid');
 for(const c of p.cards){
  const face=make('article','cards-face'),img=make('img');img.src=c.image;img.alt=c.objectName+'の外観イラスト';img.width=160;img.height=120;img.addEventListener('error',()=>img.hidden=true);
  face.append(img,make('p','cards-small',c.code+' · '+c.objectName),make('h3','',c.partName));
  if(pairShown)face.append(make('p','cards-pair-role',c.role));
  face.append(link('この部品を模型で見る',c.partView));grid.append(face);
 }
 const q=make('p','cards-pair-question',p.question),actions=make('div','cards-actions');
 const flip=button(pairShown?'答えをとじる':'共通点と違いを確かめる',()=>{pairShown=!pairShown;renderPair();(pairShown?$('cards-pair-answer'):$('cards-pair-reveal')).focus({preventScroll:true});});
 flip.id='cards-pair-reveal';actions.append(flip,button(pairShown?'比較の解説を読む':'比較の問いを読む',()=>access.speak(pairShown?p.answer:p.question),'guide-entry guide-secondary'));box.replaceChildren(grid,q,actions);
 if(pairShown){const answer=make('div','cards-summary'),t=make('h3','','共通点・違い');answer.id='cards-pair-answer';answer.tabIndex=-1;answer.append(t,make('p','',p.answer),make('p','cards-small','似た働きでも、部品が交換できるという意味ではありません。'));box.append(answer);}
}
filters();renderList();renderStage();renderPair();
if(requested&&!C.get(requested))status('カード番号が見つかりません。最初のカードを表示しています。');
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
})();
