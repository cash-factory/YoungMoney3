import {$,all,logo,labButton,action,links,icon,controls,appear} from './core.js';
import {examples,price,result,direction,series,ENTRY,candles,clock} from './records.js';
export function mount(root){
 root.innerHTML=`<div class="k-surface"><div class="wrap">
 <header class="bar">${logo()}${links([['replay','Trade replay'],['log','Execution log'],['sync','MT5 capture']])}<div class="cluster">${labButton}${action('Open journal')}</div></header>
 <section class="k-main" id="replay">
 <div class="k-copy hero-in"><div class="micro"><i class="slashes"></i> Kinetic Desk &nbsp; / &nbsp; Trading journal</div>
 <h1>Run it<br><em>back.</em></h1>
 <p class="prose">Replay a trade from the first candle to the final fill. See where your execution parted ways with your plan.</p>
 <div class="cluster"><button class="action" id="run">${icon('play')} Play replay</button><a class="text-link" href="#log">Inspect log ${icon('down',16)}</a></div>
 </div>
 <div class="monitor">
 <div class="row k-tabs"><div role="group" aria-label="Replay instrument">${examples.map(t=>`<button>${t.symbol}</button>`).join('')}</div><span class="micro">M1 &nbsp; / &nbsp; Sample</span></div>
 <div class="row k-quote"><div><strong id="last"></strong> <small id="trade-side"></small></div><span id="moment" class="micro"></span></div>
 <div id="plot"></div>
 <div class="k-controls"><button id="reset" aria-label="Rewind to start">${icon('replay')}</button><span>09:00</span><input id="seek" type="range" min="0" max="60" value="60" aria-label="Replay minute"><span>10:00</span></div>
 <div class="row k-caption"><label><input type="checkbox" id="hold"> Pause at entry</label>
 <div role="group" aria-label="Replay speed" class="speed"><button>1×</button><button>2×</button><button>4×</button></div></div>
 <div class="k-cue" role="status">Sample · Session local time</div></div>
 </section>
 <div class="k-rail" id="stats"></div></div></div>
 <section id="log" class="wrap k-log" data-rise>
 <div class="row"><h2>Execution log<span>.</span></h2><span id="case" class="micro"></span></div>
 <p>Choose an event to jump to its candle.</p><div class="records"></div></section>
 <section id="sync"><div class="wrap" data-rise><div><span class="micro"><i class="slashes"></i> Signal Desk for Windows</span><h2>Bring your<br>fills with you.</h2></div>
 <div><p class="prose">Connect MT5 to keep broker prices and timestamps beside your own notes. Review partial exits together as one position.</p>
 ${action('Get Signal Desk','/connector-download.html')}<a href="#top" class="text-link">Replay again ${icon('replay')}</a></div></div></section>`;
 const range=$('#seek'),run=$('#run');
 let trade,path,timer,speed=1;
 const cue=$('.k-cue');
 function stop(){
   clearInterval(timer);timer=null;
   run.innerHTML=icon('play')+(+range.value>0&&+range.value<60?' Resume replay':' Play replay');
 }
 function frame(i){
   range.value=i;range.style.setProperty('--progress',i*100/60+'%');
   range.setAttribute('aria-valuetext',clock(i)+' at '+price(trade,path[i]));
   $('#last').textContent=price(trade,path[i]);
   $('#moment').textContent=clock(i)+' / '+(i<ENTRY?'Setup':i===ENTRY?'Entry':i===60?'Exit':'Open');
   $('#plot').innerHTML=candles(trade,i);
   const stats=[['Session',trade.session],['Entry',i>=ENTRY?price(trade,0):'—'],['Initial stop',price(trade,-10)],['Exit',i===60?price(trade,path[i]):'—'],['Gross result',i===60?result(trade):'—']];
   $('#stats').innerHTML=stats.map(([k,v])=>`<div><span class="micro">${k}</span><b>${v}</b></div>`).join('');
   if(i===60||!timer||(i===ENTRY&&$('#hold').checked))stop();
   if(!timer){
     cue.classList.toggle('at-entry',i===ENTRY);
     cue.textContent=i===ENTRY?trade.rule:'Sample · Session local time';
   }
 }
 function play(){
   clearInterval(timer);
   cue.classList.remove('at-entry');
   cue.textContent='Sample · Session local time';
   run.innerHTML=icon('pause')+' Pause replay';
   timer=setInterval(()=>frame(+range.value+1),135/speed);
 }
 controls($('.speed'),i=>{
   speed=2**i;
   if(timer)play();
 });
 controls($('.k-tabs div'),i=>{
   stop();trade=examples[i];path=series(trade);
   $('#case').textContent=trade.symbol+' / '+trade.setup;
   $('#trade-side').textContent=direction(trade);
   $('.records').innerHTML=[['Plan',trade.rule,28],['Entry',trade.evidence,ENTRY],['Review',trade.lesson,60]].map(([label,detail,min])=>`<button data-min="${min}"><span class="micro">${clock(min)}</span><strong>${label}</strong><span>${detail}</span>${icon('up')}</button>`).join('');
   all('[data-min]').forEach(el=>el.onclick=()=>{stop();frame(+el.dataset.min);range.focus({preventScroll:true});$('.monitor').scrollIntoView({block:'center'})});
   frame(60);appear($('#plot'));
 });
 range.oninput=()=>{stop();frame(+range.value)};
 $('#reset').onclick=()=>{stop();frame(0)};
 run.onclick=()=>{
   if(timer){stop();return}
   if(+range.value===60)frame(0);
   play();
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
}
