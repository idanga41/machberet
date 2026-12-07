const {webkit,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{const f=path.join('app',decodeURIComponent(q.url.split('?')[0])==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8123);
(async()=>{const b=await webkit.launch();
for(const dev of ['iPad Pro 11 landscape','iPad (gen 7)']){
 const ctx=await b.newContext({...devices[dev]});const p=await ctx.newPage();const log=[];
 p.on('pageerror',e=>log.push('PAGEERROR '+e.message+' '+(e.stack||'').split('\n')[0]));p.on('console',m=>log.push('console.'+m.type()+' '+m.text()));
 await p.goto('http://localhost:8123/');await p.waitForTimeout(1000);
 const hit=async(sel)=>{const el=await p.$(sel);const bb=await el.boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(250)};
 await hit('.k[data-k="א"]');await hit('.k[data-k="מ"]');await hit('.k[data-k="א"]');await hit('.k[data-k=" "]');
 const paper=await p.textContent('#paperW');await hit('[data-tab=words]');const tab=await p.evaluate(()=>!document.getElementById('s-words').hidden);
 const atPoint=await p.evaluate(()=>{const k=document.querySelector('#s-words .k');const r=k.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e.tagName+'.'+e.className});
 console.log(`[${dev}] paper="${paper}" wordsTabOpened=${tab} topElementOverKey=${atPoint}`);console.log(log.join('\n')||'(no console output)');
 await p.screenshot({path:dev.replace(/\W+/g,'_')+'.png'});await ctx.close()}
await b.close();srv.close()})().catch(e=>{console.log('TEST CRASH',e);process.exit(1)});
