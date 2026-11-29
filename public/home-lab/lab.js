/* YM-FX Home Lab — six intentionally different public landing-page studies.
   Scenarios are entirely illustrative. No broker data, live prices or results. */
(() => {
  'use strict';
  const root = document.getElementById('concept-root');
  const switcher = document.getElementById('lab-switcher');
  const bottom = document.getElementById('lab-bottom');
  const params = new URLSearchParams(location.search);
  const concepts = [
    {id:'01',slug:'obsidian',name:'Obsidian Exchange',tag:'The editorial terminal',idea:'A confident, signature-dark brand world with a precise trade narrative.',direction:'DISCIPLINE, WITHOUT THE DRAMA',label:'The crafted terminal'},
    {id:'02',slug:'folio',name:'The Folio',tag:'The financial publication',idea:'A quiet, premium editorial homepage that lets typography do the heavy lifting.',direction:'THE ART OF REVIEW',label:'The minimal editorial'},
    {id:'03',slug:'kinetic',name:'Kinetic Desk',tag:'The immersive workspace',idea:'An immersive market-stage layout built around the chart and the decision.',direction:'SEE THE DECISION',label:'The immersive chart'},
    {id:'04',slug:'atelier',name:'The Practice Atelier',tag:'The reflective journal',idea:'A thoughtful human-centered approach where the trading record feels personal.',direction:'THE HUMAN SIDE OF TRADING',label:'The reflective studio'},
    {id:'05',slug:'command',name:'Command / One',tag:'The executive platform',idea:'A structured, institutional-grade product story with evidence front and center.',direction:'DECISIONS, MADE VISIBLE',label:'The executive platform'},
    {id:'06',slug:'continuum',name:'The Living Desk',tag:'The origin, evolved',idea:'The original YM-FX spirit restructured into a kinetic, journal-first trading experience.',direction:'EVERY TRADE HAS A LESSON',label:'The interactive original'},
    {id:'07',slug:'signature',name:'OpenAI Signature',tag:'The decision worksheet',idea:'An independent YM-FX study of what a trader knew before the outcome.',direction:'THE DECISION WORKSHEET',label:'The cobalt worksheet'},
    {id:'08',slug:'classic',name:'YM-FX Classic',tag:'The original homepage',idea:'Revisit the original YoungMoney FX homepage and its interactive trading journal tour.'}
  ];
  const tradeExamples = [
    {id:'gold',symbol:'XAUUSD',name:'Gold',side:'LONG',direction:1,entry:2658.40,sl:2653.10,tp:2669.00,precision:2,step:.92,
      setup:'Pullback to a marked level',review:'Entry followed the plan. The journal links the entry, initial risk, and review note.',lesson:'The value of the record is the decision trail—not whether this example finishes green.',code:'01 / ENTRY LOGIC'},
    {id:'eur',symbol:'EURUSD',name:'Euro / US Dollar',side:'SHORT',direction:-1,entry:1.08640,sl:1.08840,tp:1.08240,precision:5,step:.00031,
      setup:'Rejection of a session high',review:'A planned short with the original stop recorded before the outcome was known.',lesson:'Review whether the trigger occurred as written, independently of the result.',code:'02 / RISK PRESERVED'},
    {id:'nas',symbol:'US100',name:'US Tech 100',side:'LONG',direction:1,entry:20460,sl:20410,tp:20560,precision:0,step:9.1,
      setup:'Structure break and retest',review:'The sample separates a setup hypothesis from actual execution evidence.',lesson:'A useful journal surfaces process deviations before building a story about performance.',code:'03 / REVIEW LOOP'}
  ];
  let selectedTrade = 0;
  const icon = (name, size=18) => {
    const paths = {
      arrow:'<path d="M4 12h16M13 5l7 7-7 7"/>',up:'<path d="M5 15L15 5M6 5h9v9"/>',spark:'<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>',
      activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
      book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
      target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
      chart:'<path d="M3 3v18h18"/><path d="m6 16 5-5 4 3 5-7"/>',
      pen:'<path d="m3 17 1 4 4-1L20 8l-5-5L3 17Z"/><path d="m13 5 5 5"/>',
      check:'<path d="m4 12 5 5L20 6"/>',play:'<path d="m8 5 11 7-11 7V5Z"/>',
      eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
      clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
      layers:'<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>'
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.arrow}</svg>`;
  };
  const logo = () => '<span class="ym-mark" aria-hidden="true">Y<span>M</span><i>.</i></span><span class="ym-wordmark">YOUNGMONEY <strong>FX</strong></span>';
  const btn = (label, type='primary', href='/') => `<a class="action action-${type}" href="${href}">${label}<span aria-hidden="true">${icon('arrow',16)}</span></a>`;
  const sampleRibbon = () => {const words=['PROCESS','PRECISION','DISCIPLINE','CONSISTENCY','GROWTH'];const group=words.map(w=>`<span>${w}</span>`).join('<i aria-hidden="true">✳</i>');return `<div class="signature-ribbon" aria-label="Process, Precision, Discipline, Consistency, Growth"><div class="ribbon-motion"><div class="ribbon-sequence">${group}</div><div class="ribbon-sequence" aria-hidden="true">${group}</div></div></div>`};
  const siteNav = (right='VIEW THE PROCESS')=>`<header class="site-nav"><a class="site-logo" href="./" aria-label="YoungMoney FX Home Lab">${logo()}</a><nav class="site-links" aria-label="Page sections"><a href="#platform">Platform</a><a href="#method">The method</a><a href="#why">Why YM</a></nav><div class="site-nav-right"><span class="nav-tag">${right}</span><a class="nav-cta" href="/">Enter YM-FX ${icon('up',14)}</a></div></header>`;
  const tradePicker = () => `<div class="trade-picker" role="group" aria-label="Choose illustrative trade"><span class="trade-picker-label">EXPLORE A TRADE</span>${tradeExamples.map((x,i)=>`<button type="button" class="trade-pick ${i===selectedTrade?'is-active':''}" data-trade="${i}" aria-pressed="${i===selectedTrade}"><span class="trade-pick-symbol">${x.symbol}</span><small>${x.side}</small></button>`).join('')}</div>`;
  const formatPrice = (n,p)=>n.toFixed(p);
  function chartSVG(t){
    const W=940,H=380,left=50,right=825,top=20,bottom=326,n=34;
    const mid=t.entry;let candles=[];
    for(let i=0;i<n;i++){
      const wave=Math.sin(i*.61)*1.45+Math.sin(i*1.48)*.65 + Math.cos(i*.18)*1.10;
      const drift=(i-17)*.13*t.direction;
      const center=mid+(wave+drift)*t.step;
      const prev=mid+(Math.sin((i-.87)*.61)*1.45+Math.sin((i-.87)*1.48)*.65+Math.cos((i-.87)*.18)*1.10+(i-18)*.13*t.direction)*t.step;
      const o=prev+Math.sin(i*1.2)*t.step*.25,c=center+Math.cos(i*.83)*t.step*.14;
      const h=Math.max(o,c)+(.2+.25*Math.abs(Math.sin(i*.9)))*t.step;
      const l=Math.min(o,c)-(.18+.36*Math.abs(Math.cos(i*.67)))*t.step;
      candles.push({o,c,h,l});
    }
    const vals=[t.sl,t.tp,...candles.flatMap(x=>[x.h,x.l])],min=Math.min(...vals)-t.step*.6,max=Math.max(...vals)+t.step*.7;
    const y=v=>top+(max-v)/(max-min)*(bottom-top),cx=i=>left+14+i*(right-left-28)/n;
    const grid=Array.from({length:6},(_,i)=>{const yy=top+i*(bottom-top)/5;return `<path d="M${left} ${yy.toFixed(1)}H${right}" class="chart-grid-line"/><text x="${right+12}" y="${(yy+3).toFixed(1)}" class="axis-text">${formatPrice(max-(max-min)*i/5,t.precision)}</text>`}).join('');
    const vertical=Array.from({length:8},(_,i)=>`<path d="M${left+i*(right-left)/7} ${top}V${bottom}" class="chart-grid-line chart-grid-vertical"/>`).join('');
    const candlesSVG=candles.map((d,i)=>{const x=cx(i),up=d.c>=d.o,bodyTop=Math.min(y(d.o),y(d.c)),height=Math.max(2,Math.abs(y(d.o)-y(d.c)));return `<g class="candle ${up?'candle-up':'candle-down'}"><path d="M${x.toFixed(2)} ${y(d.h).toFixed(2)}V${y(d.l).toFixed(2)}"/><rect x="${(x-5.2).toFixed(2)}" y="${bodyTop.toFixed(2)}" width="10.4" height="${height.toFixed(2)}" rx="1"/></g>`}).join('');
    const levels=[{v:t.tp,name:'TARGET',cls:'take'},{v:t.entry,name:'ENTRY',cls:'entry'},{v:t.sl,name:'STOP',cls:'stop'}];
    const lines=levels.map(v=>`<g class="level level-${v.cls}"><path d="M${left} ${y(v.v).toFixed(2)}H${right}" stroke-dasharray="${v.cls==='entry'?'3 6':'6 7'}"/><rect x="${right-4}" y="${(y(v.v)-13).toFixed(1)}" width="105" height="26" rx="4"/><text x="${right+7}" y="${(y(v.v)+4).toFixed(1)}">${v.name} ${formatPrice(v.v,t.precision)}</text></g>`).join('');
    const profitTop=Math.min(y(t.entry),y(t.tp)),profitH=Math.abs(y(t.entry)-y(t.tp)),lossTop=Math.min(y(t.entry),y(t.sl)),lossH=Math.abs(y(t.entry)-y(t.sl));
    const entryX=cx(18),entryY=y(t.entry);
    return `<svg class="market-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustrative ${t.symbol} ${t.side.toLowerCase()} candlestick scenario. Entry ${formatPrice(t.entry,t.precision)}, initial stop ${formatPrice(t.sl,t.precision)}, target ${formatPrice(t.tp,t.precision)}. No live prices."><title>Example ${t.symbol} trade with entry, original stop and planned target</title><desc>Decorative illustrative candles and a planned trade. This is not market data or financial advice.</desc><rect x="${left}" y="${profitTop.toFixed(1)}" width="${right-left}" height="${profitH.toFixed(1)}" class="zone-profit"/><rect x="${left}" y="${lossTop.toFixed(1)}" width="${right-left}" height="${lossH.toFixed(1)}" class="zone-risk"/>${grid}${vertical}${candlesSVG}${lines}<circle cx="${entryX}" cy="${entryY.toFixed(1)}" r="6" class="entry-dot"/><circle cx="${entryX}" cy="${entryY.toFixed(1)}" r="13" class="entry-ring"/><g class="axis-days"><text x="${left}" y="${bottom+30}">SESSION OPEN</text><text x="${(left+right)/2}" y="${bottom+30}">EXECUTION WINDOW</text><text x="${right-6}" y="${bottom+30}" text-anchor="end">SESSION CLOSE</text></g></svg>`;
  }
  function chartCard(layout='default'){
    const t=tradeExamples[selectedTrade];return `<div class="chart-shell chart-shell-${layout}" data-chart-shell>
      <div class="chart-toolbar"><div class="chart-toolbar-title"><span class="chart-led"></span><span class="chart-overline">TRADE REPLAY / SAMPLE ${String(selectedTrade+1).padStart(2,'0')}</span></div><span class="chart-timeframe">15M&nbsp;&nbsp;/&nbsp;&nbsp; DEMO RECORD</span></div>
      ${tradePicker()}
      <div class="chart-visual"><div class="chart-watermark">YM / FX <small>STUDY, NOT SIGNALS</small></div>${chartSVG(t)}</div>
      <div class="chart-detail-row"><div><span class="chart-detail-label">PLANNED ENTRY</span><strong>${formatPrice(t.entry,t.precision)}</strong></div><div><span class="chart-detail-label">ORIGINAL STOP</span><strong>${formatPrice(t.sl,t.precision)}</strong></div><div><span class="chart-detail-label">PLANNED TARGET</span><strong>${formatPrice(t.tp,t.precision)}</strong></div><div><span class="chart-detail-label">PLANNED R:R</span><strong>1 : 2</strong></div></div>
      <div class="chart-note"><span class="note-marker">${icon('pen',15)}</span><div><strong>${t.setup}</strong><p>${t.review}</p></div><span class="chart-note-index">${t.code}</span></div>
      <p class="chart-disclaimer">Illustrative OHLC candles, levels and trade examples only · not actual account performance or live pricing</p>
    </div>`;
  }
  const benefits = [
    {n:'01',i:'chart',title:'Capture the execution',body:'Preserve broker evidence and the first observed protection level—without rewriting history.'},
    {n:'02',i:'book',title:'Understand the decision',body:'Keep the setup, context and reflection beside what actually happened.'},
    {n:'03',i:'target',title:'Refine what repeats',body:'Review behaviors over time, then test one deliberate improvement.'}
  ];
  const benefitsMarkup = (cls='benefit-grid')=>`<div class="${cls}">${benefits.map(b=>`<article class="benefit"><span class="benefit-number">${b.n} / ${icon(b.i,19)}</span><h3>${b.title}</h3><p>${b.body}</p></article>`).join('')}</div>`;
  const endCTA=(variant='')=>`<section id="why" class="last-word ${variant}"><div><span class="eyebrow">DISCIPLINE IS DOCUMENTED</span><h2>The work starts after the trade.</h2><p>A connected trading journal built around decisions, evidence and meaningful review—not profit promises.</p></div><a class="last-link" href="/">Visit the existing YM-FX platform ${icon('arrow',18)}</a></section>`;
  const siteFooter=()=>`<footer class="site-footer"><span>${logo()}</span><span>HOME PAGE DESIGN STUDY · SAMPLE CONTENT ONLY</span><a href="./">COMPARE ALL SIX ${icon('up',14)}</a></footer>`;
  function obsidian(){return `<article class="concept concept-obsidian" data-design="01">${siteNav('A TRADING PRACTICE')}${sampleRibbon()}<div class="obs-noise" aria-hidden="true"></div>
    <section class="obs-hero"><div class="obs-heading"><div class="hero-index"><span class="index-line"></span> THE DISCIPLINED TRADER'S WORKSPACE</div><h1>Trade the<br/><em>process.</em><br/>Not the noise.</h1><p class="hero-lead">Every setup has a story. Record the decision, preserve the execution, and turn experience into a clearer process.</p><div class="hero-actions">${btn('Enter the workspace')}${btn('See the process','outline','#method')}</div><div class="hero-micro"><span>${icon('shield',15)} Evidence-led journaling</span><span>${icon('activity',15)} Broker-linked context</span></div></div><div class="obs-visual"><div class="obs-visual-label">THE WORKSPACE / IN CONTEXT</div>${chartCard('obs')}<span class="obs-bottom-number">001 — RECORD. REVIEW. REPEAT.</span></div></section>
    <section id="platform" class="obs-statement"><div><span class="eyebrow">A BETTER QUESTION</span><h2>Not just <em>what</em> happened.<br/><strong>Why did it happen?</strong></h2></div><p>Outcomes are one piece of the story. YM-FX connects your plan, execution record and post-trade thinking so your next decision has context.</p></section>
    <section id="method" class="obs-method"><div class="section-head"><span class="eyebrow">THE PRACTICE / 01—03</span><h2>Three parts. One connected story.</h2></div>${benefitsMarkup()}</section>${endCTA()}${siteFooter()}</article>`;}
  function folio(){return `<article class="concept concept-folio" data-design="02">${siteNav('THE DISCIPLINE EDITION')}${sampleRibbon()}<section class="folio-intro"><div class="folio-topline"><span>YOUNGMONEY FX / THE PRACTICE OF TRADING</span><span>VOL. 01 &nbsp;&nbsp; / &nbsp;&nbsp; AN OPEN STUDY</span></div><div class="folio-hero-grid"><div><span class="folio-small-number">01 &nbsp;&nbsp; / &nbsp;&nbsp; PROCESS BEFORE PERFORMANCE</span><h1>Better trades<br/>begin with<br/><em>better questions.</em></h1></div><div class="folio-right"><figure class="folio-plate"><img src="./arts/story-intent.svg" width="320" height="172" alt="" /><figcaption>Fig. I &nbsp; / &nbsp; The written plan</figcaption></figure><p>Trade plans, execution records and reflections—beautifully connected, without the noise of another dashboard.</p>${btn('Explore the journal','dark','#platform')}<span class="folio-rule-text">DESIGNED TO MAKE YOU THINK CLEARLY</span></div></div><div class="folio-edition-line"><span>THE IDEA IS SIMPLE</span><span>READ THE PLAN &nbsp; / &nbsp; RECORD THE EXECUTION &nbsp; / &nbsp; REVIEW THE DECISION</span></div></section>
    <section id="platform" class="folio-chart-zone"><div class="folio-chart-intro"><span class="eyebrow">FIGURE 01 / A TRADE WITH CONTEXT</span><h2>Make the chart part of the record.</h2><p>Tap an example to see how a planned entry, original stop and review note can live together.</p></div>${chartCard('folio')}</section>
    <section id="method" class="folio-method"><span class="eyebrow">THREE EDITORIAL PRINCIPLES</span>${benefitsMarkup('folio-benefits')}</section>${endCTA('folio-end')}${siteFooter()}</article>`;}
  function kinetic(){return `<article class="concept concept-kinetic" data-design="03">${siteNav('BUILD YOUR EDGE')}${sampleRibbon()}<div class="kinetic-main"><aside class="kinetic-rail"><span>YM / FX</span><div class="vertical-label">THE RECORD IS THE EDGE</div><span>STUDY 03</span></aside><div class="kinetic-content"><section class="kinetic-hero"><div class="kinetic-head"><div class="hero-index"><span class="index-line"></span> INSIDE THE TRADER'S MINDSET</div><h1>Less noise.<br/><span>More signal.</span></h1><p>Stop collecting outcomes. Start understanding the decisions behind them.</p><div class="hero-actions">${btn('Open the platform')}${btn('Explore the trade','outline','#platform')}</div><div class="kinetic-sidenote">01 &nbsp;&nbsp; / &nbsp;&nbsp; PLAN<br/>02 &nbsp;&nbsp; / &nbsp;&nbsp; EXECUTE<br/>03 &nbsp;&nbsp; / &nbsp;&nbsp; LEARN</div></div><div class="kinetic-graph" id="platform"><div class="kinetic-stamp"><span>THE MARKET</span><strong>IN CONTEXT.</strong></div>${chartCard('kinetic')}</div></section><section class="kinetic-belief"><span>THE OPERATING SYSTEM</span><p>Capture the evidence.<br/><b>Challenge the habit.</b><br/>Improve the next decision.</p></section><section id="method" class="kinetic-method">${benefitsMarkup()}</section>${endCTA('kinetic-end')}${siteFooter()}</div></div></article>`;}
  function atelier(){return `<article class="concept concept-atelier" data-design="04">${siteNav('A HOME FOR BETTER DECISIONS')}${sampleRibbon()}<section class="atelier-hero"><div class="atelier-left"><span class="atelier-kicker"><span class="tiny-star">✳</span> THE WORK THAT MAKES A TRADER</span><h1>Make space<br/>for the <em>why.</em></h1><p>The chart shows the market. Your journal shows the person making the decision. A thoughtful workspace for connecting both.</p><div class="hero-actions">${btn('Start with your process','dark')}${btn('See an example','outline','#platform')}</div><div class="atelier-quote"><span class="quote-sigil">“</span><p>Better judgment starts with being able to look back without rewriting the story.</p></div></div><div class="atelier-right"><div class="atelier-floating-note"><div class="note-top">FIELD NOTE / <b>001</b></div><h2>Plan.<br/>Trade.<br/><i>Reflect.</i></h2><div class="handline"></div><span class="note-bottom">What would invalidate my entry?</span></div><div class="atelier-mini-chart"><span class="eyebrow">BEHIND EVERY DECISION</span><svg viewBox="0 0 300 110" aria-hidden="true"><path d="M0 75H300M0 41H300" stroke="currentColor" opacity=".12" stroke-dasharray="3 5"/><path d="M6 91C38 90 59 62 82 75S137 90 159 52S210 65 236 34S276 27 298 8" stroke="currentColor" fill="none" stroke-width="2.4"/><circle cx="236" cy="34" r="6" fill="currentColor" /></svg></div></div></section>
    <section id="platform" class="atelier-record"><div class="atelier-section-heading"><div><span class="eyebrow">FROM THE PAGE TO THE PRACTICE</span><h2>Evidence meets reflection.</h2></div><p>Not another performance promise—just a more useful way to understand what you did and why.</p></div>${chartCard('atelier')}</section>
    <section id="method" class="atelier-process"><div><span class="eyebrow">THE ROUTINE</span><h2>Small observations.<br/><em>Lasting clarity.</em></h2></div>${benefitsMarkup()}</section>${endCTA('atelier-end')}${siteFooter()}</article>`;}
  function command(){return `<article class="concept concept-command" data-design="05">${siteNav('TRADING INTELLIGENCE / A PRACTICE')}${sampleRibbon()}<section class="command-hero"><div class="command-hero-header"><div><span class="eyebrow"><span class="command-signal"></span> CONNECTED TRADING JOURNAL</span><h1>Every decision.<br/><span>Accounted for.</span></h1><p>The operating space between a trading plan and its execution. Designed to make review consistent, risk visible, and evidence easier to trust.</p><div class="hero-actions">${btn('Enter YM-FX')}${btn('Explore the platform','outline','#platform')}</div></div><aside class="command-summary"><div class="summary-top">TRADE AUDIT ${icon('shield',16)}</div><div class="summary-item"><span>01 / BEFORE</span><b>Record the thesis</b><small>Setup criteria · risk limits</small></div><div class="summary-item"><span>02 / DURING</span><b>Check the fill</b><small>Broker evidence · lifecycle</small></div><div class="summary-item"><span>03 / AFTER</span><b>Name the adjustment</b><small>Context · patterns · refinement</small></div></aside></div><div class="command-hero-bottom"><span>FINANCIAL DECISIONS / BEHAVIORAL CLARITY</span><span>RECORD → REVIEW → REFINE</span></div></section>
    <section id="platform" class="command-evidence"><div class="command-evidence-header"><div><span class="eyebrow">A WINDOW INTO THE RECORD</span><h2>Trading context. <em>Without guesswork.</em></h2></div><p>Illustrative lifecycle, with the planned levels and the reasoning recorded alongside.</p></div><div class="command-columns">${chartCard('command')}<aside class="command-guidance"><span class="eyebrow">EVIDENCE CHAIN</span><div class="guidance-step"><span>01</span><b>What was planned?</b><p>Entry conditions, risk, and intended outcome.</p></div><div class="guidance-step"><span>02</span><b>What was executed?</b><p>Broker-recorded activity and changes over the lifecycle.</p></div><div class="guidance-step"><span>03</span><b>What will change?</b><p>A review that proposes one improvement to test.</p></div><span class="guidance-bottom">MADE FOR PROCESS. NOT PREDICTIONS.</span></aside></div></section>
    <section id="method" class="command-method"><div><span class="eyebrow">FUNCTIONAL, NOT FLASHY</span><h2>One connected discipline.</h2></div>${benefitsMarkup()}</section>${endCTA('command-end')}${siteFooter()}</article>`;}
  function continuum(){return window.YMFXConcept06.render({logo,siteNav,sampleRibbon,chartCard,icon,tradeExamples});}
  function signature(){
    return `<article class="concept concept-signature" data-design="07">
      ${siteNav('YM-FX / RESEARCH EDITION')}
      <section class="signature-cover">
        <div class="signature-title"><span class="eyebrow">YM-FX / DECISION WORKSHEET</span>
          <h1>Before<br/>the fill<span>.</span></h1>
          <p>Keep the reason you entered. Revisit it when you know how the trade ended.</p>
          ${btn('Read the worksheet','outline','#method')}</div>
        <figure class="signature-print"><svg viewBox="0 0 400 320" role="img" aria-label="A rising price path crosses a planned entry line and returns to test it">
          <defs><pattern id="sheet-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" opacity=".25"/></pattern></defs>
          <rect width="400" height="320" fill="url(#sheet-grid)"/><path d="M0 170H400" stroke="currentColor" stroke-dasharray="5 6"/>
          <path d="M0 265L42 242 60 253 98 210 118 221 176 151 198 160 228 106 259 133 282 170 310 138 328 145 400 57" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
          <text x="9" y="160" fill="currentColor" font-family="monospace" font-size="12">Planned entry</text><circle cx="282" cy="170" r="13" fill="#2044b8" stroke="currentColor" stroke-width="3"/></svg>
          <figcaption><span>Plate 01 / Retest</span><span>Illustration</span></figcaption></figure>
      </section>
      <section id="method" class="signature-sheet"><div><span class="eyebrow">FIELD RECORD / 001</span><h2>The entry thesis</h2></div>
        <div class="signature-notes"><details open><summary>What was the setup?</summary><p>A break above a marked level, followed by a return to that level. The retest gives the entry a reason.</p></details>
        <details><summary>What would invalidate it?</summary><p>A sustained move below the marked level would contradict the original thesis.</p></details>
        <details><summary>What belongs in the review?</summary><p>Compare the planned trigger with the actual entry. Record one difference you can recognize next time.</p></details></div></section>
      <section id="platform" class="signature-record"><h2>Read a trade record</h2>${chartCard('signature')}</section>
      ${endCTA()}${siteFooter()}</article>`;
  }
  const builders={obsidian,folio,kinetic,atelier,command,continuum,signature};
  function thumb(c){return `<div class="concept-thumb thumb-${c.slug}" aria-hidden="true"><span class="thumb-nav"><i>YM<span>/</span></i><b></b></span><div class="thumb-content"><div class="thumb-title"><i></i><i></i><i></i></div><div class="thumb-chart"><div class="thumb-lines"></div><div class="thumb-bars"></div></div></div><span class="thumb-footer"><i></i><i></i><i></i></span></div>`;}
  function overview(){return `<div class="lab-intro"><div class="lab-intro-meta"><span>CREATIVE EXPLORATION / 2026</span><span>YM-FX &nbsp;—&nbsp; 08 HOME STUDIES</span></div><div class="lab-intro-hero"><div><span class="overview-kicker">EIGHT VISIONS. ONE PURPOSE.</span><h1>A home page<br/>worth <em>entering.</em></h1></div><div><p>Explore eight interpretations of the YM-FX journal, from an editorial terminal to an interactive decision worksheet.</p><div class="intro-footline">REAL NAVIGATION &nbsp; / &nbsp; RESPONSIVE &nbsp; / &nbsp; ILLUSTRATIVE DATA ONLY</div></div></div></div>
  <div class="concept-gallery" id="concept-gallery">${concepts.map(c=>`<a class="concept-choice" href="?concept=${c.id}" aria-label="Open design ${c.id}: ${c.name}">${thumb(c)}<div class="choice-caption"><span>STUDY ${c.id} <small>${c.tag}</small></span><b>${icon('up',19)}</b></div><h2>${c.name}</h2><p>${c.idea}</p></a>`).join('')}</div><section class="lab-explainer"><div class="eyebrow">HOW TO REVIEW</div><h2>Choose a direction.<br/><em>Judge the experience.</em></h2><p>Each concept has a deliberate typographic system, page structure and visual direction. Select the three illustrative trade tabs in studies 01–07 to test the chart. No existing YM-FX page has been replaced.</p><a href="?concept=01" class="lab-enter">START WITH STUDY 01 ${icon('arrow',18)}</a></section>`;}
  function render(){
    const wanted=params.get('concept'); const c=concepts.find(x=>x.id===wanted||x.slug===wanted);
    if(c?.slug==='classic'){
      location.replace('/?homepage=classic&from=home-lab');
      return;
    }
    document.body.dataset.active=c?.slug||'overview';
    document.title=c?`${c.name} — YM / FX Home Lab`:'Eight Home Page Concepts — YM / FX Home Lab';
    switcher.innerHTML=concepts.map(x=>`<a class="switch-chip ${c?.id===x.id?'is-current':''}" href="?concept=${x.id}" ${c?.id===x.id?'aria-current="page"':''}><span>${x.id}</span><strong>${x.name}</strong></a>`).join('');
    root.innerHTML=c?builders[c.slug]():overview();
    bottom.innerHTML=c?`<div class="lab-bottom-info"><span>DESIGN ${c.id} OF 08</span><strong>${c.name}</strong><small>${c.tag}</small></div><div class="lab-bottom-actions"><a href="./">All studies ${icon('layers',16)}</a><a href="?concept=${concepts[(concepts.indexOf(c)+1)%concepts.length].id}">Next concept ${icon('arrow',17)}</a></div>`:`<div class="lab-bottom-info"><span>YM / FX</span><strong>Eight studies. One journal.</strong><small>Independent design exploration · no changes to the existing homepage</small></div><div class="lab-bottom-actions"><a href="?concept=01">Start exploring ${icon('arrow',17)}</a></div>`;
    if(c){root.addEventListener('click',onTradeClick);if(c.slug==='continuum')window.YMFXConcept06.mount(root);}
  }
  function onTradeClick(e){const btn=e.target.closest('[data-trade]');if(!btn)return;const val=Number(btn.dataset.trade);if(!Number.isInteger(val)||val<0||val>=tradeExamples.length)return;selectedTrade=val;const shell=btn.closest('[data-chart-shell]');if(shell){const current=shell.className.match(/chart-shell-([\w-]+)/)?.[1]||'default';const temp=document.createElement('div');temp.innerHTML=chartCard(current);const next=temp.firstElementChild;const restoreFocus=document.activeElement===btn;shell.replaceWith(next);if(restoreFocus)next.querySelector(`[data-trade="${val}"]`)?.focus({preventScroll:true});if(document.body.dataset.active==='continuum')window.YMFXConcept06.tradeChanged(val,tradeExamples);}}
  render();
})();