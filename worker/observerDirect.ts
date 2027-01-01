import { recoveryDevice,recoveryReview } from './observerRecovery';
// Demo-only M1 evidence inbox. No trade projection, copier authority, or
// existing Signal Desk token is accepted. Browser pairing requires confirmation.
type Fields=Record<string,unknown>;
type Connection={id:string;owner:string;state:string;login:string;server:string;terminal:string;version:string;pair_expires:number;token_expires:number;approved_at:number|null;last_sync:number|null};
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error:string,status=400)=>json({error},status);
const object=(v:unknown):v is Fields=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const hex=(n:number)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const hash=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
const bounded=(v:unknown,n:number):v is string=>typeof v==='string'&&v.length>0&&v.length<=n&&!/[\x00-\x1f\x7f]/.test(v);
const u64=(v:unknown):v is string=>typeof v==='string'&&/^(0|[1-9][0-9]{0,19})$/.test(v)&&BigInt(v)<=18446744073709551615n;
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e13;
const integer=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const identity=(f:Fields)=>u64(f.login)&&f.login!=='0'&&bounded(f.server,128)&&typeof f.terminal==='string'&&/^[a-f0-9]{64}$/.test(f.terminal)&&f.mode===0;
const matches=(f:Fields,c:Connection)=>identity(f)&&f.login===c.login&&String(f.server).toLowerCase()===c.server.toLowerCase()&&f.terminal===c.terminal;
const allowedDealFields=['ticket','order','position_id','time','time_msc','type','entry','reason','magic','symbol','volume','price','commission','swap','profit','fee','sl','tp','comment','external_id'];
// Fixed order makes retries independent of incoming JSON object ordering.
function deal(v:unknown):Fields|null {
  if(!object(v)||Object.keys(v).some(k=>!allowedDealFields.includes(k)))return null;
  if(!u64(v.ticket)||v.ticket==='0'||!u64(v.order)||!u64(v.position_id)||!u64(v.magic)
     ||!integer(v.time)||!integer(v.time_msc)||v.time_msc<=0||Math.floor(v.time_msc/1000)!==v.time
     ||!integer(v.type)||v.type>30||!integer(v.entry)||v.entry>3||!integer(v.reason)||v.reason>30
     ||typeof v.symbol!=='string'||v.symbol.length>80||/[\x00-\x1f\x7f]/.test(v.symbol)
     ||!['volume','price','commission','swap','profit','fee','sl','tp'].every(k=>finite(v[k]))
     ||Number(v.volume)<0||Number(v.price)<0||Number(v.sl)<0||Number(v.tp)<0
     ||(v.type===0||v.type===1)&&(!v.symbol||v.position_id==='0'||Number(v.volume)<=0||Number(v.price)<=0)
     ||!['comment','external_id'].every(k=>typeof v[k]==='string'&&String(v[k]).length<=256))return null;
  return Object.fromEntries(allowedDealFields.map(k=>[k,v[k]]));
}
export async function observerDirectRoute(request:Request,db:D1Database,owner:string|null,enabled:boolean,limit:(key:string,n:number)=>Promise<boolean>) {
  if(!enabled)return fail('Observer Direct is not enabled.',404);
  if(request.method!=='POST')return fail('POST required.',405);
  const action=new URL(request.url).pathname.split('/').pop()||'';
  const reader=request.body?.getReader();let bytes=0,content='',decoder=new TextDecoder();
  if(reader)while(true){const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>65536){await reader.cancel();return fail('Request too large.',413);}content+=decoder.decode(chunk.value,{stream:true});}
  let f:Fields;
  try{const parsed:unknown=JSON.parse(content+decoder.decode());if(!object(parsed))return fail('Invalid request.');f=parsed;}catch{return fail('Invalid request.');}
  const now=Date.now(),q=(sql:string,...args:unknown[])=>db.prepare(sql).bind(...args);
  const paused=async()=>Boolean((await q("SELECT value FROM site_settings WHERE key='mt5_capture_paused'").first<{value:string}>())?.value==='true');
  const existingClassic=(c:Connection)=>q("SELECT id FROM mt5_links WHERE owner=? AND login=? AND server=? COLLATE NOCASE AND status='connected'",c.owner,c.login,c.server).first();
  if(owner) {
    if(action==='recovery-review'){
      if(!await limit('observer-review:'+owner,120))return fail('Try again later.',429);
      return recoveryReview(db,owner,f);
    }
    if(!['issue','status','approve','revoke'].includes(action))return fail('Not found.',404);
    if(action==='status'){
      const rows=await q(`SELECT id,state,login,server,terminal,version,pair_expires,token_expires,approved_at,last_sync,
        (SELECT count(*) FROM mt5_observer_direct_deals d WHERE d.connection=c.id) AS received_deals,
        (SELECT a.cursor FROM mt5_observer_recovery a WHERE a.owner=c.owner AND a.login=c.login AND a.server=c.server COLLATE NOCASE) AS recovery_cursor,
        (SELECT a.last_completed FROM mt5_observer_recovery a WHERE a.owner=c.owner AND a.login=c.login AND a.server=c.server COLLATE NOCASE) AS recovery_last_completed
        FROM mt5_observer_direct c WHERE owner=? AND (state='active' OR (state IN ('issued','claimed') AND pair_expires>?))
        ORDER BY pair_expires DESC LIMIT 32`,owner,now).all();
      return json({connections:rows.results,coverage_proven:false,journal_projection:false});
    }
    if(!await limit('observer-owner:'+owner,80))return fail('Try again later.',429);
    if(action==='issue'){
      if(await paused())return fail('Capture paused.',403);
      const code=hex(16),id=crypto.randomUUID(),expires=now+300000;
      await q("INSERT INTO mt5_observer_direct(id,owner,code_hash,pair_expires,state) VALUES(?,?,?,?,'issued')",id,owner,await hash(code),expires).run();
      return json({id,code,expires});
    }
    if(!bounded(f.id,64))return fail('Select an observer connection.');
    if(action==='revoke'){
      const result=await q("UPDATE mt5_observer_direct SET state='revoked',token_hash=NULL,code_hash=NULL WHERE owner=? AND id=? AND state<>'revoked'",owner,f.id).run();
      return result.meta.changes?json({ok:true}):fail('Connection unavailable.',404);
    }
    if(await paused())return fail('Capture paused.',403);
    const c=await q("SELECT * FROM mt5_observer_direct WHERE id=? AND owner=? AND state='claimed' AND pair_expires>?",f.id,owner,now).first<Connection>();
    if(!c||f.confirm!==true||!matches(f,c))return fail('Pairing expired or account selection changed.',409);
    if(await existingClassic(c))return fail('This account is already monitored by Signal Desk. Use a different demo account for M1.',409);
    try {
      const result=await q(`UPDATE mt5_observer_direct SET state='active',approved_at=? WHERE id=? AND owner=? AND state='claimed' AND pair_expires>?
        AND NOT EXISTS (SELECT 1 FROM mt5_links l WHERE l.owner=? AND l.login=? AND l.server=? COLLATE NOCASE AND l.status='connected')`,
        now,c.id,owner,now,owner,c.login,c.server).run();
      return result.meta.changes?json({ok:true}):fail('Pairing is no longer available.',409);
    }catch{return fail('This demo account already has an active Observer Direct connection.',409);}
  }
  if(!['claim','poll','sync','recover-plan','recover-start','recover-page'].includes(action))return fail('Not found.',404);
  if(action==='claim'){
    if(await paused())return fail('Capture paused.',403);
    if(!await limit('observer-claim:'+(request.headers.get('CF-Connecting-IP')||'local'),40))return fail('Try again later.',429);
    if(!bounded(f.code,32)||!/^[a-f0-9]{32}$/.test(f.code)||!identity(f)||!bounded(f.version,32))return fail('Invalid demo pairing.');
    const token=hex(32);
    const c=await q(`UPDATE mt5_observer_direct SET code_hash=NULL, token_hash=?,token_expires=?,state='claimed',
      login=?,server=?,terminal=?,version=? WHERE code_hash=? AND pair_expires>? AND state='issued'
      AND EXISTS(SELECT 1 FROM users WHERE id=mt5_observer_direct.owner AND account_status='active')
      RETURNING id`,await hash(token),now+86400000,f.login,f.server,f.terminal,f.version,await hash(f.code),now).first<{id:string}>();
    return c?json({token,state:'claimed'}):fail('Pairing code expired or used.',409);
  }
  const token=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if(!token)return fail('Observer authentication required.',401);
  const c=await q(`SELECT c.* FROM mt5_observer_direct c JOIN users u ON u.id=c.owner
    WHERE token_hash=? AND token_expires>? AND c.state IN ('claimed','active') AND u.account_status='active'`,await hash(token),now).first<Connection>();
  if(!c||c.state==='claimed'&&c.pair_expires<=now)return fail('Observer expired or revoked.',403);
  if(!matches(f,c))return fail('Observer account identity changed.',409);
  if(!await limit('observer-device:'+c.id,100))return fail('Try again later.',429);
  if(await paused())return fail('Capture paused.',403);
  if(action==='poll')return json({state:c.state});
  if(c.state!=='active')return fail('Confirm the demo account on the dashboard.',409);
  if(await existingClassic(c))return fail('Concurrent Signal Desk capture is not supported in M1.',409);
  if(action.startsWith('recover-'))return recoveryDevice(db,c,action,f,deal,now);
  if(!Array.isArray(f.deals)||f.deals.length>20||!bounded(f.version,32))return fail('Invalid evidence batch.');
  const records=new Map<string,string>();
  for(const item of f.deals){const d=deal(item);if(!d)return fail('Invalid broker deal.');const ticket=String(d.ticket),payload=JSON.stringify(d);if(records.has(ticket)&&records.get(ticket)!==payload)return fail('Conflicting ticket in batch.',409);records.set(ticket,payload);}
  // Verify every write transaction still owns the active, unexpired connection.
  // No broader Signal Desk bearer token or copier role is ever minted.
  const guard=`EXISTS(SELECT 1 FROM mt5_observer_direct c JOIN users u ON u.id=c.owner WHERE c.id=? AND c.owner=? AND c.state='active'
      AND c.token_expires>? AND u.account_status='active'
      AND NOT EXISTS(SELECT 1 FROM mt5_links l WHERE l.owner=c.owner AND l.login=c.login AND l.server=c.server COLLATE NOCASE AND l.status='connected')
      AND NOT EXISTS(SELECT 1 FROM site_settings WHERE key='mt5_capture_paused' AND value='true'))`;
  const args=[c.id,c.owner,now];
  try{
    const writes=[...records].map(([ticket,payload])=>q(`INSERT INTO mt5_observer_direct_deals(connection,ticket,payload,received_at)
      SELECT ?,?,?,? WHERE ${guard} ON CONFLICT(connection,ticket) DO UPDATE SET payload=excluded.payload WHERE mt5_observer_direct_deals.payload<>excluded.payload`,c.id,ticket,payload,now,...args));
    const result=await db.batch([...writes,q(`UPDATE mt5_observer_direct SET last_sync=?,version=? WHERE id=? AND ${guard}`,now,f.version,c.id,...args)]);
    if(!result.at(-1)?.meta.changes)return fail('Connection changed during sync.',409);
    return json({ok:true,acknowledged:records.size,coverage_proven:false,journal_projection:false});
  }catch{return fail('Evidence conflict or write unavailable. Original evidence preserved.',409);}
}
