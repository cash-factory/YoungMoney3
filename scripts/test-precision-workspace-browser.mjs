import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs';import fsp from 'node:fs/promises';import path from 'node:path';
const root=path.resolve(process.argv[2] || '../precision-preview-site/dist'),out=path.resolve(process.argv[3] || 'artifacts/precision-qa');
await fsp.mkdir(out,{recursive:true});
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg'};
let apiNetwork=0;
const server=http.createServer((req,res)=>{let u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+u.pathname);if(u.pathname.startsWith('/api/')){apiNetwork++;res.writeHead(403);return res.end('API network prohibited')}if(f!==root&&!f.startsWith(root+'/')){res.writeHead(403);return res.end()}if(!fs.existsSync(f)||!fs.statSync(f).isFile())f=root+'/index.html';res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.YM3_CHROMIUM_EXECUTABLE ? {executablePath:process.env.YM3_CHROMIUM_EXECUTABLE} : {})});
const pages=['dashboard','trades','journal','media','calendar','trading-plan','strategies','setups','risk-management','goals','market-sessions','strategy-testing','brokers-charting','copy-studio','weekly-reviews','analytics','ai','resources','notes','study-material','account-settings','admin-operations','mt5','workspace-setup'];
const results=[];
try{
for(const scenario of [{width:1440,height:900,theme:'dark'},{width:390,height:844,theme:'dark'},{width:1440,height:900,theme:'light'}]){
 const context=await browser.newContext({viewport:{width:scenario.width,height:scenario.height},reducedMotion:'reduce'});
 await context.addInitScript(({theme})=>{localStorage.setItem('journal-palette','craftylabs-studio');localStorage.setItem('journal-theme',theme)},scenario);
 const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const route of scenario.theme==='light'?['dashboard','trades','journal','analytics','mt5']:pages){
  const n=scenario.width+'-'+scenario.theme+'-'+route;
  try{
    await p.goto(base+'/#'+route,{waitUntil:'domcontentloaded'});
    await p.locator('[data-workspace-page="'+route+'"]').waitFor({timeout:8500});
    await p.waitForTimeout(200);
    const r=await p.evaluate(()=>{
       const main=document.querySelector('#workspace-content'),heading=main?.querySelector('h1'),vp=innerWidth,bodyText=main?.innerText||'';
       const pulse=document.querySelector('.ym-dash-pulse');
       return {heading:heading?.textContent,overflow:document.documentElement.scrollWidth>vp+2,viewport:vp,width:document.documentElement.scrollWidth,firstMetricBottom:pulse?.getBoundingClientRect().bottom,viewportHeight:innerHeight,crash:bodyText.includes('The workspace hit a problem')||!bodyText.trim(),text:bodyText.slice(0,250)};
    });
    if(['dashboard','trades','journal','analytics','mt5','calendar','strategies','risk-management','weekly-reviews','admin-operations','copy-studio'].includes(route))await p.screenshot({path:out+'/'+n+'.png',animations:'disabled'});
    results.push({name:n,...r,errors:errors.splice(0)});
  }catch(e){results.push({name:n,error:String(e).split('\n')[0],errors:errors.splice(0),current:await p.locator('body').innerText().then(x=>x.slice(0,160)).catch(()=>null)})}
 }
 await context.close();
}
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
await p.goto(base+'/#dashboard',{waitUntil:'domcontentloaded'});
await p.getByRole('tablist',{name:'Dashboard sections'}).waitFor({timeout:8000});
await p.getByRole('tab',{name:'Recent trades'}).click();await p.locator('#dashboard-panel-recent').waitFor();
await p.keyboard.press('ArrowRight'); await p.locator('#dashboard-panel-deep-dive').waitFor();
await p.getByRole('tab',{name:'Overview'}).click();
await p.locator('.ym-precision-focus-details summary').click();
if(!await p.locator('.ym-precision-focus-details').evaluate(e=>e.open))throw Error('focus disclosure failed');
const blocked=await p.evaluate(async()=>{const r=await fetch('/api/data',{method:'POST',body:JSON.stringify({action:'insert',table:'trades',payload:{}})});return r.status;});
results.push({interaction:'dashboard tab click, keyboard navigation, focus expansion, mutation block',blocked,apiNetwork});
await p.close();
if(results.some(r=>r.error||r.crash||r.overflow||r.errors?.length)||blocked!==403||apiNetwork!==0)throw Error('Precision preview verification failed');
}finally{await fsp.writeFile(out+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));await browser.close();server.close()}
