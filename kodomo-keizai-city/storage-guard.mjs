// RC24: a checked snapshot prevents known stale destructive writes.
// localStorage has no atomic cross-process compare-and-swap; do not claim locking.
export function inspectSnapshot(storage,key,expected){
 if(expected!==null&&typeof expected!=='string')return {ok:false,reason:'unreadable'};
 try{return storage.getItem(key)===expected?{ok:true}:{ok:false,reason:'changed'};}catch{return {ok:false,reason:'unreadable'};}
}
export function replaceSnapshot(storage,key,expected,next){
 if(next!==null&&typeof next!=='string')return {ok:false,reason:'invalid'};
 const check=inspectSnapshot(storage,key,expected);if(!check.ok)return check;
 try{if(next===null)storage.removeItem(key);else storage.setItem(key,next);return {ok:true};}
 catch{return {ok:false,reason:'write-failed'};}
}
