import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,totals,money,dateText,receipt,groups} from '../public/assets/model.js';
import {credentials,token,valid} from '../lib/auth.mjs';
import handler from '../api/index.mjs';
process.env.ADMIN_PASSWORD='test-only-password';process.env.SESSION_SECRET='test-session-secret-at-least-32-characters';
test('calculations match receipt, preserve decimal volume',()=>{
 assert.deepEqual(totals(defaults),{totalNonSubsidy:'490725',totalSubsidy:'240725',paid:'250000',cash:'250000'});
 assert.equal(totals({...defaults,volume:'1.25'}).paid,'12500');
 assert.equal(totals({...defaults,volume:'0'}).paid,'0');
 assert.equal(money(490725),'490,725');
 assert.equal(dateText(defaults.time),'30/11/2026 18:21:56');
});
test('all fields present and receipt escapes injected HTML',()=>{
 assert.equal(groups.flatMap(([,fields])=>fields).length,19);
 assert.ok(!receipt({...defaults,operator:'<img src=x onerror=alert(1)>'}).includes('<img'));
 assert.ok(receipt({...defaults,paid:'123'}).includes('123'));
});
test('authentication rejects wrong, expired and tampered credentials',()=>{
 assert.ok(credentials('administrator','test-only-password'));
 assert.ok(!credentials('administrator','incorrect'));
 assert.ok(!credentials(null,{}));
 const signed=token();assert.ok(valid(signed));assert.ok(!valid(signed+'x'));assert.ok(!valid(token(Date.now()-1000)));assert.ok(!valid('garbage'));assert.ok(!valid('administrator.'+(Date.now()+10000)+'.'+'é'.repeat(43)));
});
async function request(url,{method='GET',body,headers={}}={}) {
 let statusCode=200,output='';const responseHeaders={};
 const res={setHeader(k,v){responseHeaders[k]=v;},get statusCode(){return statusCode;},set statusCode(v){statusCode=v;},end(v=''){output=v;}};
 await handler({url,method,body,headers,socket:{remoteAddress:'test'}},res);return {statusCode,output,headers:responseHeaders};
}
test('private editor, custom 404, SEO and privacy routes',async()=>{
 assert.equal((await request('/editor')).statusCode,303);
 assert.equal((await request('/editor',{headers:{cookie:`session=${token()}`}})).statusCode,200);
 assert.equal((await request('/missing')).statusCode,404);
 assert.match((await request('/privacy-policy')).output,/Kebijakan Privasi/);
 assert.match((await request('/robots.txt')).output,/Disallow: \/editor/);
 assert.ok(!(await request('/sitemap.xml')).output.includes('/editor'));
});
test('production login and logout accept both official domains and reject untrusted origins',async()=>{
 const saved={VERCEL:process.env.VERCEL,SITE_URL:process.env.SITE_URL};
 process.env.VERCEL='1';
 try {
  for(const configuredOrigin of ['https://struk-bensin.web.id/','https://www.struk-bensin.web.id/']) {
   process.env.SITE_URL=configuredOrigin;
   for(const origin of ['https://struk-bensin.web.id','https://www.struk-bensin.web.id']) {
    const headers={origin,'content-type':'application/json'};
    const login=await request('/api/login',{method:'POST',headers,body:{username:'administrator',password:'test-only-password'}});
    assert.equal(login.statusCode,200,origin);
    assert.match(login.headers['Set-Cookie'],/; Secure/);
    assert.equal((await request('/api/logout',{method:'POST',headers})).statusCode,200);
   }
  }
  for(const origin of [undefined,'null','http://www.struk-bensin.web.id','https://www.struk-bensin.web.id.evil.invalid','https://evil.invalid']) {
   for(const path of ['/api/login','/api/logout']) assert.equal((await request(path,{method:'POST',headers:{origin}})).statusCode,403);
  }
 } finally {
  for(const [key,value] of Object.entries(saved))if(value===undefined)delete process.env[key];else process.env[key]=value;
 }
});
test('login protects origin, sets HttpOnly cookie, logout expires it, rate limit works',async()=>{
 const body={username:'administrator',password:'test-only-password'};
 assert.equal((await request('/api/login',{method:'POST',body,headers:{origin:'https://evil.invalid'}})).statusCode,403);
 const headers={origin:'http://localhost:3000','content-type':'application/json'};
 const result=await request('/api/login',{method:'POST',body,headers});assert.equal(result.statusCode,200);assert.match(result.headers['Set-Cookie'],/HttpOnly; SameSite=Strict/);
 assert.match((await request('/api/logout',{method:'POST',headers})).headers['Set-Cookie'],/Max-Age=0/);
 for(let i=0;i<5;i++)assert.equal((await request('/api/login',{method:'POST',body:{...body,password:'wrong'},headers})).statusCode,401);
 assert.equal((await request('/api/login',{method:'POST',body,headers})).statusCode,429);
});
