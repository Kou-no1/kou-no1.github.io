// RC83: public, read-only sales introduction. The paid attachment never belongs in this repo.
export const PRODUCT=Object.freeze({
 id:'S09-PACK-01',name:'こども経済シティ お金と街の探究ワーク',
 worksheets:14,pages:26,price:980,status:'preparing',noteUrl:'',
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
export function publicNoteUrl(product=PRODUCT){
 if(product.status!=='published'||typeof product.noteUrl!=='string'||!product.noteUrl)return null;
 try{
  const url=new URL(product.noteUrl);
  if(url.protocol!=='https:'||url.hostname!=='note.com'||url.port||url.username||url.password||url.search||url.hash)return null;
  if(!/^\/[A-Za-z0-9_-]+\/n\/n[0-9a-f]{8,}$/i.test(url.pathname))return null;
  return url.href;
 }catch{return null;}
}
