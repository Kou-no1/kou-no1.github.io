document.querySelector('#print-pack').addEventListener('click',()=>window.print());
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
