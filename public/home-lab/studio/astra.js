import {$,all,logo,labButton,action,icon,reduce,appear,saveText,openDesk} from './core.js';
import {price,direction,candles,result,ENTRY,series,clock} from './records.js';

// Dedicated examples keep the outcomes independent of the previews on the other pages.
const cases=[
 {symbol:'AUDUSD',session:'Sydney',threshold:-2,inspect:36,entry:65320,precision:5,tick:10,side:1,followed:true,
  plan:'Only buy after a one-minute close above 0.65300. Put the stop ten pips below the fill.',
  facts:'At 09:36 the candle closed at 0.65350. The trade opened two minutes later at 0.65320 with a stop at 0.65220.',
  review:'The close came first and the stop matched the plan. A loss can sit beside a well-executed trade.',
  path:[-11,-9,-15,-19,-17,-12,-7,-10,-15,-12,-14,-9,-10,-6,-8,-4,-5,1,3,0,3,6,3,5,1,3,-1,-5,-3,-7,-10]},
 {symbol:'USDJPY',session:'Tokyo',threshold:5,inspect:37,entry:151250,precision:3,tick:10,side:-1,followed:false,
  plan:'Sell only after a one-minute close below 151.200. A wick through the level does not count.',
  facts:'The last completed candle closed at 151.230. The trader sold at 151.250 before a candle had closed below the level.',
  review:'The fill came before confirmation. A profitable exit does not turn an early entry into a repeatable rule.',
  path:[-17,-13,-10,-14,-12,-11,-15,-10,-8,-11,-8,-4,-6,-5,-1,1,-3,0,2,0,-5,1,7,4,9,14,12,15,10,13,18]},
 {symbol:'EURGBP',session:'London',threshold:6,inspect:34,entry:84300,precision:5,tick:10,side:1,followed:true,
  plan:'Buy the first return to 0.84300 after a close above 0.84360. Do not chase a higher price.',
  facts:'Price closed at 0.84380 at 09:34. The next candles held above 0.84300 until the limit order filled there at 09:38.',
  review:'The retest and the fill match the plan. The exit adds context, but the entry evidence was enough to make that judgment.',
  path:[-19,-22,-14,-17,-11,-14,-9,-13,-15,-10,-8,-6,-10,-4,-7,-2,2,8,5,0,5,3,6,11,8,6,2,4,7,8,12]}
];
const labels=['Followed the rule','Broke the rule','Unclear'];
const orbit=`<svg class="orbit" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="29"/><ellipse cx="48" cy="48" rx="46" ry="14" transform="rotate(-38 48 48)"/><path d="M48 9v8m0 62v8M9 48h8m62 0h8"/><circle cx="79" cy="18" r="3" fill="currentColor"/></svg>`;
// Keep the last completed candle as the hard limit until a verdict is recorded.
function inspect(t,done){
 const chart=$('.case-chart .candles'), slider=$('#candle-time');
 const probes=all('.probe',chart), path=series(t);
 let active;
 function show(){
   const minute=Number(slider.value);
   active?.classList.remove('shown');
   active=probes[minute-1];
   active.classList.add('shown');
   const value=clock(minute)+' · '+price(t,path[minute]);
   $('#candle-value').textContent=value;
   slider.setAttribute('aria-valuetext',clock(minute)+' close at '+price(t,path[minute]));
 }
 slider.oninput=show;
 function point(event){
   const bounds=chart.getBoundingClientRect();
   // The chart draws minutes across x=8..536 in a 620-unit viewBox.
   const ratio=((event.clientX-bounds.left)*620/bounds.width-8)/528;
   slider.value=Math.round(ratio*(done?60:ENTRY));
   show();
 }
 chart.onpointermove=event=>{if(event.pointerType==='mouse')point(event)};
 chart.onclick=point;
 show();
}
function sky(){
 const field=$('.sky');
 let audio,enabled=false;
 const sound=$('#sound');
 function tone(n=0){
   if(!enabled)return;
   const now=audio.currentTime;
   [220,330,440].forEach((f,j)=>{
     const o=audio.createOscillator(),g=audio.createGain(),start=now+j*.09;
     o.frequency.value=f*[1,1.125,1.333][n];
     g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(.025,start+.06);
     g.gain.exponentialRampToValueAtTime(.00001,start+1.35);
     o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+1.4);
   });
 }
 if(!window.AudioContext)sound.hidden=true;
 sound.onclick=async()=>{
   audio??=new AudioContext();
   enabled=!enabled;
   if(enabled){await audio.resume();tone()}else await audio.suspend();
   sound.innerHTML=icon(enabled?'sound':'mute');
   sound.setAttribute('aria-pressed',String(enabled));
 };
 if(!reduce.matches){
   field.innerHTML=Array.from({length:60},(_,i)=>`<i style="left:${(i*47.23)%100}%;top:${(i*37.84)%76}%;animation-delay:-${i%13}s"></i>`).join('');
   $('.skyline').addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduce.matches)return;
    field.style.transform='translate('+(e.clientX/innerWidth-.5)*22+'px,'+(e.clientY/innerHeight-.5)*16+'px)';
   });
 }
 return tone;
}
export function mount(root){
 root.innerHTML=`<div class="skyline"><div class="space-photo"></div><div class="sky" aria-hidden="true"></div><div class="wrap">
 <header class="bar">${logo()}<div class="edition micro">GPT-6.3 Astra</div>
 <div class="cluster">${labButton}<button id="sound" aria-label="Interface sound" aria-pressed="false" title="Toggle interface sound">${icon('mute')}</button>${action('Open journal')}</div></header>
 <div class="a-hero hero-in"><div class="micro"><i></i> <span class="desktop-title">YM-FX</span><span class="mobile-title">GPT-6.3 Astra</span> &nbsp; / &nbsp; Blind trade review</div>
 <h1>Before the<br>outcome<span>.</span></h1>
 <p>Would you judge a trade differently if you couldn’t see the profit or loss?</p>
 <div class="cluster">${action('Start blind review','#review','arrow')}<a class="text-link" href="#method">How it works ${icon('down',15)}</a></div>
 </div>
 <div class="a-selector" role="group" aria-label="Choose a fictional trade">${cases.map((t,i)=>`<button data-trial="${i}"><span class="micro">0${i+1}</span><strong>${t.symbol}</strong><span>${t.session}</span><i>${icon('up')}</i></button>`).join('')}</div>
 </div></div>
 <section class="wrap a-review" id="review">
 <div class="a-label row"><span class="micro">Decision room &nbsp; / &nbsp; <b id="trial-no"></b></span><span class="micro" id="trial-state"></span></div>
 <div id="trial"></div>
 <div class="a-foot row"><span>Fictional cases · 1R = original risk · Gross results before costs</span><button id="other">Next case ${icon('arrow')}</button></div>
 </section>
 <section id="method"><div class="wrap principles" data-rise><div>${orbit}<h2>Separate the<br>two questions<span>.</span></h2></div>
 <div><article><div class="micro">01 &nbsp; / &nbsp; Decision</div><h3>Did I follow my plan?</h3><p>Start with the rule and the evidence available when the order filled. Choose a verdict while the rest of the chart is still hidden.</p></article>
 <article><div class="micro">02 &nbsp; / &nbsp; Outcome</div><h3>What happened next?</h3><p>Reveal the remaining candles. Keep your first judgment beside the result and notice when the two tell different stories.</p></article></div>
 </div></section>
 <section class="wrap summary" id="debrief" data-rise><div class="micro">Your review &nbsp; / &nbsp; This visit</div><h2>What would you<br>repeat<span>?</span></h2>
 <div id="review-list"></div><div id="insight" aria-live="polite"></div><div class="cluster"><button class="action" id="export">Download review ${icon('down')}</button><button id="restart" class="text-link">Reset cases ${icon('replay')}</button></div>
 <p class="small" role="status">Your answers stay on this page. Download a copy before leaving.</p></section>
 <div class="a-close"><img src="./studio/art/astra-horizon.webp" loading="lazy" decoding="async" alt="A bronze bull running across shallow water at sunrise">
 <div class="wrap"><h2>Bring your own evidence.</h2>${action('Open your journal',openDesk)}</div></div>`;
 const tone=sky(),answers=[],reasons=cases.map(()=>''),buttons=all('[data-trial]');
 let current=0;
 const voteLabel=i=>labels[answers[i]]||'Unreviewed';
 const visited=i=>answers[i]!==undefined;
 function summary(){
   $('#review-list').innerHTML=cases.map((t,i)=>`<button data-jump="${i}"><span class="micro">0${i+1}</span><strong>${t.symbol}</strong><span>${voteLabel(i)}</span><b>${visited(i)?result(t):'Hidden'}</b>${icon('up')}</button>`).join('');
   all('[data-jump]').forEach(btn=>btn.onclick=()=>select(+btn.dataset.jump,true));
   const reviewed=cases.filter((_,i)=>visited(i)).length;
   const matched=cases.filter((t,i)=>answers[i]===(t.followed?0:1)).length;
   const reflection=matched===3
     ? 'You spotted the early sale even though it made money. Which winning trade in your own journal would you check again?'
     : 'Compare AUDUSD and USDJPY. The losing trade followed its rule. The winning trade skipped confirmation. Which would you repeat?';
   $('#insight').textContent=reviewed===cases.length
     ? matched+' of 3 calls matched the written rules. '+reflection : '';
   $('#export').disabled=!reviewed;
   $('#restart').disabled=!reviewed&&!reasons.some(Boolean);
 }
 function select(i,jump=false){
   current=i;const t=cases[i],done=visited(i);
   buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
   $('#trial-no').textContent='0'+(i+1)+' of 03';
   $('#trial-state').textContent=done?'Revealed':'Result hidden';
   $('#trial').innerHTML=`<div class="case-chart">
   <h2 tabindex="-1">${t.symbol}</h2><div class="micro">${direction(t)} &nbsp; / &nbsp; ${t.session} &nbsp; / &nbsp; M1</div>
   <div class="threshold">Rule level &nbsp; ${price(t,t.threshold)}</div>
   ${candles(t,done?60:ENTRY,!done)}
   <label class="inspect"><span>Inspect close <strong id="candle-value"></strong></span>
     <input aria-label="Inspect candle close" type="range" id="candle-time" min="1" max="${done?60:ENTRY-1}" value="${t.inspect}">
   </label>
   <div class="row"><span>Entry &nbsp; <b>${price(t,0)}</b></span><span>${done?'Exit &nbsp; <b>'+price(t,t.path.at(-1))+'</b>':'09:38 &nbsp; / &nbsp; At the fill'}</span></div>
   </div>
   <div class="a-facts"><div class="micro">Written rule</div><p>${t.plan}</p>
   <div class="micro">Entry record</div><p>${t.facts}</p>
   ${done?`<div tabindex="-1" class="verdict" role="status"><div class="micro">Your call &nbsp; / &nbsp; ${voteLabel(i)}</div>
   <h3>${t.followed?'Rule followed':'Rule broken'} · ${result(t)}</h3>
   <blockquote class="first-call" hidden><span class="micro">Before the reveal</span><p></p></blockquote><p>${t.review}</p>
   <a href="#debrief" class="text-link">Compare reviews ${icon('down',16)}</a></div>`:
   `<label class="rationale" for="reason"><span class="micro">Your reasoning</span> <span>Optional · 280 characters</span></label>
   <textarea id="reason" maxlength="280" rows="2" placeholder="Which detail matters most?"></textarea>
   <fieldset><legend>Did this entry follow the rule?</legend><div>${labels.map((label,v)=>`<button data-vote="${v}">${label}</button>`).join('')}</div><small>Choose once to lock your note and reveal the outcome.</small></fieldset>`}
   </div>`;
   if(!done){
     const note=$('#reason');
     note.value=reasons[i];
     note.oninput=()=>{
       reasons[i]=note.value;
       $('#restart').disabled=!answers.length&&!reasons.some(Boolean);
     };
   }else if(reasons[i].trim()){
     $('.first-call p').textContent=reasons[i];
     $('.first-call').hidden=false;
   }
   inspect(t,done);
   all('[data-vote]').forEach(btn=>btn.onclick=()=>{
     answers[i]=+btn.dataset.vote;tone(i);select(i);
     $('.summary [role=status]').textContent='Your answers stay on this page. Download a copy before leaving.';
     $('.verdict').focus({preventScroll:true});
     $('.verdict').scrollIntoView({block:'nearest'});
   });
   appear($('#trial'));summary();
   if(jump){
     tone(i);$('#trial h2').focus({preventScroll:true});$('#review').scrollIntoView();
   }
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>select(i,true));
 $('#other').onclick=()=>select((current+1)%cases.length,true);
 $('#restart').onclick=()=>{
   answers.length=0;reasons.fill('');select(0,true);
   $('.summary [role=status]').textContent='Cases reset. Previous answers have been cleared.';
 };
 $('#export').onclick=()=>{
   const reviews=cases.map((t,i)=>{
     const lines=[t.symbol+' / '+voteLabel(i)];
     if(reasons[i].trim())lines.push((visited(i)?'Before the reveal — ':'Draft — ')+reasons[i]);
     if(visited(i))lines.push('Rule: '+t.plan,'Record: '+t.facts,'Gross result: '+result(t),t.review);
     return lines.join('\n');
   });
   saveText('YM-FX / Astra — fictional review cases. Gross results in initial risk units.\n\n'+reviews.join('\n\n'),'ymfx-astra-review');
   $('.summary [role=status]').textContent='Review file prepared. Unreviewed results remain hidden.';
 };
 select(0);
}
