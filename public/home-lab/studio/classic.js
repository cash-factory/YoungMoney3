import { $,logo,labButton,links,action,icon,controls,appear } from './core.js';
const weeks=[
  [ ['Mon','EURUSD',1.2,'Waited for the retest before entering.'],['Tue','GBPUSD',-.6,'Closed early when the level failed.'],['Wed','XAUUSD',2,'Kept the original stop through the pullback.'],['Thu','EURUSD',-.8,'Retest was valid. The second push failed.'],['Fri','GBPUSD',1.6,'Waited for the candle to close.'] ],
  [ ['Mon','XAUUSD',-1,'Took the setup before confirmation.'],['Tue','EURUSD',.8,'Reduced exposure ahead of my planned exit.'],['Wed','GBPUSD',-1,'Valid entry. The stop held my risk to plan.'],['Thu','XAUUSD',1.7,'Journaled the idea before opening the position.'],['Fri','EURUSD',.6,'Followed the exit rule at the end of the session.'] ]
];
const signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(1)+'R';
const dates=['9–13 Nov','2–6 Nov'];
function cumulative(week){
 const values=[0];
 week.forEach(row=>values.push(values.at(-1)+row[2]));
 return values;
}
function overview(week){
 const index=weeks.indexOf(week),other=1-index;
 const values=cumulative(week),comparison=cumulative(weeks[other]);
 const high=Math.max(...values,...comparison)+.4,low=Math.min(...values,...comparison)-.4;
 const project=(v,i)=>[18+i*122,Math.round(20+(high-v)/(high-low)*151)];
 const points=values.map(project);
 const path=data=>'M'+data.map(p=>p.join(' ')).join(' L');
 const line=path(points);
 const wins=week.filter(r=>r[2]>0).length;
 return `<div class="metrics">${[['Net result',signed(values.at(-1))],['Win rate',wins/5*100+'%'],['Closed trades',week.length]].map(([k,v])=>`<div><span>${k}</span><strong>${v}</strong></div>`).join('')}</div>
 <div class="row chart-name"><b>Cumulative result</b><label><input type="checkbox" id="compare"> Compare weeks</label></div>
 <svg class="curve" role="img" aria-label="Cumulative trade results from Monday to Friday, ${values.slice(1).map(signed).join(', ')}" viewBox="0 0 650 205">
 <defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ab99ff" stop-opacity=".3"/><stop offset="1" stop-color="#ab99ff" stop-opacity="0"/></linearGradient></defs>
 ${[25,73,121,169].map(y=>`<path d="M0 ${y}h650" stroke="#ffffff19" stroke-dasharray="4 6"/>`).join('')}
 <path d="${line} V176 H18Z" fill="url(#shade)"/><path d="${line}" fill="none" stroke="#b4a1ff" stroke-width="3.5" stroke-linejoin="round" class="trace" pathLength="1"/>
 <path class="comparison" d="${path(comparison.map(project))}" fill="none" stroke="#9deacb" stroke-width="3" stroke-dasharray="7 7"/>
 ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5" stroke="#d6cfff" stroke-width="2" fill="#3c2b64"/><text fill="#c7c4dc" text-anchor="middle" x="${x}" y="196" font-size="13">${i?week[i-1][0]:'Start'}</text>`).join('')}</svg>
 <div class="comparison legend"><span>${dates[index]} · ${signed(values.at(-1))}</span><span>${dates[other]} · ${signed(comparison.at(-1))}</span>
 <span class="comparison-values">${dates[other]} from Monday to Friday, ${comparison.slice(1).map(signed).join(', ')}</span></div>`;
}
function journal(week){
 return `<div class="c-journal">${week.map(([day,sym,r,note])=>`<details name="trade"><summary><span>${day}</span><strong>${sym}</strong><b>${signed(r)}</b>${icon('plus',16)}</summary><p>${note}</p></details>`).join('')}</div>`;
}
function calendar(week){
 return `<div class="days" role="group" aria-label="Review a day">${week.map(([day,,r])=>`<button>${day}<strong>${signed(r)}</strong></button>`).join('')}</div><div class="c-entry" aria-live="polite"></div>`;
}
export function mount(root){
 root.innerHTML=`<div class="mountains"><div class="wrap">
 <header class="bar">${logo()}${links([['workspace','Workspace'],['features','Features'],['questions','FAQs']])}<div class="cluster">${labButton}${action('Sign in')}</div></header>
 <div class="summit hero-in"><span class="micro">YM-FX Classic &nbsp; · &nbsp; Trading journal</span><h1>Your trading week,<br><em>in one place.</em></h1>
 <p class="prose">Bring your trades, charts and reflections together in a workspace that makes the week easy to review.</p>
 <div class="cluster">${action('Start journaling')}${action('Explore the demo','#workspace','down','glass')}</div></div>
 </div></div>
 <section id="workspace" aria-label="Interactive example dashboard">
 <div class="c-title row"><div><i></i><i></i><i></i></div><span>${icon('grid',14)} YM-FX &nbsp; / &nbsp; Demo workspace</span><small>Sample data</small></div>
 <div class="c-shell"><aside><strong>${icon('book')} My desk</strong><div class="c-nav" role="group" aria-label="Workspace view">
 ${[['chart','Overview'],['book','Journal'],['calendar','Calendar']].map(([ic,label])=>`<button>${icon(ic,17)} ${label}</button>`).join('')}</div></aside>
 <div class="c-body"><div class="row"><h2 id="panel-label">Overview</h2><select aria-label="Sample trading week">${dates.map(date=>`<option>${date}</option>`).join('')}</select></div>
 <div id="dashboard"></div></div></div></section>
 <div class="sample-note">Fictional results · 1R is the initial risk on each trade.</div>
 <section id="features" class="wrap" data-rise><h2>A routine you can return to.</h2>
 <div class="c-features">${[['target','Plan your session','Choose a setup and check its rules before you place a trade.'],['link','Capture the details','Record a position manually or bring in MT5 fills with Signal Desk for Windows.'],['book','Close the week','Look back at your notes and pick one decision to revisit next week.']].map(([ic,h,p])=>`<article>${icon(ic,24)}<h3>${h}</h3><p>${p}</p></article>`).join('')}</div></section>
 <section id="questions" class="wrap" data-rise><div><h2>Good to know.</h2>${action('Open YM-FX')}</div><div>
 ${[['Do I need MetaTrader 5?','No. You can log trades by hand. If you use MT5, Signal Desk can capture execution details from a paired Windows terminal.'],['What can I attach to a trade?','Keep a screenshot, a written note or a voice note alongside the trade for your next review.'],['Does the preview use my account?','No. The examples are fictional and separate from your workspace. Sign in to review your own records.']].map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>
 <div class="c-bottom"><span>Using MT5?</span>${action('Get Signal Desk','/connector-download.html')}</div>`;
 const selector=$('#workspace select');
 let view,compare=false;
 function paint(){
   const week=weeks[selector.selectedIndex];
   $('#panel-label').textContent=['Overview','Journal','Calendar'][view];
   $('#dashboard').innerHTML=[overview,journal,calendar][view](week);
   if(view===0){
     const toggle=$('#compare');
     toggle.checked=compare;
     toggle.onchange=()=>{compare=toggle.checked};
   }
   if(view===2)controls($('.days'),i=>{
    const [day,symbol,r,note]=week[i];
    $('.c-entry').innerHTML=`<small>${day} &nbsp; / &nbsp; 1 closed trade</small><h3>${symbol} &nbsp; ${signed(r)}</h3><p>${note}</p>`;
   });
   appear($('#dashboard'));
 }
 controls($('.c-nav'),i=>{view=i;paint()});
 selector.onchange=paint;
}
