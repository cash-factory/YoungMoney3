import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const bundle=await build({entryPoints:['worker/index.ts'],bundle:true,format:'esm',external:['cloudflare:workers'],write:false});
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'journal',modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2025-12-01',d1Databases:['DB'],durableObjects:{AUTH_KDF:{className:'AuthKdf',useSQLite:true}},bindings:{MT5_OBSERVER_DIRECT:'true'}}],port:0}));
let checks=0;
try{
 const db=await mf.getD1Database('DB');
 for(const name of (await readdir('migrations')).sort()){
  const sql=await readFile('migrations/'+name,'utf8');let buffer='';
  for(const line of sql.split(/\r?\n/)){buffer+=line+'\n';if(line.trimEnd().endsWith(';')&&(!buffer.trimStart().startsWith('CREATE TRIGGER')||line.trim()==='END;')){
   // Migration 0022 starts with a comment, and has a one-line trigger body.
   await db.prepare(buffer.trim()).run();buffer='';
  }}
 }
 const now=new Date().toISOString(),future=new Date(Date.now()+3600000).toISOString();
 for(const id of ['member-a','member-b']){
  await db.prepare("INSERT INTO users(id,email,username,display_name,password_hash,password_salt,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)").bind(id,id+'@example.test',id,id,'fixture','fixture',now,now).run();
  await db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').bind(createHash('sha256').update(id).digest('base64'),id,future,now).run();
 }
 const request=async(path,body,headers={})=>mf.dispatchFetch('https://journal.example/api/mt5/'+path,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)});
 const owner=(action,body={},id='member-a')=>request('observer/'+action,body,{cookie:'__Host-ym_session='+id});
 const device=(action,body={},token='')=>request('observer/device/'+action,body,token?{Authorization:'Bearer '+token}:{});
 const expect=async(p,status)=>{const r=await p;const body=await r.json();assert.equal(r.status,status,JSON.stringify(body));checks++;return body;};
 const demo={login:'12345',server:'Example-Demo',terminal:'a'.repeat(64),mode:0,version:'1.010'};
 const sample={ticket:'9007199254741117',order:'9',position_id:'8',time:1798770000,time_msc:1798770000002,type:0,entry:0,reason:3,magic:'0',symbol:'EURUSD',volume:0.01,price:1.12,commission:-0.07,swap:0,profit:0,fee:0,sl:1.11,tp:1.14,comment:'fixture',external_id:''};
 const issue=await expect(owner('issue'),200);
 const claimed=await expect(device('claim',{...demo,version:'1.020',code:issue.code}),200);
 await expect(owner('approve',{...demo,id:issue.id,confirm:true}),200);
 const brokerNow=Math.floor(Date.now()/1000), meta={...demo,version:'1.020',currency:'USD',broker_now:brokerNow};
 const post=(action,fields={},token=claimed.token)=>device(action,{...meta,...fields},token);
 const plan=await expect(post('recover-plan'),200);assert.equal(plan.end-plan.start,86400);assert.equal(plan.cursor,brokerNow-30*86400);
 const wrong=await expect(post('recover-plan',{currency:'ZAR'}),409);
 const mk=(ticket,delta,position,entry,type,volume,profit=0,commission=0,swap=0,fee=0)=>({...sample,ticket:String(ticket),position_id:String(position),time:plan.start+delta,time_msc:(plan.start+delta)*1000+4,entry,type,volume,profit,commission,swap,fee});
 const full=[mk(100,1,8,0,0,.1,0,-.1),mk(101,2,8,0,0,.2,0,-.2),mk(102,3,8,1,1,.1,1.5,-.1),mk(103,4,8,1,1,.2,2.5,-.2,-.03,-.02),
   mk(104,5,9,1,1,.1),mk(105,6,10,0,0,.1),mk(106,7,10,2,1,.2),
   ...Array.from({length:18},(_,i)=>mk(200+i,8+i,100+i,0,0,.01))];
 // Prior M1 pilot sample persists across pairing. A zero replay cannot
 // erase evidence already acknowledged by either ingestion path.
 await expect(post('sync',{deals:[full.at(-1)]}),200);
 await expect(post('recover-start',{scan:'omits_m1',start:plan.start,end:plan.end,total:0}),200);
 await expect(post('recover-page',{scan:'omits_m1',offset:0,deals:[]}),409);
 const start={scan:'first_window',start:plan.start,end:plan.end,total:full.length};
 await Promise.all([expect(post('recover-start',start),200),expect(post('recover-start',start),200)]);
 await expect(post('recover-page',{scan:start.scan,offset:20,deals:full.slice(20)}),409);
 const concurrent=await Promise.all([expect(post('recover-page',{scan:start.scan,offset:0,deals:full.slice(0,20)}),200),expect(post('recover-page',{scan:start.scan,offset:0,deals:full.slice(0,20)}),200)]);for(const page1 of concurrent){assert.equal(page1.next,20);assert.equal(page1.complete,false);}
 // Incomplete windows must not be projected and must not advance the cursor.
 let review=await expect(owner('recovery-review'),200);assert.equal(review.positions.length,0);assert.equal(review.accounts[0].cursor,plan.cursor);
 const other=await expect(owner('recovery-review',{},'member-b'),200);assert.deepEqual(other.accounts,[]);
 await expect(owner('recovery-review',{account:review.account},'member-b'),404);
 const lost=await expect(post('recover-page',{scan:start.scan,offset:0,deals:full.slice(0,20)}),200);assert.equal(lost.next,20);
 await expect(post('recover-page',{scan:start.scan,offset:0,deals:[{...full[0],profit:9},...full.slice(1,20)]}),409);
 await expect(post('recover-page',{scan:start.scan,offset:20,deals:[full[0],...full.slice(21)]}),409);
 assert.equal(Number((await db.prepare('SELECT count(*) n FROM mt5_observer_recovery_deals').first()).n),20);
 await expect(post('recover-page',{scan:start.scan,offset:20,deals:full.slice(20)},'bad'),401);
 // Revocation and explicit fresh pairing recover from the last completed cursor.
 await expect(owner('revoke',{id:issue.id}),200);
 await expect(post('recover-page',{scan:start.scan,offset:20,deals:full.slice(20)}),403);
 const issue2=await expect(owner('issue'),200);
 const claim2=await expect(device('claim',{...demo,version:'1.020',code:issue2.code}),200);
 await expect(owner('approve',{...demo,id:issue2.id,confirm:true}),200);
 const post2=(action,fields={})=>post(action,fields,claim2.token);
 const retry=await expect(post2('recover-plan'),200);assert.equal(retry.cursor,plan.cursor);
 await expect(post2('recover-start',{...start,scan:'omits_m2',total:1}),200);
 await expect(post2('recover-page',{scan:'omits_m2',offset:0,deals:[full.at(-1)]}),409);
 const cursorHeld=await expect(post2('recover-plan'),200);assert.equal(cursorHeld.cursor,plan.cursor);
 await expect(post2('recover-start',{...start,scan:'replay_window'}),200);
 await expect(post2('recover-page',{scan:'replay_window',offset:0,deals:[{...full[0],profit:17},...full.slice(1,20)]}),409);
 await expect(post2('recover-page',{scan:'replay_window',offset:0,deals:full.slice(0,20)}),200);
 const finals=await Promise.all([expect(post2('recover-page',{scan:'replay_window',offset:20,deals:full.slice(20)}),200),expect(post2('recover-page',{scan:'replay_window',offset:20,deals:full.slice(20)}),200)]);for(const final of finals){assert.equal(final.complete,true);assert.equal(final.next,full.length);}
 const ack=await expect(post2('recover-page',{scan:'replay_window',offset:20,deals:full.slice(20)}),200);assert.equal(ack.complete,true);
 assert.equal(Number((await db.prepare('SELECT count(*) n FROM mt5_observer_recovery_deals').first()).n),full.length);
 review=await expect(owner('recovery-review'),200);assert.equal(review.accounts[0].cursor,plan.end);assert.equal(review.journal_projection,false);assert.equal(review.coverage_proven,false);
 const tail=await expect(owner('recovery-review',{account:review.account,offset:20}),200);
 const positions=[...review.positions,...tail.positions],closed=positions.find(p=>p.position_id==='8');
 assert.equal(closed.status,'candidate_closed');assert.equal(closed.entry_volume,'0.3');assert.equal(closed.closed_volume,'0.3');assert.equal(closed.net_profit,'3.35');assert.equal(closed.costs,'-0.65');
 assert.equal(positions.find(p=>p.position_id==='9').status,'needs_review');assert.equal(positions.find(p=>p.position_id==='10').status,'needs_review');
 assert.ok(positions.some(p=>p.status==='incomplete_or_open'));
 const nextPlan=await expect(post2('recover-plan'),200);assert.equal(nextPlan.start,plan.end-3600);
 await expect(post2('recover-start',{scan:'empty_day',start:nextPlan.start,end:nextPlan.end,total:0}),200);
 await expect(post2('recover-page',{scan:'empty_day',offset:0,deals:[]}),200);
 const later=await expect(post2('recover-plan'),200);assert.equal(later.cursor,nextPlan.end);
 // Simulate a near-current cursor and delayed insertion inside the normal
 // overlapping tail; an exact prior receipt cannot be lost during new scans.
 const current=brokerNow-120;
 await db.prepare("UPDATE mt5_observer_recovery SET cursor=?,last_completed=? WHERE id=?").bind(current,Date.now()-121000,review.account).run();
 const overlap=await expect(post2('recover-plan'),200);assert.equal(overlap.start,current-3600);
 const late={...sample,ticket:'9900',position_id:'99',time:current-30,time_msc:(current-30)*1000,entry:0,type:0};
 await expect(post2('recover-start',{scan:'late_window',start:overlap.start,end:overlap.end,total:1}),200);
 await expect(post2('recover-page',{scan:'late_window',offset:0,deals:[late]}),200);
 const wait=await expect(post2('recover-plan'),200);assert.equal(wait.wait,true);
 const regression=await expect(post2('recover-plan',{broker_now:brokerNow-1}),200);assert.equal(regression.clock_regressed,true);
 await expect(post2('sync',{deals:[{...full[0],profit:123}]}),409);
 const activeStatus=await expect(owner('status'),200);assert.ok(activeStatus.connections[0].recovery_last_completed);

 await db.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES('mt5_capture_paused','true',?)").bind(now).run();
 await expect(post2('recover-plan'),403);
 assert.equal(Number((await db.prepare("SELECT count(*) AS n FROM workspace_records WHERE table_name='trades'").first()).n),0);
 if(process.env.YM3_BROWSER_REVIEW==='1'){
   const {chromium}=await import('playwright'),{createServer}=await import('node:http'),fs=await import('node:fs/promises'),path=await import('node:path');
   const dir=path.resolve('dist');
   const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
   const server=createServer(async(req,res)=>{
     try{
       const url=new URL(req.url,'http://127.0.0.1');
       if(url.pathname.startsWith('/api/')){
         const chunks=[];for await(const chunk of req)chunks.push(chunk);
         const body=Buffer.concat(chunks);
         // Fictional fixture session only, never a real account token.
         const headers={'cookie':'__Host-ym_session=member-a','content-type':req.headers['content-type']||'application/json','origin':'https://journal.example'};
         const r=await mf.dispatchFetch('https://journal.example'+url.pathname+url.search,{method:req.method,headers,...(body.length?{body}:{})});
         res.writeHead(r.status,{'content-type':r.headers.get('content-type')||'application/json'});res.end(Buffer.from(await r.arrayBuffer()));return;
       }
       let file=path.resolve(dir,'.'+url.pathname);
       if(!file.startsWith(dir+'/')||!(await fs.stat(file).catch(()=>null))?.isFile())file=path.join(dir,'index.html');
       res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});res.end(await fs.readFile(file));
     }catch(e){res.writeHead(500);res.end(String(e));}
   });
   await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
   let browser;
   try{
     const args=process.env.YM3_CHROMIUM_ARGS?JSON.parse(process.env.YM3_CHROMIUM_ARGS):[];
     browser=await chromium.launch({headless:true,args,...(process.env.YM3_CHROMIUM_EXECUTABLE?{executablePath:process.env.YM3_CHROMIUM_EXECUTABLE}:{})});
     for(const width of [1440,390]){
       const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];
       page.on('pageerror',e=>errors.push(e.message));
       await page.goto('http://127.0.0.1:'+server.address().port+'/#journal',{waitUntil:'domcontentloaded'});
       const panel=page.getByRole('region',{name:'Observer Direct recovered executions'});
       await panel.waitFor({timeout:15000});
       await panel.getByRole('button',{name:'Inspect execution candidates'}).click();
       await panel.getByText('Incomplete or open').first().waitFor();
       assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
       assert.equal(errors.length,0);
       await panel.getByRole('button',{name:'Next'}).click();
       await panel.getByText('Closed candidate').waitFor();
       const summary=panel.locator('summary').filter({hasText:'Closed candidate'}).first();
       await summary.click();
       await panel.getByText('3.35 USD',{exact:true}).waitFor();
       await panel.getByText('Unavailable',{exact:true}).waitFor();
       await page.screenshot({path:'artifacts/observer-recovery-'+width+'.png',animations:'disabled'});
       await page.close();
     }
     console.log('Actual journal browser: desktop/mobile read-only projection and pagination verified against local Worker.');
   }finally{await browser?.close();server.close();}
 }
 console.log('Observer recovery worker entry point:',checks,'HTTP assertions passed; re-pair recovery and partial-close projection verified with synthetic broker data; canonical journal untouched.');
}finally{await mf.dispose();}
