// Public product introduction; no paid workbook or paid answer data.
import {shopReplay} from './shop.mjs';
import {purchaseInfo,PACK_REVISION} from './learning-pack-model.mjs';
export const SHOP_PACK=Object.freeze({id:'S09-PACK-02',title:'こども店長・お店経営実践BOOK',worksheets:10,pages:19,revision:'S09-PACK-02-R1',status:'preparing',price:null,noteUrl:'',publicationReview:null});
export const SHOP_TOPICS=Object.freeze([
 ['M01','仕入れる数を決めよう','同じ値段で、仕入れ数を比べる。'],
 ['M02','値段を変えるとどうなる？','値付けによる売上と利益の違い。'],
 ['M03','売れ残りは次の日へ','在庫を次の日へつなげる。'],
 ['M04','仕入れ値が上がった日','原価が異なる品を区別する。'],
 ['M05','お店を続けるお金を残そう','費用と棚の上限を考える。'],
 ['M06','5日間、売値だけ変える','同じ仕入れ計画で2回の実験。'],
 ['M07','売れない日にも費用がかかる','赤字について考える。'],
 ['M08','自分の5日間経営ノート','3店舗から選び、自分で決める。'],
 ['M09','店長会議：2つの案を選ぶ','お客さんと店の立場を比べる。'],
 ['M10','次の実験をデザインしよう','変える条件を1つに絞る。']
].map(Object.freeze));
export const SHOP_SAMPLE_URL='https://manabitane.jp/kodomo-keizai-city/index.html?worksheet=S09-W03';
export function shopSample(){
 const rows=[3,6].map(qty=>shopReplay('stationery',[{qty,price:6}]).rows[0]);
 return [['販売数','sold'],['不足希望','unmet'],['売上','sales'],['利益','profit'],['手元のお金','cash']].map(([label,key])=>({label,a:rows[0][key],b:rows[1][key]}));
}
// Validate independently. Never inherit the first product's sale configuration.
export function shopPurchaseInfo(product=SHOP_PACK){
 if(product?.publicationReview?.attachmentRevision!==SHOP_PACK.revision)return null;
 return purchaseInfo({...product,publicationReview:{...product.publicationReview,attachmentRevision:PACK_REVISION}});
}
