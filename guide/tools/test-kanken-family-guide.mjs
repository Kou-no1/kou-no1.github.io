// 公式サイトの保護者向けガイドだけに教材案内を追加する。実際の販売は行わない。
import assert from 'node:assert/strict';
import fs from 'node:fs';
const dir=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,dir),'utf8');
const kanken=read('kanken/index.html'),section=kanken.match(/<section class="guide-panel" id="kanken-family-guide">[\s\S]*?<\/section>/)?.[0];
assert.ok(section);assert.match(section,/href="https:\/\/manabitane\.jp\/kanken\/family-guide\.html"/);assert.match(section,/販売はまだ開始していません/);assert.match(section,/購入は無料アプリの利用条件ではありません/);assert.doesNotMatch(section,/note\.com|\.pdf|500円|980円|<script|<form/);
const entries=fs.readdirSync(dir,{withFileTypes:true});
for(const x of entries.filter(x=>x.isDirectory()&&x.name!=='kanken')){const file=new URL(x.name+'/index.html',dir);if(fs.existsSync(file))assert.ok(!fs.readFileSync(file,'utf8').includes('id="kanken-family-guide"'));}
assert.ok(read('../learn/index.html').indexOf('family-guide.html')<0);
console.log('PORTAL KANKEN FAMILY GUIDE PASS: parent guide only, sale not started, no paid link');
