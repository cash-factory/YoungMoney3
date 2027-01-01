// Demo-only recovery: server-owned cursors, immutable tickets, transactional page
// acknowledgements. Coverage denotes a client-reported scan, not independent proof.
import BaseDecimal from 'decimal.js-light';
const Decimal=BaseDecimal.clone({precision:50});
type Fields=Record<string,unknown>;
type Binding={id:string;owner:string;login:string;server:string};
type Account={id:string;cursor:number;covered_from:number;last_completed:number|null;currency:string};
type Scan={id:string;connection:string;start_at:number;end_at:number;expected:number;next_index:number;state:string};
const DAY=86400, MAX_TOTAL=100000;
const validInt=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
const json=(o:unknown,status=200)=>Response.json(o,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error:string,status=400)=>json({error},status);
const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const dbq=(db:D1Database,sql:string,...args:unknown[])=>db.prepare(sql).bind(...args);
// A recovered ticket is only projected after a completed scan has included it.
const COMPLETE=`EXISTS (SELECT 1 FROM mt5_observer_recovery_membership m JOIN mt5_observer_recovery_scans s ON s.id=m.scan WHERE s.account=d.account AND m.ticket=d.ticket AND s.state='complete')`;
const GUARD=`EXISTS(SELECT 1 FROM mt5_observer_direct c JOIN users u ON u.id=c.owner WHERE c.id=? AND c.owner=? AND c.state='active' AND c.token_expires>? AND u.account_status='active'
  AND NOT EXISTS(SELECT 1 FROM mt5_links l WHERE l.owner=c.owner AND l.login=c.login AND l.server=c.server COLLATE NOCASE AND l.status='connected')
  AND NOT EXISTS(SELECT 1 FROM site_settings WHERE key='mt5_capture_paused' AND value='true'))`;
export async function recoveryDevice(db:D1Database,c:Binding,action:string,f:Fields,validate:(v:unknown)=>Fields|null,now:number){
  const q=(sql:string,...args:unknown[])=>dbq(db,sql,...args), guard=[c.id,c.owner,now];
  const id=await digest(JSON.stringify([c.owner,c.login,c.server.toLowerCase()]));
  let a=await q('SELECT id,cursor,covered_from,last_completed,currency FROM mt5_observer_recovery WHERE id=?',id).first<Account>();
  // Plan always uses broker seconds, never silently assumes a UTC conversion.
  if(action==='recover-plan'){
    if(typeof f.currency!=='string'||! /^[A-Z0-9]{2,12}$/.test(f.currency))return fail('Invalid account currency.');
    if(a&&a.currency!==f.currency)return fail('Account currency changed; review identity.',409);
    if(!validInt(f.broker_now)||f.broker_now<30*DAY||f.broker_now>Math.floor(now/1000)+DAY)return fail('Invalid broker clock.');
    const target=f.broker_now;
    if(!a){
      const floor=target-30*DAY;
      await q(`INSERT OR IGNORE INTO mt5_observer_recovery(id,owner,login,server,currency,covered_from,cursor) SELECT ?,?,?,?,?,?,? WHERE ${GUARD}`,id,c.owner,c.login,c.server,f.currency,floor,floor,...guard).run();
      a=await q('SELECT id,cursor,covered_from,last_completed,currency FROM mt5_observer_recovery WHERE id=?',id).first<Account>();
    }
    if(!a)return fail('Binding changed.',409);
    if(target<a.cursor)return json({wait:true,clock_regressed:true,cursor:a.cursor,coverage_proven:false});
    // Revisit a bounded recent overlap at idle to detect late deals. No idle scan
    // more than once per two minutes; historical scans progress by one day.
    if(target-a.cursor<3600 && a.last_completed!==null && now-a.last_completed<120000)
      return json({wait:true,cursor:a.cursor,coverage_proven:false});
    const start=Math.max(a.covered_from,a.cursor-3600);
    return json({start,end:Math.min(start+DAY,target),cursor:a.cursor,coverage_proven:false});
  }
  if(!a)return fail('Request a recovery plan first.',409);
  if(action==='recover-start'){
    if(!validInt(f.start)||!validInt(f.end)||!validInt(f.total)||f.total>MAX_TOTAL||
       f.start!==Math.max(a.covered_from,a.cursor-3600)||
       f.end<a.cursor||f.end<=f.start||f.end-f.start>DAY||f.end>Math.floor(now/1000)+DAY||
       typeof f.scan!=='string'||!/^\w{1,64}$/.test(f.scan))return fail('Invalid recovery window.');
    const findScan=()=>q('SELECT * FROM mt5_observer_recovery_scans WHERE id=? AND account=?',f.scan,id).first<Scan>();
    const matchScan=(old:Scan)=>old.connection===c.id&&old.start_at===f.start&&old.end_at===f.end&&old.expected===f.total&&old.state!=='abandoned'?json({ok:true,next:old.next_index,complete:old.state==='complete'}):fail('Scan identity already used.',409);
    const old=await findScan();if(old)return matchScan(old);
    try{
      // A new scan explicitly abandons an unfinished window. No cursor moves.
      await db.batch([q(`UPDATE mt5_observer_recovery_scans SET state='abandoned' WHERE account=? AND state='scanning' AND EXISTS(SELECT 1 FROM mt5_observer_recovery WHERE id=? AND cursor=?) AND ${GUARD}`,id,id,a.cursor,...guard),
        q(`INSERT INTO mt5_observer_recovery_scans(id,account,connection,start_at,end_at,expected,state,created_at) SELECT ?,?,?,?,?,?,'scanning',? WHERE EXISTS(SELECT 1 FROM mt5_observer_recovery WHERE id=? AND cursor=?) AND ${GUARD}`,f.scan,id,c.id,f.start,f.end,f.total,now,id,a.cursor,...guard)]);
      const inserted=await findScan();
      return inserted?matchScan(inserted):fail('Recovery plan changed; retry.',503);
    }catch{const committed=await findScan();return committed?matchScan(committed):fail('Scan storage unavailable; retry.',503);}
  }
  if(action!=='recover-page'||typeof f.scan!=='string'||!validInt(f.offset)||!Array.isArray(f.deals)||f.deals.length>20)return fail('Invalid recovery page.');
  const s=await q('SELECT * FROM mt5_observer_recovery_scans WHERE account=? AND connection=? AND id=?',id,c.id,f.scan).first<Scan>();
  if(!s||s.state==='abandoned')return fail('Scan unavailable.',409);
  const records=new Map<string,Fields>();
  for(const item of f.deals){
    const d=validate(item);
    if(!d||Number(d.time)<s.start_at||Number(d.time)>=s.end_at||records.has(String(d.ticket)))return fail('Invalid or duplicate recovery ticket.');
    records.set(String(d.ticket),d);
  }
  const size=records.size, next=f.offset+size;
  if(next>s.expected||(size===0&&s.expected!==0)||f.offset>s.expected)return fail('Page count mismatch.');
  const pageHash=await digest(JSON.stringify([...records.values()])),nonce=crypto.randomUUID();
  const committedPage=async()=>{
    const prior=await q(`SELECT p.digest,p.size,s.next_index,s.state FROM mt5_observer_recovery_pages p JOIN mt5_observer_recovery_scans s ON s.id=p.scan
      WHERE p.scan=? AND p.offset=? AND s.connection=? AND s.account=? AND ${GUARD}`,s.id,f.offset,c.id,id,...guard).first<{digest:string;size:number;next_index:number;state:string}>();
    return prior?(prior.digest===pageHash&&prior.size===size&&prior.state!=='abandoned'?json({ok:true,next:prior.next_index,complete:prior.state==='complete'}):fail('Replay differs from accepted page or scan abandoned.',409)):null;
  };
  const prior=await committedPage();if(prior)return prior;
  if(s.state!=='scanning'||f.offset!==s.next_index)return fail('Unexpected page offset.',409);
  const complete=next===s.expected;
  try{
    // The unique page insert and membership keys prevent two writers advancing
    // the same offset or repeating tickets across pages. All writes rollback
    // if a retrieved ticket differs from its original broker evidence.
    const statements=[q(`INSERT INTO mt5_observer_recovery_pages(scan,offset,digest,size,receipt_nonce)
      SELECT ?,?,?,?,? WHERE ${GUARD} AND EXISTS(SELECT 1 FROM mt5_observer_recovery_scans WHERE id=? AND state='scanning' AND next_index=?)`,s.id,f.offset,pageHash,size,nonce,...guard,s.id,f.offset)];
    const pageExists='EXISTS(SELECT 1 FROM mt5_observer_recovery_pages WHERE scan=? AND offset=? AND receipt_nonce=?)';
    for(const [ticket,d] of records){
      statements.push(q(`INSERT INTO mt5_observer_recovery_deals(account,ticket,position_id,broker_msc,payload) SELECT ?,?,?,?,? WHERE ${pageExists} AND ${GUARD}
        ON CONFLICT(account,ticket) DO UPDATE SET payload=excluded.payload WHERE payload<>excluded.payload`,id,ticket,d.position_id,d.time_msc,JSON.stringify(d),s.id,f.offset,nonce,...guard));
      statements.push(q(`INSERT INTO mt5_observer_recovery_membership(scan,ticket) SELECT ?,? WHERE ${pageExists} AND ${GUARD}`,s.id,ticket,s.id,f.offset,nonce,...guard));
    }
    statements.push(q(`UPDATE mt5_observer_recovery_scans SET next_index=?,state=?,completed_at=? WHERE id=? AND next_index=? AND state='scanning' AND ${pageExists} AND ${GUARD}`,next,complete?'complete':'scanning',complete?now:null,s.id,f.offset,s.id,f.offset,nonce,...guard));
    if(complete) statements.push(q(`UPDATE mt5_observer_recovery SET cursor=MAX(cursor,?),last_completed=? WHERE id=? AND EXISTS(SELECT 1 FROM mt5_observer_recovery_scans WHERE id=? AND state='complete') AND ${pageExists} AND ${GUARD}`,s.end_at,now,id,s.id,s.id,f.offset,nonce,...guard));
    statements.push(q(`UPDATE mt5_observer_direct SET last_sync=? WHERE id=? AND ${pageExists} AND ${GUARD}`,now,c.id,s.id,f.offset,nonce,...guard));
    const result=await db.batch(statements);
    if(!result[0]?.meta.changes)return await committedPage()??fail('Scan or binding changed during receipt.',409);
    return json({ok:true,next,complete,coverage_proven:false});
  }catch(e){
    const accepted=await committedPage();if(accepted)return accepted;
    if(/Conflicting recovered evidence|Recovered ticket differs|Recovery omitted|Recovery receipt count|UNIQUE constraint failed.*observer_recovery_membership/i.test(String(e)))return fail('Duplicate, omitted or conflicting evidence; scan held.',409);
    return fail('Recovery storage temporarily unavailable; retry same page.',503);
  }
}
type Projected={position_id:string;symbol:string;status:string;reason?:string;direction?:string;entry_volume?:string;closed_volume?:string;net_profit?:string;gross_profit?:string;costs?:string;entry_price?:string;exit_price?:string;first_broker_msc?:number;last_broker_msc?:number;tickets:string[]};
export function projectPosition(position:string,deals:Fields[]):Projected {
  const sorted=[...deals].sort((a,b)=>Number(a.time_msc)-Number(b.time_msc)||(BigInt(String(a.ticket))<BigInt(String(b.ticket))?-1:1));
  const base={position_id:position,symbol:String(sorted[0]?.symbol||''),tickets:sorted.map(d=>String(d.ticket))};
  const hold=(reason:string):Projected=>({...base,status:'needs_review',reason});
  if(!sorted.length||sorted.some(d=>d.position_id!==position||d.symbol!==base.symbol||![0,1].includes(Number(d.type))))return hold('Non-trade or mixed-instrument evidence.');
  if(new Set(base.tickets).size!==base.tickets.length)return hold('Duplicate evidence.');
  if(sorted[0].entry!==0)return hold('Opening fill outside recovered history.');
  let entered=new Decimal(0),closed=new Decimal(0),entryValue=new Decimal(0),exitValue=new Decimal(0),gross=new Decimal(0),costs=new Decimal(0),side=Number(sorted[0].type);
  for(let i=0;i<sorted.length;i++){
    const d=sorted[i], v=new Decimal(String(d.volume)),p=new Decimal(String(d.price));
    if(i>0&&entered.eq(closed))return hold('Position identifier reused after closure.');
    if(i>0&&d.time_msc===sorted[i-1].time_msc&&d.entry!==sorted[i-1].entry)return hold('Same-time entry and exit order is ambiguous.');
    if(d.entry===0&&d.type===side){entered=entered.add(v);entryValue=entryValue.add(v.mul(p));}
    else if(d.entry===1&&d.type!==side){closed=closed.add(v);exitValue=exitValue.add(v.mul(p));if(closed.gt(entered))return hold('Exit exceeds captured entry volume.');}
    else return hold('Reversal, close-by, or inconsistent direction requires full lifecycle review.');
    gross=gross.add(String(d.profit));costs=costs.add(String(d.commission)).add(String(d.swap)).add(String(d.fee));
  }
  return {...base,status:entered.eq(closed)?'candidate_closed':'incomplete_or_open',direction:side===0?'long':'short',entry_volume:entered.toString(),closed_volume:closed.toString(),net_profit:gross.add(costs).toString(),gross_profit:gross.toString(),costs:costs.toString(),entry_price:entryValue.div(entered).toString(),exit_price:closed.gt(0)?exitValue.div(closed).toString():undefined,first_broker_msc:Number(sorted[0].time_msc),last_broker_msc:Number(sorted.at(-1)!.time_msc)};
}
export async function recoveryReview(db:D1Database,owner:string,f:Fields){
  const q=(sql:string,...args:unknown[])=>dbq(db,sql,...args);
  const accounts=await q(`SELECT id,login,server,currency,covered_from,cursor,last_completed FROM mt5_observer_recovery WHERE owner=? ORDER BY last_completed DESC LIMIT 32`,owner).all<Account&{login:string;server:string}>();
  const account=accounts.results.find(a=>a.id===f.account)||(!f.account?accounts.results[0]:undefined);
  if(f.account&&!account)return fail('Account unavailable.',404);
  if(!account)return json({accounts:[],positions:[],coverage_proven:false,journal_projection:false});
  const offset=f.offset??0;if(!validInt(offset)||offset>10000)return fail('Invalid page.');
  const ids=await q(`SELECT position_id,MAX(broker_msc) AS newest FROM mt5_observer_recovery_deals d WHERE account=? AND position_id<>'0' AND ${COMPLETE} GROUP BY position_id ORDER BY newest DESC,position_id LIMIT 21 OFFSET ?`,account.id,offset).all<{position_id:string}>();
  const positions:Projected[]=[];
  for(const p of ids.results.slice(0,20)){
    const rows=await q(`SELECT payload FROM mt5_observer_recovery_deals d WHERE account=? AND position_id=? AND ${COMPLETE} ORDER BY broker_msc,ticket LIMIT 501`,account.id,p.position_id).all<{payload:string}>();
    if(rows.results.length>500){positions.push({position_id:p.position_id,symbol:'',status:'needs_review',reason:'Position exceeds preview limit.',tickets:[]});continue;}
    positions.push(projectPosition(p.position_id,rows.results.map(r=>JSON.parse(r.payload))));
  }
  return json({accounts:accounts.results,account:account.id,positions,more:ids.results.length>20,nextOffset:offset+positions.length,coverage_proven:false,journal_projection:false});
}
