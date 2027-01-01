/** Read-only private design preview of the actual built UI.
 * No broker, real authentication, remote API, or real account data is used.
 * The production build is not changed: only a separate output directory is modified.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { demoRecords,demoProfile,demoAccounts,demoAccountBalances } from './staging-demo-fixtures.mjs';
const dest=path.resolve(process.argv[2]||'artifacts/precision-preview/dist');
if(dest===path.resolve('dist')||!dest.endsWith(path.sep+'dist'))throw Error('Use a separate preview dist directory');
await fs.mkdir(dest,{recursive:true});
await fs.cp('dist',dest,{recursive:true});
const tables={};
for(const item of demoRecords)(tables[item.table]??=[]).push(item.payload);
const profile={...demoProfile,role:'admin',display_name:'Alex Morgan · Fictional owner'};
const positions=(tables.trades||[]).filter(t=>t.status==='closed').slice(-17).map((trade,i)=>{
 const position=String(790001+i),lifecycle_id=position+':0';
 return {link:'demo-broker-link-preview',account_id:demoAccounts.primary,lifecycle_id,version:1,calculation_version:1,recorded_at:trade.exit_time,
 summary:{lifecycle_id,position_id:position,calculation_version:1,symbol:trade.pair,direction:trade.direction,status:'closed',first_entry_at:trade.entry_time,final_exit_at:trade.exit_time,initial_entry_price:String(trade.entry_price),initial_sl:String(trade.stop_loss),initial_tp:String(trade.take_profit),initial_sl_provenance:'executed_open_order',initial_stop_provenance:'executed_open_order',initial_sl_observed_at:trade.entry_time,current_sl:String(trade.stop_loss),current_tp:String(trade.take_profit),remaining_volume:'0',net_realized_profit:String(trade.pnl),realized_r:String(trade.realized_r),final_realized_r:String(trade.realized_r),initial_risk_account:String(trade.initial_risk),movement:String(trade.pips),movement_unit:'pips',settlement_currency:'USD',broker:'Illustrative sample',entries:[{deal_ticket:String(800001+i),time:trade.entry_time,volume:trade.lot_size,price:trade.entry_price,stop_loss:trade.stop_loss,take_profit:trade.take_profit}],exits:[{deal_ticket:String(810001+i),time:trade.exit_time,volume:trade.lot_size,price:trade.exit_price,profit:trade.pnl}],capture_completeness:{original_risk:'sample_only',risk_reason:'synthetic_data',session_status:'example'},sessions:{status:'example',sessions:[trade.session],overlaps:[]},capital_at_entry:{value:String(trade.risk_capital_at_entry),source:'synthetic_balance',observed_at:trade.entry_time}}};
});
const summaries=new Map();
for(const trade of (tables.trades||[]).filter(t=>t.status==='closed')){
 const x={account_id:trade.account_id,currency:trade.settlement_currency||'USD',origin:trade.trade_source||'manual',profit:0,trades:0};
 const k=[x.account_id,x.currency,x.origin].join(':');const prior=summaries.get(k)||x;prior.profit+=Number(trade.pnl||0);prior.trades++;summaries.set(k,prior);
}
const fixtures={profile,tables,positions,summaries:[...summaries.values()].map(x=>({...x,profit:String(x.profit)})),demoAccounts,demoAccountBalances};
await fs.writeFile(path.join(dest,'precision-fixtures.js'),`/* Read-only fictional design preview, never an API integration. */
(() => {
const F=${JSON.stringify(fixtures)};
const realFetch=window.fetch.bind(window);
const json=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}}));
const blocked=()=>json({error:'This is a fictional, read-only design preview. No changes, pairing or executions are sent.'},403);
const eq=(x,y)=>String(x??'')===String(y??'');
window.fetch=async (input,init={})=>{
  const u=new URL(typeof input==='string'||input instanceof URL?input:input.url,location.href);
  if(u.origin!==location.origin) return blocked();
  if(!u.pathname.startsWith('/api/'))return realFetch(input,init);
  let q={};try{q=JSON.parse(init.body||'{}')}catch{}
  const p=u.pathname;
  if(p==='/api/me')return json({user:F.profile});
  if(p==='/api/demo/available')return json({enabled:false});
  if(p==='/api/health')return json({status:'preview-only',database:'fictional'});
  if(p==='/api/data'){
    if(q.action!=='select')return blocked();
    let rows=[...(F.tables[q.table]||[])];
    for(const [k,v] of Object.entries(q.filters||{}))rows=rows.filter(x=>eq(x[k],v));
    for(const [k,vs] of Object.entries(q.membershipFilters||{}))rows=rows.filter(x=>vs.some(v=>eq(x[k],v)));
    if(q.order?.column){const k=q.order.column,asc=q.order.ascending!==false;rows.sort((a,b)=>(String(a[k]??'').localeCompare(String(b[k]??'')))*(asc?1:-1));}
    if(q.limit!=null)rows=rows.slice(0,q.limit);
    return json({data:q.head?[]:rows,count:rows.length});
  }
  if(p==='/api/account-summaries')return json({rows:F.summaries});
  if(p==='/api/mt5/positions')return json({rows:F.positions.filter(r=>!q.account_id||r.account_id===q.account_id),more:false});
  if(p==='/api/mt5/status')return json({accounts:[],devices:[],links:[],discoveries:[],scans:[],demoOnly:true,capturePaused:true});
  if(p==='/api/mt5/observer/status')return json({connections:[],coverage_proven:false,journal_projection:false});
  if(p==='/api/mt5/position-evidence')return json({rows:[],events:[],deals:[],orders:[]});
  if(p==='/api/media/page')return json({files:[],folders:[],next:null});
  if(p==='/api/copy/status')return json({executionEnabled:false,mode:'simulation-only',accounts:[],profiles:[],events:[],limits:{maximumProfiles:10,maxMultiplier:10,maxFollowerLots:10}});
  if(p==='/api/copy/fleet/status')return json({executionEnabled:false,fleets:[],accounts:[],members:[],events:[],limits:{}});
  if(p==='/api/decision/context')return json({rows:[],evidence:[],warnings:['Fictional preview']});
  if(p==='/api/admin'){
    if(q.action==='list')return json({members:[{id:F.profile.id,email:'fictional@example.invalid',username:'sample_trader',display_name:'Fictional owner',role:'admin',account_status:'active',created_at:F.profile.created_at,trade_count:F.tables.trades?.length||0,plan_count:F.tables.trading_plans?.length||0}]});
    if(q.action==='audit')return json({entries:[]});
    if(q.action==='overview')return json({users:{total:1,members:1,suspended:0},devices:{total:0,active:0},links:{total:0,connected:0,needs_attention:0},signupPaused:true,mt5CapturePaused:true,database:'Fictional display only',backupAutomation:'Not running in preview'});
    return blocked();
  }
  if(p==='/api/owner/classic/info')return json({owner:true,available:false});
  if(p==='/api/auth/signout')return json({ok:true});
  return blocked();
};
if(!location.hash)history.replaceState(null,'',location.pathname+location.search+'#dashboard');
})();`);
const index=await fs.readFile(path.join(dest,'index.html'),'utf8');
await fs.writeFile(path.join(dest,'index.html'),index.replace('</head>','<script src="/precision-fixtures.js"></script>\n</head>').replace('<title>Young-Money-Fx — Trading Journal</title>','<title>YM-FX · Precision Workspace — Private Preview</title>'));
console.log('Preview built with',demoRecords.length,'fictional workspace records,',positions.length,'sample position lifecycles. All writes blocked.');
