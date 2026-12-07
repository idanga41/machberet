const {webkit,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);const f=path.join('app',u==='/'?'index.html':u);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8123);
(async()=>{const b=await webkit.launch();console.log('WebKit version',b.version());
 const ctx=await b.newContext({...devices['iPad (gen 7)'],hasTouch:true});const p=await ctx.newPage();const log=[];
 p.on('pageerror',e=>log.push('PAGEERROR '+e.message));p.on('console',m=>log.push('console.'+m.type()+' '+m.text()));
 await p.goto('http://localhost:8123/');await p.waitForTimeout(1200);
 // compile each inline script separately to get the exact syntax error
 const syn=await p.evaluate(()=>[...document.scripts].filter(s=>!s.src).map((s,i)=>{try{new Function(s.textContent);return i+': ok'}catch(e){return i+': '+e.name+': '+e.message+(e.line?' line '+e.line:'')}}));
 console.log('script compile:',JSON.stringify(syn));
 const bb=await (await p.$('.k[data-k="א"]')).boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(300);
 console.log('paper after tap:',JSON.stringify(await p.textContent('#paperW')),'bubble:',JSON.stringify(await p.textContent('#cbW')));
 for(const k of ['מ','א',' ']){const e=await p.$(`.k[data-k="${k}"]`);const r=await e.boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(200)}
 console.log('after more taps:',JSON.stringify(await p.textContent('#paperW')));
 await p.click('[data-tab=words]');console.log('words tab open:',await p.evaluate(()=>!document.getElementById('s-words').hidden));
 await p.click('[data-tab=clock]');await p.waitForTimeout(1500);const f=p.frames().find(x=>x.url().endsWith('clock.html'));
 await f.click('#startBtn');await p.waitForTimeout(500);console.log('clock lesson open:',await f.evaluate(()=>!document.getElementById('ov').hidden));
 console.log(log.join('\n')||'(no console output)');await b.close();srv.close()})().catch(e=>{console.log('TEST CRASH',e);process.exit(1)});
