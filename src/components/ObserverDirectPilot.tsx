import { useCallback,useEffect,useState } from 'react';
import { Link2,ShieldCheck,RefreshCw,Copy } from 'lucide-react';

type Connection={id:string;state:'issued'|'claimed'|'active';login:string|null;server:string|null;terminal:string|null;version:string|null;pair_expires:number;token_expires:number|null;last_sync:number|null;received_deals:number;recovery_cursor?:number|null;recovery_last_completed?:number|null};
type Pairing={id:string;code:string;expires:number};
async function call(action:string,params:unknown={}) {
  const r=await fetch('/api/mt5/observer/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)});
  if(r.status===404&&action==='status')return null;
  const body=await r.json();
  if(!r.ok)throw new Error(body.error||'Observer Direct request failed.');
  return body;
}
export function ObserverDirectPilot(){
  const [available,setAvailable]=useState(false);
  const [rows,setRows]=useState<Connection[]>([]);
  const [pair,setPair]=useState<Pairing|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const refresh=useCallback(async()=>{
    const result=await call('status');
    if(!result){setAvailable(false);return;}
    setAvailable(true);
    setRows(result.connections);
    setPair(p=>p&&p.expires>Date.now()&&result.connections.some((c:Connection)=>c.id===p.id&&c.state==='issued')?p:null);
  },[]);
  useEffect(()=>{
    void refresh().catch(()=>{});
  },[refresh]);
  useEffect(()=>{
    if(!available)return;
    let disposed=false;
    const run=()=>{if(!disposed)void refresh().catch(()=>{if(!disposed)setMessage('Connection status unavailable. Refresh to retry.');});};
    run();const timer=window.setInterval(run,5000);
    return()=>{disposed=true;window.clearInterval(timer);};
  },[refresh,available]);
  if(!available)return null;
  async function run(operation:()=>Promise<void>,receipt:string){
    setBusy(true);setMessage('');
    try{await operation();await refresh();setMessage(receipt);}
    catch(e){setMessage(e instanceof Error?e.message:'Observer request failed.');}
    finally{setBusy(false);}
  }
  return <section className="card ym-connection-section" aria-labelledby="observer-direct-title">
    <header className="ym-connection-heading">
      <div><p className="ym-connection-eyebrow">OBSERVER DIRECT / DEMO PILOT</p>
        <h2 id="observer-direct-title">Connect directly from MetaTrader 5</h2>
        <p className="ym-discovery-intro">Pair a read-only EA without Signal Desk. M1 receives sampled broker deals; M2 supports acknowledged recovery windows and a separate journal evidence review. Canonical journal posting remains disabled.</p>
      </div>
      <button type="button" className="btn-primary" disabled={busy||!!pair} onClick={()=>void run(async()=>setPair(await call('issue')),'Pairing code created. Use it within five minutes.')}><Link2 size={16}/> Pair demo observer</button>
    </header>
    {pair&&<div className="ym-mt5-account-guide" aria-label="Observer pairing instructions">
      <div className="ym-mt5-account-guide-head"><div><span>VALID FOR FIVE MINUTES · SINGLE USE</span><h3>Confirm your demo terminal</h3></div><ShieldCheck size={22}/></div>
      <p>In MT5, under Tools → Options → Expert Advisors, allow {window.location.origin}. Attach the matching Observer Direct pilot build to a demo chart and enter this code. No broker password is needed.</p>
      <div className="ym-discovery-account"><code style={{overflowWrap:'anywhere'}}>{pair.code}</code><button className="btn-secondary" onClick={()=>void navigator.clipboard.writeText(pair.code).then(()=>setMessage('Pairing code copied.')).catch(()=>setMessage('Select and copy the code manually.'))}><Copy size={16}/> Copy code</button></div>
    </div>}
    <div className="ym-discovery-accounts">{rows.length===0?<p className="ym-discovery-empty">No Observer Direct connections yet.</p>:rows.map(c=><div className="ym-discovery-account" key={c.id}>
      <div className="ym-discovery-identity">
        <strong>{c.login?'Demo #'+c.login:'Waiting for MT5 pairing'}</strong>
        <small>{c.server||'Awaiting identity'} {c.version?' · v'+c.version:''}</small>
        <small>{c.state==='active'?c.token_expires&&c.token_expires<Date.now()?'Pairing expired':c.last_sync?'Evidence received '+new Date(c.last_sync).toLocaleString():'Awaiting first evidence':'Confirmation required'}</small>
        {c.state==='active'&&<small>{c.recovery_last_completed?'Recovery window acknowledged · inspect recovered executions in Journal':c.version==='1.020'?'Waiting for completed recovery window':c.received_deals+' distinct M1 sample deals received'} · Full coverage unverified</small>}
      </div>
      <div className="ym-discovery-account-actions">
        <span className="ym-connection-badge" data-tone="neutral">{c.state==='issued'?'Code issued':c.state==='claimed'?'Review login':'Bound · demo only'}</span>
        {c.state==='claimed'&&<button className="btn-primary" disabled={busy} onClick={()=>void run(async()=>{await call('approve',{id:c.id,login:c.login,server:c.server,terminal:c.terminal,mode:0,confirm:true});},'Demo identity confirmed. Waiting for evidence.')}>Confirm account</button>}
        <button className="btn-secondary" disabled={busy} onClick={()=>{if(window.confirm('Revoke this Observer Direct connection? Received evidence will be preserved.'))void run(async()=>{await call('revoke',{id:c.id});},'Observer connection revoked.');}}>Revoke</button>
      </div>
    </div>)}</div>
    <div className="ym-connection-actions"><button className="btn-secondary" disabled={busy} onClick={()=>void run(async()=>{},'Status refreshed.')}><RefreshCw size={15}/> Refresh</button><span role="status">{message}</span></div>
  </section>;
}
