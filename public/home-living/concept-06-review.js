/* YM-FX Home Lab Concept 06 — all review annotations, standalone demo only. */
(() => {
  'use strict';
  const core = window.YMFXConcept06;
  if (!core) return;
  // Structured after inspection of the original LandingPage and its product areas.
  // Array item: name, positioning, category, features [name, what it does, why it matters].
  const catalog = [
    ['Journal','A place for the thinking behind every decision.','REVIEW',[
      ['Pre-trade context','Record planned execution, setup conditions and emotional context before the result.','Preserves intent without hindsight.'],['Daily journal','Capture session observations, reflections and dated notes.','Builds a chronological decision record.'],['Post-trade reflection','Compare the plan with what actually occurred.','Separates process from profit or loss.'],['Trade links','Connect personal notes with captured trade records.','Makes both narrative and evidence easier to inspect.']]],
    ['Trades','Inspect each broker-linked trade and its context.','EXECUTION',[
      ['Trade records','Review entries, exits, direction, symbols and available identifiers.','Connects activity with its source.'],['Initial protection','Preserve original observed stop independently of later changes.','Protects historical risk accuracy.'],['Trade notes','Add setup tags, screenshots and related observations.','Explains a trade without modifying broker events.'],['Lifecycle history','Follow relevant order events, adjustments and closures.','Shows sequence rather than only outcomes.']]],
    ['Weekly Reviews','Give each week a useful reflection checkpoint.','CADENCE',[
      ['Weekly outcomes','Review closed position summaries and account context.','Anchors the review to recorded results.'],['Strong decisions','Document behaviors that respected your rules.','Supports repeatable good practice.'],['Areas for improvement','Choose a focused process adjustment for the next week.','Turns reflection into a specific next action.']]],
    ['Analytics','Explore performance beyond headline profit.','DATA',[
      ['Instrument analysis','Compare records across traded instruments.','Shows where outcomes cluster.'],['Session breakdown','Explore results across time windows and sessions.','Connects performance with timing.'],['Strategy outcomes','Compare documented setup categories.','Identifies hypotheses for further testing.'],['Risk perspective','Consider risk and drawdown alongside results.','Keeps a good-looking number in context.']]],
    ['Playbook','Keep your trading rules where decisions happen.','PROCESS',[
      ['Trading plan','Document strategy, risk, management and invalidation rules.','Makes expectations explicit beforehand.'],['Strategy library','Organize named models and structured entry criteria.','Keeps reference material consistent.'],['Rule checklists','Define conditions for a trade to be valid.','Helps reduce impulsive ambiguity.']]],
    ['Setups','Make recurring trade ideas inspectable.','MODELS',[
      ['Entry criteria','Define the setup conditions and confirmations.','Provides a repeatable evaluation basis.'],['Timeframes','Record market and timeframe context.','Prevents judging an entry in isolation.'],['Annotated examples','Organize relevant charts and notes.','Helps explain what qualifies as the setup.']]],
    ['Risk Management','Set protective limits before the moment of action.','CONTROL',[
      ['Risk framework','Configure trade and daily risk boundaries.','Makes limits visible before execution.'],['Trade calculator','Review protective distance and reward-to-risk.','Clarifies planned exposure.'],['Risk guardian','Review configured limits against captured account context.','Supports timely protective decisions.'],['Original risk','Keep initial protective risk distinct from subsequent stops.','Preserves the integrity of later review.']]],
    ['Goals','Make progress visible beyond individual trades.','DIRECTION',[
      ['Goal library','Organize trading and personal objectives.','Makes priorities easier to revisit.'],['Milestones','Define target dates and intermediate progress.','Turns ambition into manageable actions.'],['Goal status','Mark work completed, active or paused.','Supports realistic progress reviews.']]],
    ['Market Sessions','Understand when and why decisions occur.','CONTEXT',[
      ['Session windows','Review trading activity by relevant session.','Places decisions in their time context.'],['Economic events','Log relevant news and event timing.','Encourages event-aware planning.'],['No-trade windows','Define periods to avoid based on your rules.','Gives deliberate restraint a place in the plan.']]],
    ['Testing Workspace','Test hypotheses, not promises.','LABORATORY',[
      ['Backtesting','Record historical hypothetical examples separately from broker trades.','Keeps test evidence clearly labeled.'],['Forward testing','Document prospective paper-trade scenarios.','Distinguishes simulated practice from execution.'],['Experiment records','State rules, observations and test limitations.','Makes findings easier to challenge or reproduce.']]],
    ['Brokers & Charting','Organize accounts and charting resources.','ACCOUNTS',[
      ['Broker directory','Review broker account context and settings.','Supports informed account oversight.'],['Account details','Record relevant specifications and funding context.','Keeps execution cost assumptions visible.'],['Charting tools','Manage research/charting resources and subscriptions.','Reduces scattered workspace administration.']]],
    ['Copy Studio','Coordinate copying with explicit local authorization.','REPLICATION',[
      ['Sources and followers','Define a source and intended follower relationships.','Clarifies the direction of replication.'],['Risk modes','Review fixed and proportional sizing settings where supported.','Accounts for different balance and risk profiles.'],['Local consent','Require online connector authorization before live replication.','Prevents a dashboard click from silently authorizing execution.'],['Order coverage','Inspect expected handling of market and pending orders.','Makes limitations and exceptional cases more visible.']]],
    ['AI Insights','Use evidence to sharpen your questions.','INTELLIGENCE',[
      ['Behavior observations','Explore patterns in recorded activities and notes.','Surfaces questions worth investigating.'],['Evidence confidence','Separate broker facts from self-reports and interpretation.','Prevents overstating what a pattern proves.'],['Review prompts','Generate reflective questions tied to available context.','Keeps decisions with the trader.']]],
    ['Media Library','Keep chart images connected to their context.','MEDIA',[
      ['Trade screenshots','Store visuals of a setup or execution.','Lets later reviews revisit visual evidence.'],['Attachments','Keep supporting files with the relevant record.','Reduces fragmented documentation.'],['Organized media','Browse and retrieve saved reference material.','Makes review faster.']]],
    ['Notes','Capture useful thinking outside formal trade entries.','KNOWLEDGE',[
      ['Freeform notes','Write market ideas, research and observations.','Keeps informal learning accessible.'],['Tags and pins','Organize and highlight important notes.','Makes reference material easier to find.'],['Research context','Preserve unanswered questions and study findings.','Maintains continuity between sessions.']]],
    ['Study Material','Turn study time into documented progress.','LEARNING',[
      ['Study library','Organize books, courses and learning resources.','Makes learning plans more concrete.'],['Completion progress','Track lessons, units or study milestones.','Shows consistency beyond trading outcomes.'],['Learning notes','Record insights or areas to revisit.','Bridges theory and practice.']]],
    ['MT5 Connections','Connect available account evidence to the journal.','BROKER CAPTURE',[
      ['Account discovery','Pair an account through the Windows connector.','Clarifies which account supplies records.'],['Capture monitoring','View connection and monitoring state.','Makes missing evidence easier to notice.'],['Reconnection recovery','Reconcile available account history after interruptions.','Supports continuity without duplicates.'],['Evidence integrity','Keep broker events immutable and flag conflicts.','Protects the source record against silent rewrites.']]],
    ['Calendar','See trading activity and review across time.','TIME',[
      ['Activity overview','Inspect trades and results by day.','Reveals concentration and quieter periods.'],['Session notes','Relate a calendar date to decisions and reflections.','Adds context to the daily outcome.'],['Review cadence','Use dated patterns to plan reflection.','Encourages a repeatable review habit.']]]
  ];
  const phaseArt = ['phase-plan','phase-capture','phase-test','phase-review'];
  const storyArt = ['story-intent','story-execution','story-reflection','story-adjustment'];
  const artUrl = name => '/home-living/arts/'+name+'.svg';
  // Full-bleed editorial artwork, one unique composition per platform area.
  const detailIllustrations = ["journal","trades","weekly-reviews","analytics","playbook","setups","risk-management","goals","market-sessions","testing-workspace","brokers-charting","copy-studio","ai-insights","media-library","notes","study-material","mt5-connections","calendar"];
  const detailArtUrl = index => artUrl('detail-'+detailIllustrations[index]);
  const topicArtUrl = index => artUrl('topic-'+detailIllustrations[index]);

  // 18 distinct free-to-use editorial photographs, not representations of
  // YM-FX screens or evidence. Source pages and license: PHOTO-SOURCES.md.
  // Local self-hosted SVGs remain visible if a photograph cannot load.
  // Deterministic locally archived WebP assets; each photo's source and
  // SHA-256 are recorded at /assets/editorial/catalog.json.
  const topicPhotoUrl = index =>
    '/assets/editorial/'+detailIllustrations[index]+'.webp';
    const topicPhotoCss = index => 'url("'+topicPhotoUrl(index)+'")';
  const loadedPhotos=new Set();
  let photoRequest=0;
  const stories = [
    ['01','INTENT','What did the plan say?','The foundation for a useful review.','Define the setup, context, and limits before the trade. A clear intent makes the result more meaningful.',['Market context and bias','Setup and entry criteria','Risk, target, and invalidation']],
    ['02','EXECUTION','What actually happened?','The trade as it unfolded.','Trace the fills and changes in order. Compare the record with the plan you wrote before entry.',['Entry time and fill price','Stop and target changes','Exit time and position size']],
    ['03','REFLECTION','What can I responsibly conclude?','What the evidence supports.','Compare the planned decision with the recorded trade. Separate observations from explanations that still need testing.',['Criteria that were met','Deviations from the plan','Questions the record leaves open']],
    ['04','ADJUSTMENT','What will I test next?','One change for the next trade.','Choose one specific adjustment and decide how you will review it across comparable setups.',['The rule to change','When to apply it','Evidence to collect']]
  ];
  const checklist = items => items.map(item=>`<li>${item}</li>`).join('');
  const esc = v => String(v).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));

  const areaPaths = ["M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V4a2 2 0 0 1 2-2h14v20H6.5A2.5 2.5 0 0 1 4 19.5","M6 3v18M18 3v18M3 8h6v6H3zM15 10h6v6h-6z","M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2zM8 15l2 2 5-5","M3 3v18h18M7 16l4-5 4 3 5-8","M4 6h16M4 12h16M4 18h10M17 18l2 2 3-4","M12 2v20M2 12h20M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z","M12 2l8 4v6c0 5-3 8-8 10-5-2-8-5-8-10V6l8-4zM8 12l3 3 5-6","M4 21V5l8-3 8 3v16l-8-4-8 4zM8 9h8","M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2","M9 2v6l-5 9a3 3 0 0 0 2.5 5h11a3 3 0 0 0 2.5-5l-5-9V2M7 15h10","M3 4h18v12H3zM8 21h8M12 16v5M6 9h12","M4 7h16M4 17h16M6 4l-3 3 3 3M18 14l3 3-3 3","M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z","M3 4h18v16H3zM8 8l3 4-3 4M14 16h4","M4 3h14l3 3v15H4zM8 11h10M8 15h10","M3 4h8a4 4 0 0 1 4 4v12a4 4 0 0 0-4-4H3zM21 4h-6a4 4 0 0 0-4 4v12a4 4 0 0 1 4-4h6z","M7 3v5M17 3v5M5 8h14M3 10h18v10H3zM8 14l3 3 5-5","M8 3v4M16 3v4M3 7h18v14H3zM7 12h4M7 16h8"];
  const areaIcon = i => '<svg class="living-area-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+areaPaths[i]+'"/></svg>';

  let host = null, trades = [], moduleIndex=0, featureIndex=0, storyIndex=0, reduce=false, phaseObserver=null;
  const coreRender = core.render.bind(core), coreMount = core.mount.bind(core), coreTrade = core.tradeChanged.bind(core);
  function lineSVG(t){
    const left=50,right=825,top=20,bottom=326,n=42;
    const series=Array.from({length:n},(_,i)=>t.entry + t.step*(1.48*Math.sin(i*.62)+.57*Math.sin(i*1.41)+1.2*Math.cos(i*.21)+(i-20)*.17*t.direction));
    const low=Math.min(t.sl,t.tp,...series)-t.step*1.3,high=Math.max(t.sl,t.tp,...series)+t.step*1.3;
    const x=i=>left+(right-left)*i/(n-1),y=v=>top+(high-v)/(high-low)*(bottom-top),price=v=>v.toFixed(t.precision);
    const points=series.map((value,i)=>({x:x(i).toFixed(2),y:y(value).toFixed(2),price:price(value)}));
    const trace=series.map((p,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(p).toFixed(2)).join(' ');
    const grid=Array.from({length:5},(_,i)=>{const yy=top+(bottom-top)*i/4;return `<path d="M${left} ${yy}H${right}" class="chart-grid-line"/><text x="${right+12}" y="${yy+3}" class="axis-text">${price(high-(high-low)*i/4)}</text>`}).join('');
    const level=(v,label,cls)=>{const yy=y(v);return `<g class="level level-${cls}"><path d="M${left} ${yy.toFixed(2)}H${right}" stroke-dasharray="${cls==='entry'?'3 6':'6 7'}"/><rect x="${right-4}" y="${(yy-13).toFixed(1)}" width="105" height="26" rx="4"/><text x="${right+7}" y="${(yy+4).toFixed(1)}">${label} ${price(v)}</text></g>`};
    return `<svg class="market-svg living-line-svg" data-samples='${JSON.stringify(points)}' viewBox="0 0 940 380" role="img" aria-label="Illustrative ${esc(t.symbol)} ${esc(t.side)} line chart. Entry ${price(t.entry)}, initial stop ${price(t.sl)}, target ${price(t.tp)}. No live prices."><title>Sample ${esc(t.symbol)} trade with entry, stop and target</title><desc>Synthetic line-chart movement, not a real market feed or broker result.</desc><defs><linearGradient id="livingLineFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e81738" stop-opacity=".22"/><stop offset="1" stop-color="#e81738" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${trace} L${right} ${bottom} L${left} ${bottom}Z" fill="url(#livingLineFill)"/><path d="${trace}" class="living-chart-trace" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>${level(t.tp,'TARGET','take')}${level(t.entry,'ENTRY','entry')}${level(t.sl,'STOP','stop')}<circle cx="${x(n-1)}" cy="${y(series[n-1])}" r="5" fill="var(--accent)"/><path class="inspection-line" stroke="var(--chart-ink)" stroke-opacity=".6" d="M0 20V326" stroke-dasharray="4 5"/><circle class="inspection-point" r="7" fill="var(--chart-bg)" stroke="var(--chart-ink)" stroke-width="3"/><g class="axis-days"><text x="${left}" y="${bottom+30}">PLAN</text><text x="${(left+right)/2}" y="${bottom+30}">EXECUTE</text><text x="${right}" y="${bottom+30}" text-anchor="end">REVIEW</text></g></svg>`;
  }
  function attachInspector(shell,trade){
    const visual=shell.querySelector('.chart-visual');
    const chart=visual.querySelector('.living-line-svg');
    const points=JSON.parse(chart.dataset.samples);
    visual.insertAdjacentHTML('afterend',`<label class="living-inspector">
      <span>Explore price</span>
      <input type="range" min="0" max="${points.length-1}" value="20" aria-label="Explore sample chart in 15 minute steps">
      <output></output>
    </label>`);
    const input=shell.querySelector('.living-inspector input');
    const output=shell.querySelector('.living-inspector output');
    function move(index){
      const dot=points[index];
      const minutes=8*60+index*15;
      const time=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
      const text=time+' · '+dot.price;
      chart.querySelector('.inspection-line').setAttribute('transform','translate('+dot.x+' 0)');
      chart.querySelector('.inspection-point').setAttribute('transform','translate('+dot.x+' '+dot.y+')');
      input.value=String(index);
      input.style.setProperty('--position',index*100/(points.length-1)+'%');
      input.setAttribute('aria-valuetext',trade.symbol+' '+text);
      output.textContent=text;
    }
    input.oninput=()=>move(input.valueAsNumber);
    chart.onpointermove=event=>{
      if(event.pointerType!=='mouse')return;
      const matrix=chart.getScreenCTM();
      if(!matrix)return;
      const location=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
      const start=Number(points[0].x),end=Number(points[points.length-1].x);
      const index=Math.round((location.x-start)/(end-start)*(points.length-1));
      if(index>=0 && index<points.length && index!==input.valueAsNumber)move(index);
    };
    move(input.valueAsNumber);
  }


  function swapChart(index){
    // The shared trade selector replaces the entire chart-shell node. Reattach
    // the integrated recent-trades panel and line-chart disclosure every time.
    const shell=host?.querySelector('.chart-shell-living');
    if(!shell)return;
    if(!shell.querySelector('.living-recent'))shell.insertAdjacentHTML('beforeend',recentHTML());
    const chart=shell.querySelector('.market-svg');
    if(chart && trades[index])chart.outerHTML=lineSVG(trades[index]);
    attachInspector(shell,trades[index]);
    const disclaimer=shell.querySelector('.chart-disclaimer');
    if(disclaimer)disclaimer.textContent='Example chart · not actual account performance or live pricing';
    shell.querySelectorAll('[data-recent-trade]').forEach(button=>{
      const selected=Number(button.dataset.recentTrade)===index;
      button.classList.toggle('is-current',selected);
      button.setAttribute('aria-pressed',String(selected));
    });
  }
  function recentHTML(){
    const outcome=['DEMO +$82.40','DEMO −$34.20','DEMO +$46.10'];
    return `<section class="living-recent" aria-label="Recent fictional trade examples"><div class="living-recent-head"><strong>RECENT TRADES</strong><span>FICTIONAL RESULTS · NOT BROKER DATA</span></div><div class="living-recent-grid">${trades.map((t,i)=>`<button type="button" class="living-recent-trade ${i?'':'is-current'}" data-recent-trade="${i}" aria-pressed="${!i}"><span><strong>${esc(t.symbol)}</strong><small>${esc(t.side)}</small></span><span class="living-recent-sub">${esc(t.setup)}</span><span class="living-recent-value"><small>EXAMPLE · CLOSED</small><b class="${i===1?'negative':''}">${outcome[i]||'DEMO'}</b></span></button>`).join('')}</div></section>`;
  }
  function slantedHTML(){
    const words=['PROCESS','PRECISION','DISCIPLINE','CONSISTENCY','GROWTH'];
    const group=words.map(w=>`<span>${w}</span><i aria-hidden="true">✳</i>`).join('');
    return `<div class="living-slanted-divider" aria-label="Process, Precision, Discipline, Consistency, Growth"><div class="living-slanted-ribbon"><div class="living-slanted-track"><div class="living-slanted-group">${group}</div><div class="living-slanted-group" aria-hidden="true">${group}</div></div></div></div>`;
  }
  function storyHTML(){
    const excerpts=[
      'Define the setup and its limits.',
      'Capture the actual sequence.',
      'Separate observation from opinion.',
      'Carry one testable change forward.'
    ];
    return `<div class="living-story"><div class="living-story-step-list" role="group" aria-label="Explore the decision evidence sequence">${stories.map((st,i)=>`<button class="living-story-step ${i?'':'is-current'}" type="button" data-story-step="${i}" aria-pressed="${!i}"><span class="living-story-card-copy"><span class="living-story-number">${st[0]} / ${st[1]}</span><strong>${st[2]}</strong><small>${excerpts[i]}</small></span><span class="living-story-card-arrow" aria-hidden="true">→</span></button>`).join('')}</div><div class="living-story-spotlight" aria-live="polite"><img class="living-story-art" src="${artUrl(storyArt[0])}" alt="" aria-hidden="true" loading="lazy"/><div class="living-story-content"><span data-story-label>01 / INTENT</span><h3 data-story-title>${stories[0][3]}</h3><p data-story-body>${stories[0][4]}</p><ul class="story-checklist">${checklist(stories[0][5])}</ul></div></div></div>`;
  }
  function explorerHTML(){
    return `<div class="living-explorer">
      <section class="living-explorer-categories" aria-label="Product areas"><div class="living-explorer-search"><span>PLATFORM INDEX / 18</span><label><span class="sr-only">Filter areas</span><input type="search" data-explorer-search placeholder="Find an area" autocomplete="off"/></label></div><div class="living-explorer-categories-scroll" role="group" aria-label="Choose an area">${catalog.map((c,i)=>`<button type="button" data-explorer-area="${i}" class="living-explorer-area ${i?'':'is-current'}" aria-pressed="${!i}"><span class="living-explorer-area-number">${String(i+1).padStart(2,'0')}</span>${areaIcon(i)}<strong>${esc(c[0])}</strong><span class="living-option-arrow" aria-hidden="true">→</span></button>`).join('')}</div><p class="living-explorer-count" data-explorer-count>18 areas in the trading workspace</p></section>
      <section class="living-explorer-overview" aria-label="Selected area and functions"><div class="living-explorer-topic"><div class="living-explorer-topic-media"><img class="living-explorer-topic-image" src="${topicArtUrl(0)}" alt="" aria-hidden="true" loading="lazy" decoding="async"/><span class="living-explorer-media-label" aria-hidden="true">YM/FX · CONTEXT IMAGE</span></div><span class="living-explorer-kicker" data-explorer-category>JOURNAL / REVIEW</span><h3 data-explorer-heading>Journal</h3><p data-explorer-intro>${esc(catalog[0][1])}</p></div><div class="living-explorer-feature-label">EXPLORE A FUNCTION</div><div class="living-explorer-features" role="group" aria-label="Choose a function"></div></section>
      <aside class="living-explorer-detail" aria-live="polite" data-detail-area="journal" data-detail-feature="0"><img class="living-explorer-detail-image" src="${detailArtUrl(0)}" alt="" aria-hidden="true" decoding="async" loading="lazy"/><div class="living-explorer-detail-veil" aria-hidden="true"></div><span class="living-explorer-detail-kicker" data-explorer-feature-number>FEATURE / 01</span><h3 data-explorer-feature-name>Pre-trade context</h3><div class="living-explorer-description"><span>WHAT IT DOES</span><p data-explorer-feature-how></p></div><div class="living-explorer-description"><span>WHY IT MATTERS</span><p data-explorer-feature-why></p></div></aside></div>`;
  }
  core.render = function(ctx){
    trades=ctx.tradeExamples||trades;
    const template=document.createElement('template');template.innerHTML=coreRender(ctx);
    const root=template.content.querySelector('.concept-living');if(!root)return template.innerHTML;
    const svg=root.querySelector('.chart-shell-living .market-svg');if(svg && trades.length)svg.outerHTML=lineSVG(trades[0]);
    const disclosure=root.querySelector('.chart-shell-living .chart-disclaimer');
    if(disclosure)disclosure.textContent='Example chart · not actual account performance or live pricing';
    const evidenceSummary=root.querySelector('.living-evidence .living-section-heading p');
    if(evidenceSummary)evidenceSummary.textContent='Choose a question to see what to record, from the first idea to the next adjustment.';
    // Original-homepage treatment: chart, example trade controls and recent trades
    // live in the SAME visual panel, not in detached floating sections.
    root.querySelector('.chart-shell-living')?.insertAdjacentHTML('beforeend',recentHTML());
    root.querySelector('.living-hero-visual .living-decision-note')?.remove();
    root.querySelector('.living-hero-visual .living-stage-caption')?.remove();
    const hero=root.querySelector('.living-hero');if(hero)hero.insertAdjacentHTML('afterend',slantedHTML());
    // Keep the orbit graphic clear. Contextual artwork sits only behind the
    // narrative portion, sized and colored for the active decision stage.
    const narrative=root.querySelector('.living-method-panel-copy');
    narrative?.insertAdjacentHTML('afterbegin',
      `<img class="living-phase-art" src="${artUrl(phaseArt[0])}" alt="" aria-hidden="true" loading="lazy"/>`);
    root.querySelector('.living-process-art')?.insertAdjacentHTML('afterbegin',
      '<div class="living-phase-pips" aria-hidden="true"><i class="is-current"></i><i></i><i></i><i></i></div>');
    const oldEvidence=root.querySelector('.living-evidence-grid');if(oldEvidence)oldEvidence.outerHTML=storyHTML();
    const oldPlatform=root.querySelector('.living-platform-grid');if(oldPlatform)oldPlatform.outerHTML=explorerHTML();
    return template.innerHTML;
  };
  function paintExplorer(){
    if(!host)return;const c=catalog[moduleIndex],features=c[3],f=features[featureIndex];
    host.querySelectorAll('[data-explorer-area]').forEach(b=>{const on=Number(b.dataset.explorerArea)===moduleIndex;b.classList.toggle('is-current',on);b.setAttribute('aria-pressed',String(on));});
    const intro=host.querySelector('[data-explorer-intro]'),name=host.querySelector('[data-explorer-heading]'),category=host.querySelector('[data-explorer-category]');
    if(intro)intro.textContent=c[1];if(name)name.textContent=c[0];if(category)category.textContent=String(moduleIndex+1).padStart(2,'0')+' / '+c[2];
    // Decode the selected editorial photo before revealing it; never expose
    // the unrelated legacy SVG as a temporary loading preview. On request
    // failure the local area-specific artwork is a deliberate fallback.
    const topicMedia=host.querySelector('.living-explorer-topic-media');
    const request=++photoRequest;
    if(topicMedia){
      const url=topicPhotoUrl(moduleIndex);
      const show=()=>{
        if(request!==photoRequest||!topicMedia.isConnected)return;
        topicMedia.style.setProperty('--editorial-photo',topicPhotoCss(moduleIndex));
        topicMedia.dataset.photoState='ready';
      };
      const fallback=()=>{
        if(request!==photoRequest||!topicMedia.isConnected)return;
        topicMedia.dataset.photoState='fallback';
      };
      topicMedia.dataset.photoUrl=url;
      topicMedia.style.setProperty('--editorial-photo','none');
      topicMedia.dataset.photoState='loading';
      if(loadedPhotos.has(url))show();
      else {
        const image=new Image();
        image.decoding='async';
        image.onload=()=>{
          if(typeof image.decode==='function'){
            image.decode().catch(()=>{}).then(()=>{loadedPhotos.add(url);show();});
          }else{loadedPhotos.add(url);show();}
        };
        image.onerror=fallback;
        image.src=url;
      }
    }
    const topicImage=host.querySelector('.living-explorer-topic-image');
    const desiredTopicArt=topicArtUrl(moduleIndex);
    if(topicImage && topicImage.getAttribute('src')!==desiredTopicArt){
      topicImage.setAttribute('src',desiredTopicArt);
    }
    const backdrop=host.querySelector('.living-explorer-detail-image');
    if(backdrop){
      const desired=detailArtUrl(moduleIndex);
      if(backdrop.getAttribute('src')!==desired)backdrop.setAttribute('src',desired);
    }
    const detailPanel=host.querySelector('.living-explorer-detail');
    if(detailPanel){
      detailPanel.dataset.detailArea=detailIllustrations[moduleIndex];
      detailPanel.dataset.detailFeature=String(featureIndex);
    }
    const featureList=host.querySelector('.living-explorer-features');
    if(featureList)featureList.innerHTML=features.map((a,i)=>`<button type="button" data-explorer-feature="${i}" class="living-explorer-feature ${i===featureIndex?'is-current':''}" aria-pressed="${i===featureIndex}"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(a[0])}</strong><span class="living-option-arrow" aria-hidden="true">→</span></button>`).join('');
    const values=[['[data-explorer-feature-number]','FEATURE / '+String(featureIndex+1).padStart(2,'0')],['[data-explorer-feature-name]',f[0]],['[data-explorer-feature-how]',f[1]],['[data-explorer-feature-why]',f[2]]];
    values.forEach(([sel,val])=>{const x=host.querySelector(sel);if(x)x.textContent=val;});
    const panel=host.querySelector('.living-explorer-detail');if(panel&&!reduce)panel.animate([{opacity:.5,transform:'translateX(15px)'},{opacity:1,transform:'translateX(0)'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  function paintStory(i){
    storyIndex=(i+stories.length)%stories.length;const s=stories[storyIndex];
    host.querySelectorAll('[data-story-step]').forEach(b=>{const on=Number(b.dataset.storyStep)===storyIndex;b.classList.toggle('is-current',on);b.setAttribute('aria-pressed',String(on));});
    const image=host.querySelector('.living-story-art');if(image)image.src=artUrl(storyArt[storyIndex]);
    for(const [sel,value] of [['[data-story-label]',s[0]+' / '+s[1]],['[data-story-title]',s[3]],['[data-story-body]',s[4]]]){const x=host.querySelector(sel);if(x)x.textContent=value;}
    host.querySelector('.story-checklist').innerHTML=checklist(s[5]);
  }
  function updatePhase(){
    if(!host)return;const i=Number(host.querySelector('[data-living-step-number]')?.textContent||'1')-1;
    if(!Number.isInteger(i)||i<0||i>3)return;
    const artEl=host.querySelector('.living-phase-art');if(artEl)artEl.src=artUrl(phaseArt[i]);
    host.querySelectorAll('.living-phase-pips i').forEach((e,j)=>e.classList.toggle('is-current',i===j));
    // Use one illustrative subject per moment. Avoid animating the illustration
    // and its entire containing panel simultaneously (the old ghosting effect).
    // Image changes are direct so text and selection remain synchronous.
  }
  core.mount=function(el){
    coreMount(el);host=el.querySelector('.concept-living');if(!host)return;
    attachInspector(host.querySelector('.chart-shell-living'),trades[0]);
    reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;paintExplorer();updatePhase();
    host.addEventListener('click',ev=>{
      const trade=ev.target.closest('[data-recent-trade]');if(trade){
        const index=trade.dataset.recentTrade;
        const restore=document.activeElement===trade;
        host.querySelector(`[data-trade="${index}"]`)?.click();
        if(restore)host.querySelector(`[data-recent-trade="${index}"]`)?.focus({preventScroll:true});
        return;
      }
      const module=ev.target.closest('[data-explorer-area]');if(module){moduleIndex=Number(module.dataset.explorerArea);featureIndex=0;paintExplorer();return;}
      const feature=ev.target.closest('[data-explorer-feature]');if(feature){featureIndex=Number(feature.dataset.explorerFeature);paintExplorer();return;}
      const story=ev.target.closest('[data-story-step]');if(story){paintStory(Number(story.dataset.storyStep));return;}

    });
    host.querySelector('[data-explorer-search]')?.addEventListener('input',ev=>{
      const query=ev.target.value.trim().toLocaleLowerCase();let count=0;
      host.querySelectorAll('[data-explorer-area]').forEach(el=>{const item=catalog[Number(el.dataset.explorerArea)];const hit=item[0].toLowerCase().includes(query)||item[2].toLowerCase().includes(query)||item[3].some(f=>f[0].toLowerCase().includes(query));el.hidden=!hit;if(hit)count++;});
      const countText=host.querySelector('[data-explorer-count]');if(countText)countText.textContent=count+' matching workspace areas';
    });
    phaseObserver?.disconnect();const watched=host.querySelector('[data-living-step-number]');if(watched){phaseObserver=new MutationObserver(updatePhase);phaseObserver.observe(watched,{childList:true,subtree:true,characterData:true});}
  };
  core.tradeChanged=function(i,examples){coreTrade(i,examples);trades=examples;swapChart(i);};
  window.YMFXConcept06Review={catalog,stories};
})();