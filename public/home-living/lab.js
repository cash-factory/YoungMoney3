/* YM-FX Living Desk homepage. Illustrative scenarios only. */
(() => {
  'use strict';
  const root = document.getElementById('concept-root');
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
  // This isolated homepage has no gallery or query-based design selection.
  document.body.dataset.active='continuum';
  root.innerHTML=window.YMFXConcept06.render({siteNav,chartCard,tradeExamples,icon});
  root.addEventListener('click',onTradeClick);
  window.YMFXConcept06.mount(root);

  function onTradeClick(event){
    const button=event.target.closest('[data-trade]');
    const shell=button?.closest('[data-chart-shell]');
    if(!shell)return;
    const index=Number(button.dataset.trade);
    if(!Number.isInteger(index)||!tradeExamples[index])return;
    selectedTrade=index;
    const restore=button===document.activeElement;
    const template=document.createElement('template');
    template.innerHTML=chartCard('living');
    const next=template.content.firstElementChild;
    shell.replaceWith(next);
    window.YMFXConcept06.tradeChanged(index,tradeExamples);
    if(restore)next.querySelector(`[data-trade="${index}"]`).focus({preventScroll:true});
  }
})();
