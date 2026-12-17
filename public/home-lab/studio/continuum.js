import {$,logo,labButton,links,icon,action,controls,appear} from './core.js';
import {examples,candles,ENTRY} from './records.js';
const stages=[
 ['Plan','Write the condition.','A break alone isn’t enough. I want the first retest after a close above the range.','09:36','Planned entry','1.08450','Initial stop','1.08350'],
 ['During','Keep both fills.','One position, two exits. The London trade reached the first target and half the original size came off.','09:48','First exit','50% at 1.08570','Remaining','50%'],
 ['After','Review the whole trade.','Half closed at +1.2R and the rest at +2R. I waited for my entry. Next time I’ll record why I chose to scale out.','10:00','Final exit','50% at 1.08650','Gross result','+1.6R']
];
const tools=[
 ['book','Journal','Keep your reason for entering beside the chart you saw at the time.','journal'],
 ['target','Playbook','Write your setup once, then compare actual entries against the same criteria.','playbook'],
 ['link','MT5 capture','Pair a Windows terminal with Signal Desk. Keep the fills, fees and position history together.','mt5-connections'],
 ['chart','Weekly reviews','Identify a repeated choice and carry one measurable change into next week.','weekly-reviews']
];
export function mount(root){
 root.innerHTML=`<header class="wrap bar">${logo()}${links([['trade','The process'],['tools','Workspace'],['tour','Guided tour']])}
 <div class="cluster">${labButton}<button class="appearance" aria-label="Dark appearance" aria-pressed="false">${icon('moon')}</button>${action('Open journal')}</div></header>
 <div class="l-hero"><div class="wrap">
 <div class="hero-in"><div class="micro"><i></i> The Living Desk &nbsp; / &nbsp; YM-FX</div>
 <h1>Every trade<br>has a <em>why.</em></h1><p class="prose">Put your plan, MT5 fills and review on one timeline. See the decisions behind the numbers.</p>
 <div class="cluster">${action('Follow a trade','#trade','down')}<a href="./tour.html#method" class="text-link">${icon('play',15)} Guided tour</a></div></div>
 <img src="./studio/art/bull.webp" alt="Charging bull in black ink against a scarlet sun" class="engraving"></div></div>
 <div class="red-line"><div>${Array.from({length:2},(_,i)=>`<div ${i?'aria-hidden="true"':''}>${['Process','Precision','Discipline','Consistency','Growth'].map(w=>`<span>${w} <i>✳</i></span>`).join('')}</div>`).join('')}</div><button aria-label="Pause moving text" aria-pressed="false">${icon('pause',15)}</button></div>
 <section class="wrap l-section" id="trade" data-rise><span class="micro">01 &nbsp; / &nbsp; Position journal</span><h2>One trade. <em>Three moments.</em></h2>
 <div class="timeline"><div><div class="stage-buttons" role="group" aria-label="Position timeline">${stages.map(([name])=>`<button>${name}</button>`).join('')}</div><div id="story" aria-live="polite"></div></div>
 <div class="snapshot"><div class="row micro"><strong>EURUSD &nbsp; / &nbsp; London</strong><span id="stamp"></span></div><div id="example"></div>
 <div class="position-step row"><span class="small" id="position"></span><button id="advance" class="text-link"></button></div>
 <div class="small">Fictional record · R measures the original risk. Costs excluded.</div></div></div>
 <div class="split" hidden>
 <div><span class="micro">What if you changed the split?</span><p>Keep both prices fixed and vary the size of the first exit. The original trade closed half at each price.</p></div>
 <div><label for="portion" class="row">Share closed at 09:48 <strong id="share"></strong></label>
 <input id="portion" type="range" min="0" max="100" step="5" value="50">
 <div class="row small"><span>All at 10:00</span><span>All at 09:48</span></div></div>
 <div><span class="micro">Simulated gross</span><output for="portion" id="gross"></output></div></div></section>
 <section class="l-section wrap" id="tools" data-rise><span class="micro">02 &nbsp; / &nbsp; Workspace</span><h2>What’s on <em>your desk?</em></h2>
 <div class="l-tools"><div role="group" aria-label="Explore tools">${tools.map(([ico,n])=>`<button>${icon(ico,23)}${n} ${icon('arrow',22)}</button>`).join('')}</div>
 <figure id="tool-preview" aria-live="polite"></figure></div>
 <div class="tour-row" id="tour"><p class="prose">Explore all 18 areas in the interactive tour.</p>${action('Start the tour','./tour.html#practice','arrow')}</div></section>
 <div class="l-end"><div class="wrap" data-rise>${logo()}<h2>Keep the reason.<br>Review the result.</h2><div class="cluster">${action('Open YM-FX')}<a class="text-link" href="/connector-download.html">Get Signal Desk ${icon('up')}</a></div></div></div>`;
 const scheme=$('.appearance');
 scheme.onclick=()=>{
   const dark=root.classList.toggle('night');
   scheme.setAttribute('aria-pressed',String(dark));
   scheme.innerHTML=icon(dark?'sun':'moon');
 };
 const pause=$('.red-line button');
 pause.onclick=()=>{
   const frozen=$('.red-line').classList.toggle('still');
   pause.setAttribute('aria-pressed',String(frozen));
   pause.setAttribute('aria-label',frozen?'Resume moving text':'Pause moving text');
   pause.innerHTML=icon(frozen?'play':'pause',15);
 };
 const portion=$('#portion');
 function simulate(){
   const first=portion.valueAsNumber;
   $('#share').textContent=first+'%';
   portion.setAttribute('aria-valuetext',first+'% at the first exit, '+(100-first)+'% at the final exit');
   portion.style.setProperty('--first',first+'%');
   $('#gross').textContent='+'+((first*1.2+(100-first)*2)/100).toFixed(2)+'R';
 }
 portion.oninput=simulate;
 simulate();
 const changeStage=controls($('.stage-buttons'),i=>{
   const [,title,copy,time,a,b,c,d]=stages[i];
   $('#story').innerHTML=`<h3>${title}</h3><p>${copy}</p><dl><div><dt>${a}</dt><dd>${b}</dd></div><div><dt>${c}</dt><dd>${d}</dd></div></dl>`;
   $('#stamp').textContent=time+' UTC';
   $('#example').innerHTML=candles(examples[0],[ENTRY-2,48,60][i],false,true);
   $('#position').textContent=['Awaiting entry','Half still open','Position closed'][i];
   $('#advance').innerHTML=['First exit','Final exit','Back to plan'][i]+icon(i===2?'replay':'arrow',16);
   $('#advance').onclick=()=>changeStage((i+1)%stages.length);
   $('.split').hidden=i!==2;
   appear($('#example'));appear($('#story'));
 });
 controls($('.l-tools div'),i=>{
   const [,,desc,slug]=tools[i];
   $('#tool-preview').innerHTML=`<img src="/assets/editorial/${slug}.webp" alt=""><figcaption>${desc}</figcaption>`;
   appear($('#tool-preview'));
 });
}
