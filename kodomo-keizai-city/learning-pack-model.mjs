// RC85: product content is separate from public sale settings. The paid attachment never belongs in this repo.
import {SALE_CONFIG} from './learning-pack-sale-config.mjs';
export const PRODUCT=Object.freeze({
 id:'S09-PACK-01',name:'こども経済シティ お金と街の探究ワーク',
 worksheets:14,pages:26,...SALE_CONFIG,
 files:Object.freeze([{name:'児童用ワーク14枚（表紙つき）',pages:15},{name:'先生・保護者用 解答・解説・授業案',pages:9},{name:'紙コイン・お買い物トレー',pages:2}])
});
export const PACK_TOPICS=Object.freeze([
 ['W01','20コインで おつかい','小1・2','products/bread','index.html?worksheet=S09-W01'],
 ['W02','家計のお金の流れ','小3〜6','interior-family','index.html?worksheet=S09-W02'],
 ['W03','お店の売上と利益','小3〜6','interior-store','index.html?worksheet=S09-W03'],
 ['W04','単利と複利','中学・高校','interior-bank','index.html?worksheet=S09-W04'],
 ['W05','税と公共サービス','小6〜中学','interior-mayor','index.html?worksheet=S09-W05'],
 ['W06','商品はどう届く？','小5・6','interior-logistics','index.html?worksheet=S09-W06'],
 ['W07','街をめぐるお金','小5〜中学','city-map','index.html?worksheet=S09-W07'],
 ['W08','パンの値段を調べる','小3〜6','products/bread','index.html?worksheet=S09-W08'],
 ['W09','海外から商品を仕入れる','小6〜高校','trade-port','index.html?worksheet=S09-W09'],
 ['W10','品不足の理由を調べる','小3〜6','interior-market','index.html?worksheet=S09-W10'],
 ['PLUS-01','仕事チャレンジ：売値を変える','小4〜中学','interior-store','city-lab.html?mode=job'],
 ['PLUS-02','街のイベント：配送障害','小5〜中学','trade-port','city-lab.html?mode=event'],
 ['PLUS-03','5日間の自由経営','小5〜高校','city-map','city-free.html'],
 ['PLUS-04','まちの未来を考える','小5〜高校','city-map','city-free.html']
].map(row=>Object.freeze(row)));
export const NOTE_ACCOUNT='manabitane_jp';
export const PACK_REVISION='S09-PACK-01-RC83-official-qr-r2';
// Review fields are an operator's explicit checklist, not a network verification or purchase entitlement.
export function purchaseInfo(product=PRODUCT,expectedRevision=PACK_REVISION){
 if(product.status!=='published'||!Number.isSafeInteger(product.price)||product.price<=0||typeof product.noteUrl!=='string'||!product.noteUrl)return null;
 const review=product.publicationReview;
 if(!review||review.articleConfirmed!==true||review.priceConfirmed!==true||review.paidAttachmentConfirmed!==true||review.attachmentRevision!==expectedRevision)return null;
 if(typeof review.checkedOn!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(review.checkedOn))return null;
 const day=new Date(review.checkedOn+'T00:00:00Z');
 if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==review.checkedOn)return null;
 try{
  const url=new URL(product.noteUrl);
  if(url.protocol!=='https:'||url.hostname!=='note.com'||url.port||url.username||url.password||url.search||url.hash||url.href!==product.noteUrl)return null;
  const route=url.pathname.split('/');
  if(route.length!==4||route[1]!==NOTE_ACCOUNT||route[2]!=='n'||!/^n[0-9a-f]{8,32}$/.test(route[3]))return null;
  return Object.freeze({url:url.href,price:product.price});
 }catch{return null;}
}
export function publicNoteUrl(product=PRODUCT){return purchaseInfo(product)?.url??null;}
