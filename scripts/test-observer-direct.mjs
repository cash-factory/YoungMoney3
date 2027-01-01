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
 const issued=await expect(owner('issue'),200);
 await expect(device('claim',{...demo,code:issued.code,mode:2}),400);
 const claimed=await expect(device('claim',{...demo,code:issued.code}),200);
 assert.equal(claimed.state,'claimed');
 await expect(device('claim',{...demo,code:issued.code}),409);
 await expect(device('sync',{...demo,deals:[sample]},claimed.token),409);
 await expect(owner('approve',{...demo,id:issued.id,confirm:true},'member-b'),409);
 const other=await expect(owner('status',{},'member-b'),200);assert.equal(other.connections.length,0);
 await expect(owner('approve',{...demo,login:'7',id:issued.id,confirm:true}),409);
 await expect(owner('approve',{...demo,id:issued.id,confirm:true}),200);
 const poll=await expect(device('poll',demo,claimed.token),200);assert.equal(poll.state,'active');
 await expect(device('sync',{...demo,server:'Wrong-Demo',deals:[sample]},claimed.token),409);
 await expect(device('sync',{...demo,mode:2,deals:[sample]},claimed.token),409);
 await expect(request('device/poll',{}, {Authorization:'Bearer '+claimed.token}),401);
 await expect(device('sync',{...demo,deals:[{...sample,ticket:9007199254741117}]},claimed.token),400);
 const accepted=await expect(device('sync',{...demo,deals:[sample]},claimed.token),200);assert.equal(accepted.acknowledged,1);assert.equal(accepted.coverage_proven,false);assert.equal(accepted.journal_projection,false);
 // A repeated exact receipt must not execute a redundant UPDATE on the evidence row.
 await db.prepare('CREATE TABLE test_observer_updates(n INTEGER NOT NULL)').run();
 await db.prepare('CREATE TRIGGER test_observer_update AFTER UPDATE ON mt5_observer_direct_deals BEGIN INSERT INTO test_observer_updates VALUES (1); END;').run();
 await expect(device('sync',{...demo,deals:[Object.fromEntries(Object.entries(sample).reverse())]},claimed.token),200);
 assert.equal(Number((await db.prepare('SELECT count(*) AS n FROM test_observer_updates').first()).n),0,'Exact duplicate should not perform a row update');
 const count=async()=>Number((await db.prepare('SELECT count(*) AS n FROM mt5_observer_direct_deals').first()).n);
 assert.equal(await count(),1);
 await expect(device('sync',{...demo,deals:[{...sample,ticket:'999'},{...sample,profit:999}]},claimed.token),409);
 assert.equal(await count(),1,'Conflicting batch must rollback new rows');
 const records=await db.prepare('SELECT payload FROM mt5_observer_direct_deals').all();assert.equal(JSON.parse(records.results[0].payload).ticket,sample.ticket);assert.equal(JSON.parse(records.results[0].payload).profit,0);
 const status=await expect(owner('status'),200);assert.equal(status.connections[0].received_deals,1);assert.ok(status.connections[0].last_sync);assert.ok(!JSON.stringify(status).includes(claimed.token));
 const duplicate=await expect(owner('issue'),200);
 await expect(device('claim',{...demo,server:'EXAMPLE-DEMO',code:duplicate.code}),200);
 await expect(owner('approve',{...demo,server:'EXAMPLE-DEMO',id:duplicate.id,confirm:true}),409);
 await db.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES('mt5_capture_paused','true',?)").bind(now).run();
 await expect(device('sync',{...demo,deals:[sample]},claimed.token),403);
 await db.prepare("UPDATE site_settings SET value='false' WHERE key='mt5_capture_paused'").run();
 // A later Classic link for this identity blocks the experimental receiver.
 await db.prepare("INSERT INTO mt5_devices(id,owner,expires,revoked) VALUES('classic-fixture','member-a',?,0)").bind(Date.now()+3600000).run();
 await db.prepare("INSERT INTO mt5_links(id,device,owner,account_id,status,expires,login,server,trade_mode) VALUES('classic-link','classic-fixture','member-a','classic-account','connected',?,'12345','EXAMPLE-DEMO',0)").bind(Date.now()+3600000).run();
 await expect(device('sync',{...demo,deals:[{...sample,ticket:'999'}]},claimed.token),409);
 assert.equal(await count(),1);
 await db.prepare("UPDATE mt5_links SET status='revoked' WHERE id='classic-link'").run();
 await db.prepare("UPDATE mt5_observer_direct SET token_expires=0 WHERE id=?").bind(issued.id).run();
 await expect(device('poll',demo,claimed.token),403);
 await db.prepare("UPDATE mt5_observer_direct SET token_expires=? WHERE id=?").bind(Date.now()+3600000,issued.id).run();
 await expect(owner('revoke',{id:issued.id}),200);
 await expect(device('sync',{...demo,deals:[sample]},claimed.token),403);
 assert.equal(await count(),1,'Revocation preserves evidence');
 const expired=await expect(owner('issue'),200);
 await db.prepare('UPDATE mt5_observer_direct SET pair_expires=0 WHERE id=?').bind(expired.id).run();
 await expect(device('claim',{...demo,code:expired.code}),409);
 assert.equal(Number((await db.prepare("SELECT count(*) AS n FROM workspace_records WHERE table_name='trades'").first()).n),0);
 console.log('Observer Direct worker entry point:',checks,'HTTP assertions passed; raw evidence preserved and journal untouched.');
}finally{await mf.dispose();}
