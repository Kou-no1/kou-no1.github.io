// Third product. The free sample uses actual cycle transactions, not the paid answers.
import {CYCLE_START,CYCLE_NAMES,cycleDefault,cycleReplay} from './cycle.mjs';
import {purchaseInfo,PACK_REVISION} from './learning-pack-model.mjs';
export const CLASS_PACK=Object.freeze({id:'S09-PACK-03',title:'みんなでつくる街・経済探究授業BOX',worksheets:8,pages:21,revision:'S09-PACK-03-R1',status:'preparing',price:null,noteUrl:'',publicationReview:null});
export const CLASS_TOPICS=Object.freeze([
 ['C01','街の7つの役割','開始現金と役割を確かめる。'],
 ['C02','1日目の取引を追おう','紙コインを使って取引を体験する。'],
 ['C03','お金はどこへ行った？','現金と商品の帳簿を分ける。'],
 ['C04','5日間の街を観察しよう','必要品の不足と在庫を見る。'],
 ['C05','収穫と配送のトラブル','3日目の条件の違いを調べる。'],
 ['C06','街の対策会議','配送障害への対策を比較する。'],
 ['C07','売値と預金の変化','基準の計画と条件を変えた案を比べる。'],
 ['C08','次の街をデザインしよう','新しい問いと対策を説明する。']
].map(Object.freeze));
export const CLASS_ROLES=Object.freeze([['farm','glossary/production'],['factory','trade-factory'],['carrier','interior-logistics'],['shop','interior-store'],['home','interior-family'],['city','interior-mayor'],['bank','interior-bank']].map(([id,art])=>Object.freeze({id,art,name:CYCLE_NAMES[id],start:CYCLE_START[id]})));
export const CLASS_SAMPLE_URL='https://manabitane.jp/kodomo-keizai-city/city-free.html';
export function classSample(){
 const day=cycleReplay('normal',[cycleDefault()]).days[0];
 const transactions=day.ledger.slice(0,4);
 const balances={...CYCLE_START};
 for(const t of transactions){balances[t.from]-=t.n;balances[t.to]+=t.n;}
 return {transactions:transactions.map(t=>({...t,fromName:CYCLE_NAMES[t.from],toName:CYCLE_NAMES[t.to]})),rows:CLASS_ROLES.map(r=>({name:r.name,id:r.id,start:r.start,end:balances[r.id]})),total:Object.values(balances).reduce((a,b)=>a+b,0)};
}
export function classPurchaseInfo(product=CLASS_PACK){
 if(product?.publicationReview?.attachmentRevision!==CLASS_PACK.revision)return null;
 return purchaseInfo({...product,publicationReview:{...product.publicationReview,attachmentRevision:PACK_REVISION}});
}
