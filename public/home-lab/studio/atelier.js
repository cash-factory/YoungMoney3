import {$,logo,labButton,action,links,icon,controls,appear,saveText} from './core.js';
import {examples,candles,direction,result} from './records.js';
const notes=[
 ['The retest','I nearly chased the first break. Writing down the retest gave me a reason to wait.','What helped me wait?'],
 ['A clean loss','My stop was exactly where I planned it. I still caught myself looking for a reason to move it.','How did I react to the loss?'],
 ['The early entry','The entry was early. If I hide the result, there’s nothing in my plan that says I can skip the close.','Which rule deserves another look?']
];
export function mount(root){
 root.innerHTML=`<div class="wrap">
 <header class="bar">${logo('YoungMoney')}${links([['entries','Field notes'],['ritual','Weekly review']])}<div class="cluster">${labButton}${action('Sign in')}</div></header>
 <section class="folio-cover">
 <div class="hero-in"><div class="micro">The Practice Atelier <i></i> Vol. 01</div>
 <h1>A journal for<br>the <em>quiet work.</em></h1>
 <p class="prose">The chart keeps the price. Keep the reasons, the doubts and the small decisions that shaped your trade.</p>
 ${action('Read the journal','#entries','down')}<a class="text-link" href="#write">Write a note ${icon('edit',15)}</a>
 </div>
 <figure><img src="./studio/art/atelier.webp" alt="A fountain pen and a marked-up price chart in a leather notebook"><div class="margin-note" aria-hidden="true">Wait for the retest.<svg viewBox="0 0 190 20"><path d="M3 15Q74 -1 181 7L121 9" /></svg></div>
 <figcaption class="micro">Fig. 01 &nbsp; / &nbsp; A study in patience</figcaption></figure></section>
 <section class="field" id="entries" data-rise>
 <header class="row"><h2>Field <em>notes.</em></h2><span class="micro">Three sample entries</span></header>
 <div class="ledger"><div class="entry-index" role="group" aria-label="Read a sample entry">${notes.map(([title],i)=>`<button><span>0${i+1}</span> ${title} ${icon('arrow')}</button>`).join('')}</div>
 <article id="leaf" aria-live="polite"></article></div></section></div>
 <section id="write"><div class="wrap writing" data-rise>
 <div><span class="micro">${icon('edit')} &nbsp; Your margin</span><h2 id="prompt" aria-live="polite"></h2><p>Write a reflection for each entry. These drafts stay here until you leave the page.</p>
 <div class="page-turn"><button id="previous" aria-label="Previous prompt">${icon('arrow')}</button><span id="page" class="micro"></span><button id="next" aria-label="Next prompt">${icon('arrow')}</button></div></div>
 <div><textarea id="note" aria-labelledby="prompt" maxlength="600" placeholder="I noticed that…" rows="4"></textarea>
 <div class="row downloads"><span class="micro" id="count"></span><button id="keep">Download note ${icon('down',16)}</button><button id="bind" hidden>Download all ${icon('book',16)}</button></div><p role="status"></p></div>
 </div></section>
 <section class="wrap ritual" id="ritual" data-rise><div><span class="micro">The Sunday ritual</span><h2>Once a week,<br><em>read it back.</em></h2>
 ${action('Open your journal')}</div>
 <div>${[['Gather the evidence','Bring screenshots, notes and fills together in the journal. Which entry needs a second look?'],['Look for a pattern','Compare trades with the same setup. Mark the times you followed your rule, including the losses.'],['Write one experiment','Use a weekly review to set one observable change. For example, record the confirmation time on your next five entries.']].map(([h,p],i)=>`<details name="ritual" ${i?'':'open'}><summary>0${i+1} &nbsp; ${h} ${icon('plus')}</summary><p>${p}</p></details>`).join('')}</div></section>`;
 const drafts=notes.map(()=>''),note=$('#note'),keep=$('#keep'),status=$('#write [role=status]');
 const entries=$('.entry-index').querySelectorAll('button');
 let active=0;
 function refresh(){
   drafts[active]=note.value;
   $('#count').textContent=note.value.length+' / 600';
   keep.disabled=!note.value.trim();status.textContent='';
   entries[active].classList.toggle('annotated',!keep.disabled);
   entries[active].setAttribute('aria-label',notes[active][0]+(keep.disabled?'':', has a draft'));
   $('#bind').hidden=drafts.filter(text=>text.trim()).length<2;
 }
 const select=controls($('.entry-index'),i=>{
   active=i;
   const [title,quote,prompt]=notes[i],trade=examples[i];
   $('#leaf').innerHTML=`<div class="micro row"><span>${trade.symbol} &nbsp; / &nbsp; ${trade.session}</span><span>${direction(trade)} &nbsp; · &nbsp; ${result(trade)} gross</span></div>
   <h3>${title}</h3><blockquote>“${quote}”</blockquote>${candles(trade)}
   <p><b>Next time</b> &nbsp; ${trade.lesson}</p><a class="text-link" href="#write">Add a reflection ${icon('down',15)}</a>`;
   $('#prompt').textContent=prompt;
   $('#page').textContent='0'+(i+1)+' / '+title;
   note.value=drafts[i];refresh();appear($('#leaf'));
 });
 $('#previous').onclick=()=>select((active+notes.length-1)%notes.length);
 $('#next').onclick=()=>select((active+1)%notes.length);
 note.oninput=refresh;
 const reflection=i=>'YM-FX / '+notes[i][0]+' (sample)\n'+notes[i][2]+'\n\n'+drafts[i];
 keep.onclick=()=>{
   saveText(reflection(active),'ymfx-reflection-0'+(active+1));
   status.textContent='Text file prepared. Your draft is still here.';
 };
 $('#bind').onclick=()=>{
   const pages=drafts.flatMap((text,i)=>text.trim()?[reflection(i)]:[]);
   saveText(pages.join('\n\n———\n\n'),'ymfx-field-notes');
   status.textContent=pages.length+' reflections collected in one text file.';
 };
}
