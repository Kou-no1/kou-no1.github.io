import {GUIDE_PLANS,GUIDE_AUDIENCES,getGuidePlan,guideSelection,guideHref} from './guide-model.mjs';
import {tutorialMedia} from './tutorial-media.mjs';
const selected=guideSelection(location.search),nav=document.querySelector('#guide-audiences'),list=document.querySelector('#guide-plans'),detail=document.querySelector('#guide-detail');
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function link(text,href,cls='guide-link'){const a=node('a',text,cls);a.href=href;return a;}
function url(a,id){return 'guide.html?audience='+encodeURIComponent(a)+(id?'&plan='+encodeURIComponent(id)+'#guide-detail':'');}
nav.replaceChildren(...GUIDE_AUDIENCES.map(a=>{const n=link(a.label,url(a.id),'guide-audience');if(a.id===selected.audience)n.setAttribute('aria-current','page');return n;}));
list.append(node('h2',selected.audience==='teacher'?'授業の活動案':'家庭の活動案'));
list.firstChild.id='guide-heading';
if(selected.invalid){const notice=node('p','指定された活動が見つかりません。一覧から選んでください。','guide-notice');notice.setAttribute('role','status');list.append(notice);}
list.append(node('p','学年は目安です。興味や理解に合わせて好きな活動を選べます。'));
const grid=node('div',undefined,'guide-grid');
for(const p of GUIDE_PLANS.filter(x=>x.audience===selected.audience)){
 const card=node('article',undefined,'guide-card');card.dataset.guidePlan=p.id;
 const pic=node('img');pic.src='assets/'+p.art;pic.alt='';pic.width=500;pic.height=500;pic.loading='lazy';pic.addEventListener('error',()=>pic.hidden=true,{once:true});
 const copy=node('div',undefined,'guide-copy'),a=link('活動案を見る →',url(p.audience,p.id));if(selected.id===p.id)a.setAttribute('aria-current','page');
 copy.append(node('small',p.band+' · '+p.minutes+'分'),node('h3',p.title),node('p',p.goal),a);card.append(pic,copy);grid.append(card);
}list.append(grid);
const p=getGuidePlan(selected.id);
if(p){
 detail.hidden=false;detail.className='guide-panel guide-detail';detail.dataset.plan=p.id;detail.setAttribute('aria-labelledby','guide-detail-heading');
 const h=node('h2',p.title);h.id='guide-detail-heading';detail.append(node('small',p.band+' ／ '+p.minutes+'分の活動案'),h,node('p','ねらい：'+p.goal),node('h3','準備するもの'),node('p',p.prep),node('h3','活動の流れ'));
 const timeline=node('ol',undefined,'guide-timeline');for(const s of p.steps){const li=node('li');li.dataset.minutes=String(s.minutes);const text=node('div');text.append(node('h4',s.label+'（'+s.minutes+'分）'),node('p',s.activity));li.append(text);timeline.append(li);}detail.append(timeline);
 const prompt=node('div',undefined,'guide-prompt');prompt.append(node('h3','発問の例'),node('p',p.prompt),node('h3','見取りの観点'),node('p',p.evidence));detail.append(prompt,node('h3','対応する教材・体験'));
 const links=node('div',undefined,'guide-links');for(const l of p.links)links.append(link(l.label,guideHref(l)));detail.append(links);
 const print=node('button','この活動案を印刷する','guide-print');print.type='button';print.addEventListener('click',()=>window.print());detail.append(print,link('活動案一覧へ',url(p.audience),'guide-back'));
 if(location.hash==='#guide-detail'){detail.focus({preventScroll:true});detail.scrollIntoView({block:'start'});}
}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});

let activePlayer=null;
function stopPlayer(){
 if(!activePlayer)return;
 const {video,box,button,card}=activePlayer;activePlayer=null;video.pause();video.removeAttribute('src');video.load();box.replaceChildren();button.hidden=false;card?.classList.remove('is-playing');
}
function videoControl(v,details){
 const wrap=node('div',undefined,'tutorial-player-wrap'),play=node('button','テロップ付き動画を見る','tutorial-play'),box=node('div',undefined,'tutorial-video-box');
 play.type='button';wrap.append(play,box);
 play.addEventListener('click',()=>{
  stopPlayer();box.replaceChildren();play.hidden=true;
  const video=node('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.setAttribute('aria-label','日本語テロップ付き・無音の使い方動画');video.poster=v.poster;video.width=1280;video.height=720;
  const close=node('button','動画を閉じる','tutorial-close');close.type='button';close.addEventListener('click',()=>{stopPlayer();play.focus();});
  const card=wrap.closest('.tutorial-card');card?.classList.add('is-playing');box.append(video,close);activePlayer={video,box,button:play,card};
  video.addEventListener('error',()=>{if(activePlayer?.video!==video)return;stopPlayer();const notice=node('p','動画を再生できません。下の文章で手順を確認できます。','tutorial-error');notice.setAttribute('role','status');box.append(notice);details.open=true;},{once:true});
  const track=node('track');track.kind='captions';track.label='日本語（補助字幕）';track.srclang='ja';track.src=v.captions;video.append(track);
  video.src=v.src;
  video.play().catch(()=>{/* Native controls remain available; decode/network errors use the fallback. */});
 });
 return wrap;
}
async function tutorials(){
 const list=document.querySelector('#tutorial-list');
 try{
  const response=await fetch(new URL('./tutorial-catalog.json',import.meta.url));if(!response.ok)throw Error('not ready');
  const data=await response.json();let media=null;try{const r=await fetch(new URL('./tutorial-media.json',import.meta.url),{cache:'no-store'});if(r.ok)media=tutorialMedia(data,await r.json());}catch{/* Online-only media; transcript remains available. */}
  list.replaceChildren(...data.map(v=>{
   const card=node('article',undefined,'tutorial-card');card.dataset.tutorial=v.id;
   const img=node('img');img.src='assets/'+v.art;img.alt='';img.width=500;img.height=500;img.loading='lazy';img.addEventListener('error',()=>img.hidden=true,{once:true});
   const copy=node('div',undefined,'tutorial-copy'),seconds=v.steps.reduce((sum,s)=>sum+s.seconds,0),d=node('details'),summary=node('summary','操作手順（'+v.steps.length+'ステップ）');
   const ol=node('ol');for(const s of v.steps)ol.append(node('li',s.caption));d.append(summary,ol);
   const m=media?.get(v.id);copy.append(node('small',v.audience+(m?' · '+seconds+'秒':' · '+v.steps.length+'ステップ')),node('h3',v.title),node('p',v.description));if(m){if(m.status==='preview')copy.append(node('p','確認用動画・公開前のレビュー版','tutorial-update-note'));copy.append(videoControl(m,d));}else if(v.media?.status==='needs-review')copy.append(node('p','動画更新準備中。'+v.media.reason+' 最新の操作手順を下に掲載しています。','tutorial-update-note'));else copy.append(node('p','動画未登録・またはオフライン。操作手順をご利用ください。','subtle'));copy.append(d,link('体験画面を開く →',v.entry));card.append(img,copy);return card;
  }));
 }catch{list.replaceChildren(node('p','手順を読み込めませんでした。上の活動案・共通案内をご利用ください。'));}
}
tutorials();
