// Optional same-origin media only. The transcript is independent and works offline.
export function tutorialMedia(catalog,manifest){
 if(!manifest||!['preview','reviewed'].includes(manifest.status)||!Array.isArray(manifest.videos)||!Array.isArray(catalog)||manifest.videos.length!==catalog.length||!/^([0-9a-f]{40}|local)$/.test(manifest.source_commit??''))return null;
 const out=new Map();
 for(const row of manifest.videos){
  const c=catalog.find(x=>x.id===row?.id);
  if(!c||out.has(row.id)||!['first-shopping','glossary','teacher-demo'].includes(row.id))return null;
  if(row.seconds!==c.steps.reduce((n,s)=>n+s.seconds,0))return null;
  const base='assets/tutorial/'+row.id;
  if(row.src!==base+'.mp4'||row.poster!==base+'-poster.png'||row.captions!==base+'.vtt'||!Number.isSafeInteger(row.bytes)||row.bytes<=0||row.bytes>5_000_000||!/^[0-9a-f]{64}$/.test(row.sha256??''))return null;
  out.set(row.id,Object.freeze({...row,status:manifest.status}));
 }
 // Catalog controls whether a video is approved for the current UI. Old media remains intact.
 for(const row of catalog){
  const expected=manifest.status==='preview'?'preview':'approved';
  if(row.media?.status!==expected)out.delete(row.id);
 }
 return out;
}
