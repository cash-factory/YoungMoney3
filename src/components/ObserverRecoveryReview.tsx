import { useCallback,useEffect,useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { Select } from '@/components/Select';
type Account={id:string;login:string;server:string;currency:string;covered_from:number;cursor:number;last_completed:number|null};
type Position={position_id:string;symbol:string;status:'needs_review'|'candidate_closed'|'incomplete_or_open';reason?:string;direction?:string;entry_volume?:string;closed_volume?:string;net_profit?:string;costs?:string;entry_price?:string;exit_price?:string;tickets:string[]};
type Snapshot={accounts:Account[];account?:string;positions:Position[];more?:boolean;nextOffset?:number};
export function ObserverRecoveryReview(){
  const [snapshot,setSnapshot]=useState<Snapshot|null>(null),[account,setAccount]=useState(''),[offset,setOffset]=useState(0);
  const [error,setError]=useState(''),[loading,setLoading]=useState(false),[expanded,setExpanded]=useState(false);
  const fetchReview=useCallback(async(signal?:AbortSignal)=>{
    setLoading(true);setError('');
    try{
      const r=await fetch('/api/mt5/observer/recovery-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...(account?{account}:{}),offset}),signal});
      if(r.status===404){setSnapshot(null);return;}
      if(!r.ok)throw new Error('Recovery review unavailable');
      const data=await r.json();if(signal?.aborted)return;
      setSnapshot(data);
    }catch(e){if(!signal?.aborted)setError(e instanceof Error?e.message:'Recovery review unavailable');}
    finally{if(!signal?.aborted)setLoading(false);}
  },[account,offset]);
  useEffect(()=>{const controller=new AbortController();void fetchReview(controller.signal);return()=>controller.abort();},[fetchReview]);
  if(!snapshot?.accounts.length&&!error)return null;
  const chosen=snapshot?.accounts.find(a=>a.id===snapshot.account);
  const stamp=(n:number)=>new Date(n*1000).toISOString().replace('T',' ').slice(0,16)+' broker clock';
  return <section className="card ym-tone-panel p-4 sm:p-5 mb-5 space-y-3" aria-label="Observer Direct recovered executions">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs text-muted">OBSERVER DIRECT · DEMO ONLY</p><h2 className="text-base font-bold mt-1 flex items-center gap-2"><ShieldCheck size={16}/> Recovered execution review</h2></div>
      <button type="button" className="btn-secondary" disabled={loading} onClick={()=>void fetchReview()}><RefreshCw size={15}/> Refresh</button>
    </header>
    <p className="text-xs text-muted">Broker-reported scan receipts, not independently verified history. Review candidates are not included in journal profit, risk, balance or analytics.</p>
    {error&&<p role="status" className="text-xs text-secondary">{error}</p>}
    {!!snapshot?.accounts.length&&<><label className="block max-w-sm text-xs font-semibold text-secondary">Recovered demo account
      <Select className="input-field mt-1.5" value={account||snapshot.account} onChange={e=>{setAccount(e.target.value);setOffset(0);setExpanded(false);setLoading(true);}}>
      {snapshot.accounts.map(a=><option key={a.id} value={a.id}>{a.server} · #{a.login} · {a.currency}</option>)}
      </Select></label>
      {chosen&&(!account||account===chosen.id)&&<p className="text-xs text-muted">{chosen.last_completed?'Acknowledged through '+stamp(chosen.cursor):'Awaiting completed scan'} · Coverage starts {stamp(chosen.covered_from)} · UTC conversion not verified</p>}
      <button type="button" className="btn-secondary" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'Hide execution candidates':'Inspect execution candidates'}</button>
      {expanded&&(!account||account===chosen?.id)&&<div className="space-y-2">{loading?<p role="status" className="text-xs text-muted">Loading recovered executions…</p>:snapshot.positions.length===0?<p className="text-xs text-muted">No complete scan contains position evidence yet.</p>:snapshot.positions.map(p=><details className="ym-trade-evidence-card rounded-lg border p-3 text-xs" key={p.position_id}>
        <summary className="cursor-pointer"><strong>{p.symbol||'Unresolved instrument'} · {p.direction||'Unknown side'}</strong> <span className="text-muted">· {p.status==='candidate_closed'?'Closed candidate':p.status==='incomplete_or_open'?'Incomplete or open':'Needs review'}</span></summary>
        <p className="my-2 text-muted">Position {p.position_id} · {p.tickets.length?p.tickets.length+" recovered tickets":"Ticket details withheld"}</p>
        {p.reason?<p>{p.reason}</p>:<dl className="grid grid-cols-2 gap-2"><dt>Entry volume</dt><dd>{p.entry_volume}</dd><dt>Closed volume</dt><dd>{p.closed_volume}</dd><dt>Recovered net amount</dt><dd>{p.net_profit} {chosen?.currency}</dd><dt>Recorded costs</dt><dd>{p.costs} {chosen?.currency}</dd><dt>Initial risk / R</dt><dd>Unavailable</dd></dl>}
        {p.tickets.length>0&&<details className="mt-2"><summary>Broker deal IDs</summary><p className="break-all">{p.tickets.join(', ')}</p></details>}
      </details>)}<div className="flex gap-2"><button className="btn-secondary" disabled={loading||offset===0} onClick={()=>setOffset(v=>Math.max(0,v-20))}>Previous</button><button className="btn-secondary" disabled={loading||!snapshot.more} onClick={()=>setOffset(snapshot.nextOffset||0)}>Next</button></div></div>}
    </>}
  </section>;
}
