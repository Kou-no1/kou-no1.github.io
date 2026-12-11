// RC19: only complete, reviewed art groups can enter the dedicated illustration catalog.
import {READY_ART_GROUPS} from './glossary-art-ready.mjs';
const rows={
 supply:{
  overview:'supply-overview',terms:{
   production:['生産','稲を収穫する人と、米を加工して袋に詰める人。','原料を育て、加工し、使える商品にしていく仕事を見つけよう。'],
   logistics:['物流','箱を積み込む配送の仕事と、荷物を載せるトラック。','作った品物を必要な場所へ運ぶには、どんな仕事や設備が必要かな？'],
   supply:['供給','稲の収穫と、袋詰めされた米を保管する倉庫。','作れた量・保管できる量・運べる量によって、供給できる量は変わる。'],
   demand:['需要','食品売場でそれぞれの品物を選ぶ買い物客。','何をどれだけ買いたいかは、人や条件によって変わる。'],
   prices:['物価','食品・衣服・理容サービスのある商店街。','一つの商品だけでなく、いろいろな品物やサービスの価格を考えよう。']
  }
 },
 world:{
  overview:'world-overview',terms:{
   import:['輸入','海外から届いた貨物を受け取る港のイメージ。','海外から買い入れた品物の代金と運ぶ費用を考えよう。'],
   export:['輸出','国内で作られた商品を海外向けに送り出すイメージ。','海外へ売るときの代金と費用を分けて考えよう。'],
   exchange:['為替','異なる形の架空通貨を交換する窓口のイメージ。','同じ外国通貨でも、換算する基準が変わると円の金額は変わる。'],
   'weak-yen':['円安・円高','輸入する側と輸出する側がそれぞれ代金を確かめるイメージ。','同じ為替変化を異なる立場から考えよう。'],
   'trade-balance':['貿易差額','輸出と輸入の荷物や帳簿を比較するイメージ。','荷物の個数ではなく商品の代金を比べる。差額だけで経済の豊かさは決められない。']
  }
 }
};
function freeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
export const ART_GROUPS=freeze(Object.fromEntries(Object.entries(rows).map(([id,g])=>[id,[g.overview,...Object.keys(g.terms)]])));
export function artCatalog(groups=READY_ART_GROUPS){
 if(!Array.isArray(groups)||new Set(groups).size!==groups.length||!groups.every(id=>typeof id==='string'&&Object.hasOwn(rows,id)))throw Error('未登録のイラスト分野');
 const terms={},categories={},paths=[];
 for(const id of groups){
  const g=rows[id];categories[id]='glossary/'+g.overview+'.webp';paths.push('assets/'+categories[id]);
  for(const [term,[label,alt,caption]] of Object.entries(g.terms)){const path='glossary/'+term+'.webp';terms[term]={path,label,alt,caption};paths.push('assets/'+path);}
 }
 return freeze({terms,categories,paths});
}
export const ADDITIONAL_ART=artCatalog();
