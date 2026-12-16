import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs';
const srv=http.createServer((q,r)=>{const p='dist'+(q.url==='/'?'/index.html':q.url);try{const b=fs.readFileSync(p);r.writeHead(200,{'content-type':p.endsWith('js')?'text/javascript':'text/html'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8123);
const b=await chromium.launch({executablePath: process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>console.log('PAGEERR',e.message,e.stack.slice(0,400)));await pg.route('**/fonts.googleapis.com/**',r=>r.abort());
await pg.addInitScript(()=>{const n=AudioContext.prototype.createOscillator;window.osc=0;AudioContext.prototype.createOscillator=function(){window.osc++;return n.call(this)}});
await pg.goto('http://localhost:8123/');await pg.waitForSelector('body.ready',{timeout:60000});

const T=()=>pg.evaluate(()=>['clock','big','hits','ammo','firemode','dist','cardh','cgo'].map(i=>i+'='+document.getElementById(i).textContent).join(' ')+' reloading='+!document.getElementById('loading').hidden+' lowAmmo='+!document.getElementById('need').hidden+' lock='+!!document.pointerLockElement+' card='+!document.getElementById('card').hidden+' body='+document.body.className);
const w=ms=>pg.waitForTimeout(ms);
console.log('home   ',await T());await pg.click('#gear');await w(400);console.log('settings',await T());await pg.keyboard.press('Escape');await w(200);


const g=()=>pg.evaluate(()=>['hits','hitsof','ammo','mag','firemode','tip'].map(i=>i+'='+document.getElementById(i).textContent).join(' ')+' lock='+!!document.pointerLockElement+' card='+(document.getElementById('card').hidden?'':document.getElementById('cardh').textContent));
await pg.click('#kpick-axe');await pg.click('#knife');await w(2500);console.log('knives ',await g());for(let i=0;i<3;i++){await pg.mouse.down();await w(350);await pg.mouse.up();await w(1500)}console.log('3 throws',await g());await pg.keyboard.press('4');await w(700);for(let i=0;i<30&&await pg.evaluate(()=>document.getElementById('ammo').textContent!=='0');i++){await pg.mouse.down();await w(400);await pg.mouse.up();await w(1700)}await pg.waitForFunction(()=>!document.getElementById('card').hidden,null,{timeout:60000});console.log('round  ',await g(),await pg.evaluate(()=>document.getElementById('cardp').textContent));await pg.screenshot({path:'s_live.png'});
await w(900);await pg.click('#cgo');await w(2500);console.log('again  ',await g());await pg.keyboard.press('p');await w(500);await pg.click('#chome');await w(1200);console.log('home best:',await pg.evaluate(()=>document.getElementById('kbest').textContent+' | held knife '+document.getElementById('kname').textContent));
await pg.click('#gun-pistol');await w(900);await pg.click('#fair');await w(6000);for(let i=0;i<3;i++){await pg.mouse.down();await w(300);await pg.mouse.up();await w(250)}await pg.keyboard.press('r');await w(500);console.log('carnival',await g());await w(2500);console.log('loaded ',await g());await pg.keyboard.press('p');await w(400);await pg.click('#cbench');await w(1000);console.log('bench  ',await pg.evaluate(()=>document.body.className));
await pg.addScriptTag({path:'test/sound.out.js'});console.log(await pg.evaluate(async()=>Object.entries(await soundTest()).map(([k,v])=>k+' peak '+v.peak+' dB '+v.energyDb).join(', ')));
await b.close();srv.close();
