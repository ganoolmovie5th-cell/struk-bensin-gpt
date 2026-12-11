import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {translate,english} from '../public/assets/translations.js';
import {groups,defaults,receipt} from '../public/assets/model.js';
import {login,editor,privacy,notFound} from '../lib/pages.mjs';
const init=readFileSync(new URL('../public/assets/preferences-init.js',import.meta.url),'utf8');
test('preferences validate stored settings and tolerate unavailable storage',()=>{
 for(const [stored,dark,language,theme] of [[{language:'en',theme:'dark'},false,'en','dark'],[{language:'bad',theme:'bad'},true,'id','dark'],[null,false,'id','light']]){
  const root={dataset:{}};
  vm.runInNewContext(init,{document:{documentElement:root},matchMedia:()=>({matches:dark}),localStorage:{getItem(key){if(!stored)throw Error('blocked');return stored[key.replace('struk-','')];}}});
  assert.equal(root.lang,language);assert.equal(root.dataset.theme,theme);
 }
});
test('English covers form labels, dynamic printer hints and page titles',()=>{
 for(const [group,fields] of groups){assert.ok(english[group]);for(const [,label] of fields)if(!['Shift','Operator','Cash'].includes(label))assert.ok(english[label],label);}
 assert.equal(translate('Siap untuk printer thermal 80 mm','en'),'Ready for 80 mm thermal printing');
 assert.equal(translate('Editor Struk | Struk Bensin','en'),'Receipt Editor | Struk Bensin');
 assert.equal(translate('Keluar','id'),'Keluar');assert.equal(translate('not-a-key','en'),'not-a-key');
 assert.match(receipt(defaults),/Subsidi Pemerintah/);
});
test('all pages provide one preferences toolbar; receipt retains Indonesian language',()=>{
 for(const render of [login,editor,privacy,notFound]){const html=render();assert.equal((html.match(/id="theme-toggle"/g)||[]).length,1);assert.ok(html.includes('preferences-init.js'));assert.ok(html.includes('data-language="en"'));}
 assert.ok(editor().includes('id="receipt" lang="id"'));
});

test('single print action, icon-only theme and five receipt separators',()=>{
 const html=editor();assert.ok(!html.includes('id="print-top"'));assert.ok(html.includes('id="print" class="primary">Cetak struk</button>'));
 assert.ok(!html.includes('<span>Terang</span>'));
 assert.equal((receipt(defaults).match(/class="receipt-divider"/g)||[]).length,5);
});
