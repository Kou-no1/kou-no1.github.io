// S09: worksheet IDs route to existing engines; opening a link never writes learning records.
import {getLesson} from './core.mjs';
import {getMarket} from './shopping.mjs';
import {getShop} from './shop.mjs';
import {getBankCourse} from './bank.mjs';
import {getMayorScenario} from './mayor.mjs';
import {getLogisticsScenario} from './logistics.mjs';
import {getCycleScenario} from './cycle.mjs';
import {getStory} from './story.mjs';
import {getTrade} from './trade.mjs';

const modes={
 shopping:['shopping','mission','market-start','market-resume',getMarket,'interior-market'],
 family:[null,'lesson','lesson','resume',getLesson,'interior-family'],
 store:['store','shop','shop-start','shop-resume',getShop,'interior-store'],
 bank:['bank','mode','bank-start','bank-resume',getBankCourse,'interior-bank'],
 mayor:['mayor','scenario','mayor-start','mayor-resume',getMayorScenario,'interior-mayor'],
 logistics:['logistics','scenario','logistics-start','logistics-resume',getLogisticsScenario,'interior-logistics'],
 cycle:['cycle','scenario','cycle-start','cycle-resume',getCycleScenario,'city-map'],
 story:['story','caseId','story-start','story-resume',getStory,'interior-market'],
 trade:['trade','course','trade-start','trade-resume',getTrade,'trade-port']
};
const rows=[
 ['01','shopping','first','20コインで おつかい','紙で数える → 水・パンと追加の品を選ぶ → 残りと理由を紙に書く。'],
 ['02','family','budget','家計のお金の流れ','紙の取引表で予想 → 100コインの街で入出金をたどる → 残高を検算する。'],
 ['03','store','stationery','お店の売上と利益','ノートの数と値段を紙で整理 → 文房具屋の条件を試す → 売上・原価・利益・在庫を比べる。'],
 ['04','bank','interest','単利と複利','年ごとの残高を予想 → 元金・年率・期間を紙と同じ条件にする → 2つの計算結果を比較する。'],
 ['05','mayor','everyday','税と公共サービス','紙で予算の使い道を考える → 市役所で配分する → 残額と選んだ理由を説明する。'],
 ['06','logistics','route','商品はどう届く？','紙で数量の流れをたどる → 配送ルートが混雑する条件を試す → 不足する場所を説明する。'],
 ['07','cycle','normal','街をめぐるお金','紙で7つの勘定を整理 → いつもの街で動きを観察 → 資金の合計を確かめる。'],
 ['08','story','bread-price','パンの値段を調べる','紙の資料を整理 → パンの値段が上がった理由を調査 → 数字を根拠に説明する。'],
 ['09','trade','import','海外から商品を仕入れる','紙で為替と代金を予想 → 同じ条件にそろえて輸入を試す → 結果を比較する。'],
 ['10','story','empty-shelf','品不足の理由を調べる','紙の資料で予想 → お店の棚が空っぽの調査に挑戦 → 似た仕組みを説明する。紙には別の架空資料も含まれます。']
];
export const WORKSHEETS=Object.freeze(rows.map(([number,mode,contentId,label,activity])=>{
 const [key,field,start,resume,get,art]=modes[mode],lesson=get(contentId);
 if(!lesson)throw Error('Unknown worksheet target: '+mode+':'+contentId);
 return Object.freeze({appId:'S09',worksheetId:'S09-W'+number,mode,contentId,label,activity,key,field,start,resume,art,title:lesson.title??lesson.name??label});
}));
export function getWorksheet(id){return WORKSHEETS.find(row=>row.worksheetId===id);}
export function worksheetSelection(search=''){
 const values=new URLSearchParams(search).getAll('worksheet');
 if(values.length===0)return null;
 if(values.length===1&&values[0]==='all')return {id:null,invalid:false};
 if(values.length===1&&getWorksheet(values[0]))return {id:values[0],invalid:false};
 return {id:null,invalid:true};
}
export function worksheetStatus(state,route){
 const draft=route.key===null?state?.draft:state?.[route.key]?.draft;
 const current=route.key===null?draft?.input:draft;
 const same=current?.[route.field]===route.contentId;
 return {action:same?route.resume:route.start,same,conflict:!!draft&&!same};
}
export function worksheetView(state,selection={id:null,invalid:false}){
 const selected=getWorksheet(selection?.id),rows=selected?[selected]:WORKSHEETS;
 const card=r=>{
  const status=worksheetStatus(state,r);
  return '<article class="path-card worksheet-card" data-worksheet-id="'+r.worksheetId+'"><img src="assets/'+r.art+'.webp" alt="" width="160" height="112" loading="lazy" data-path-art><div class="path-card-copy"><div class="path-meta">'+r.worksheetId+'</div><h2>'+r.label+'</h2><p>アプリ：'+r.title+'</p><p>'+r.activity+'</p><p class="path-status">'+(status.same?'この体験の途中の記録があります。':status.conflict?'同じエリアに別の途中記録があります。新しく始めるときは確認します。':'紙がなくても体験できます。')+'</p><button type="button" class="primary" data-action="'+status.action+'" data-id="'+r.contentId+'" data-worksheet-cta>'+(status.same?'つづきから':'この体験をはじめる')+' →</button></div></article>';
 };
 return '<section class="panel section worksheet-guide" data-worksheet-selection="'+(selected?.worksheetId??'all')+'"><div class="eyebrow">WORKSHEET · 紙とアプリ</div><h1>紙とアプリで学ぼう</h1><p>紙のワーク番号から対応する体験を選べます。条件は自分でそろえてね。ページを開くだけでは記録は変わりません。</p>'+(selection?.invalid?'<p class="banner warn" role="status">ワーク番号が見つかりません。下の一覧から選んでください。</p>':'')+'<div class="actions"><button type="button" class="secondary" data-action="home">ホームへ</button>'+(selected?'<button type="button" class="secondary" data-action="worksheet-menu">10ワークの一覧を見る</button>':'')+'</div><div class="path-grid">'+rows.map(card).join('')+'</div><p class="subtle">すべて架空の学習モデルです。実際の税率・金利・価格ではありません。</p></section>';
}
