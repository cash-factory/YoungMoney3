/* YM-FX 06.12: interactive, illustrative Connector product story. */
(() => {
  'use strict';
  const core=window.YMFXConcept06;if(!core)return;
  const stages=[
    {name:'Discover',tag:'01 / DISCOVER',title:'Start with your trading account.',lead:'Choose the terminal and account you want to monitor. YM-FX keeps the source of each record clearly identified.',detail:'Broker and server selection are part of account setup. This illustration does not sign in to a broker.',chips:['Broker / server','Account identity','Choose monitoring'],focus:'source'},
    {name:'Connect',tag:'02 / CONNECT',title:'One local link. No guesswork.',lead:'The Windows Connector works alongside MetaTrader and links the selected terminal to your YM-FX workspace.',detail:'The Connector captures account evidence; this showcase does not place or manage trades.',chips:['Windows Connector','Terminal status','Explicit account selection'],focus:'engine'},
    {name:'Capture',tag:'03 / PRESERVE',title:'The record stays the record.',lead:'Trade fills, order identifiers, timestamps and observed protection changes are preserved as source evidence rather than rewritten to fit a later story.',detail:'Actual captured fields depend on what the broker and terminal make available.',chips:['Broker fills','Original risk','Position lifecycle'],focus:'evidence'},
    {name:'Understand',tag:'04 / UNDERSTAND',title:'Add the thinking behind the execution.',lead:'Journal entries, setup rules and reflections can sit beside the captured record while remaining separate from immutable broker events.',detail:'Patterns become hypotheses for review, not automatic claims of trading skill.',chips:['Decision context','Journal links','Review patterns'],focus:'evidence'},
    {name:'Reconnect',tag:'05 / RECOVER',title:'A gap need not erase the story.',lead:'After connection returns, YM-FX can reconcile available account history, identify missing events and continue monitoring selected accounts.',detail:'Recovery requires a working connection and available broker history. A PC cannot capture while it is offline.',chips:['Resume monitoring','History reconciliation','Multiple accounts'],focus:'recovery'}
  ];
  // Five actual interactive glass objects: not baked into one decorative image.
  // They represent product concepts, not a live terminal or authenticated account.
  function scene(){
    const cards=[
      {
        eyebrow:'SOURCE / 01',name:'MetaTrader',subtitle:'Choose the source',
        graphic:[
          '<span class="connector-orbit-miniwindow">',
            '<span class="connector-orbit-minihead"><i></i><span>TERMINAL DISCOVERY</span><span>↗</span></span>',
            '<span class="connector-orbit-field"><small>BROKER / SERVER</small><b>Find your broker</b><span>⌄</span></span>',
            '<span class="connector-orbit-field"><small>ACCOUNT</small><b>Choose what to monitor</b><span>○</span></span>',
            '<span class="connector-orbit-hint"><span class="connector-orbit-dot"></span> Windows terminal / local</span>',
          '</span>'
        ].join(''),
        bottom:'01 / SELECT ACCOUNT'
      },
      {
        eyebrow:'LOCAL BRIDGE / 02',name:'YM-FX Connector',subtitle:'Link the terminal',
        graphic:[
          '<span class="connector-orbit-shield">',
            '<svg viewBox="0 0 96 96" fill="none" aria-hidden="true"><path d="M48 7 79 20v27c0 21-11 34-31 43-20-9-31-22-31-43V20z" stroke="currentColor" stroke-width="2"/><path d="M31 48h34M48 31v34" stroke="currentColor" stroke-width="2"/></svg>',
          '</span>',
          '<span class="connector-orbit-link-state"><span class="connector-orbit-dot"></span><b>Terminal → Local link</b></span>',
          '<span class="connector-orbit-signals"><span>Capture-only</span><span>Account-scoped</span></span>'
        ].join(''),
        bottom:'02 / WINDOWS CONNECTOR'
      },
      {
        eyebrow:'BROKER EVIDENCE / 03',name:'Preserve the facts',subtitle:'Keep the original sequence',
        graphic:[
          '<span class="connector-orbit-lifecycle">',
            '<span><i></i><span>Opening fill</span><small>RECORDED</small></span>',
            '<span><i></i><span>First observed stop</span><small>BASELINE</small></span>',
            '<span><i></i><span>Later SL / TP edits</span><small>SEPARATE</small></span>',
            '<span><i></i><span>Close & fees</span><small>HISTORY</small></span>',
          '</span>'
        ].join(''),
        bottom:'03 / NO SILENT REWRITES'
      },
      {
        eyebrow:'YM-FX JOURNAL / 04',name:'Give it context',subtitle:'Connect facts with decisions',
        graphic:[
          '<span class="connector-orbit-journal">',
            '<span><small>DECISION RECORD</small><b>Before the outcome</b></span>',
            '<span>Setup, planned risk and trade idea stay beside the execution record.</span>',
            '<span class="connector-orbit-tag-row"><span>PLAN</span><span>TRADE LINK</span><span>REVIEW</span></span>',
          '</span>'
        ].join(''),
        bottom:'04 / TRADE → REFLECTION'
      },
      {
        eyebrow:'CONTINUITY / 05',name:'Reconnect & reconcile',subtitle:'Recover the available history',
        graphic:[
          '<span class="connector-orbit-accounts">',
            '<span><i class="connector-orbit-dot"></i><span>Account A</span><small>MONITOR</small></span>',
            '<span><i class="connector-orbit-dot"></i><span>Account B</span><small>MONITOR</small></span>',
          '</span>',
          '<span class="connector-orbit-recovery-flow"><span>OFFLINE</span><b>↻</b><span>RECONNECT</span><b>→</b><span>RECONCILE</span></span>',
          '<span class="connector-orbit-recovery-note">Available broker history fills gaps after reconnection.</span>'
        ].join(''),
        bottom:'05 / HISTORY WHEN AVAILABLE'
      }
    ];
    const cardsHTML=cards.map((c,i)=>{
      const slot=i>2?i-5:i;
      return [
        '<button type="button" class="connector-orbit-card connector-glass" data-connector-card="'+i+'" data-slot="'+slot+'" aria-pressed="'+(i===0)+'" aria-label="Focus on '+c.name+', step '+(i+1)+'">',
          '<span class="connector-orbit-surface">',
            '<span class="connector-orbit-card-head"><span class="connector-orbit-card-mark">YM / FX</span><span>'+c.eyebrow+'</span></span>',
            '<span class="connector-orbit-card-body"><span class="connector-orbit-card-subtitle">'+c.subtitle+'</span><strong>'+c.name+'</strong>'+c.graphic+'</span>',
            '<span class="connector-orbit-card-foot"><span>'+c.bottom+'</span><span class="connector-orbit-chevron">↗</span></span>',
          '</span>',
        '</button>'
      ].join('');
    }).join('');
    // The path is always illustrative: animated pulses represent the
    // conceptual flow, not real-time trading or guaranteed synchronization.
    return [
      '<div class="connector-stage-scene connector-orbit-scene" role="group" aria-label="Five rotating interactive frosted-glass cards explaining the YM-FX Connector">',
        '<div class="connector-orbit-stage-light" aria-hidden="true"></div>',
        '<svg class="connector-orbit-network" viewBox="0 0 1440 660" preserveAspectRatio="none" aria-hidden="true">',
          '<defs><linearGradient id="connector-orbit-beam" x1="0" x2="1"><stop stop-color="#6e1a34" stop-opacity=".10"/><stop offset=".35" stop-color="#e83c62"/><stop offset=".7" stop-color="#ff7a91"/><stop offset="1" stop-color="#75223c" stop-opacity=".09"/></linearGradient><filter id="connector-orbit-glow"><feGaussianBlur stdDeviation="7"/></filter></defs>',
          '<path class="connector-orbit-path" d="M35 346 C220 188 305 465 490 327 S820 235 995 327 S1200 443 1405 319"/>',
          '<path class="connector-orbit-glow" d="M35 346 C220 188 305 465 490 327 S820 235 995 327 S1200 443 1405 319"/>',
          '<path class="connector-orbit-progress" pathLength="100" d="M35 346 C220 188 305 465 490 327 S820 235 995 327 S1200 443 1405 319"/>',
          '<path class="connector-orbit-current" d="M35 346 C220 188 305 465 490 327 S820 235 995 327 S1200 443 1405 319"/>',
          '<path class="connector-orbit-lower" d="M135 496 C392 608 999 604 1296 493"/>',
          '<circle class="connector-orbit-particle" r="5"><animateMotion dur="7.2s" repeatCount="indefinite" path="M35 346 C220 188 305 465 490 327 S820 235 995 327 S1200 443 1405 319"/></circle>',
          '<circle class="connector-orbit-particle connector-orbit-particle-soft" r="3"><animateMotion dur="7.2s" begin="-3.4s" repeatCount="indefinite" path="M35 346 C220 188 305 465 490 327 S820 235 995 327 S1200 443 1405 319"/></circle>',
        '</svg>',
        '<div class="connector-orbit-perspective" data-connector-deck>',cardsHTML,'</div>',
        '<span class="connector-orbit-hint" aria-hidden="true">SELECT A CARD TO FOLLOW THE SIGNAL</span>',
        '<div class="connector-scene-bottom"><span>CONCEPTUAL DATA FLOW · NO LIVE BROKER DATA</span><span data-connector-scene-status>01 / DISCOVER</span></div>',
      '</div>'
    ].join('');
  }
  function markup(){
    const steps=stages.map((s,i)=>'<button type="button" class="connector-step'+(i?'':' is-active')+'" data-connector-stage="'+i+'" aria-pressed="'+(!i)+'" aria-label="Show connector step '+(i+1)+': '+s.name+'"><span class="connector-step-id">0'+(i+1)+'</span><span class="connector-step-name">'+s.name+'</span><span class="connector-step-track" aria-hidden="true"><i></i></span></button>').join('');
    return [
      '<section id="connector" class="living-connector" data-connector-focus="source" aria-labelledby="connector-title">',
        '<div class="connector-ambient" aria-hidden="true"></div>',
        '<div class="connector-heading"><span class="living-section-id">03 &nbsp; / &nbsp; THE CONNECTOR</span>',
          '<div class="connector-heading-grid"><h2 id="connector-title">From terminal.<br><em>To the whole story.</em></h2><p>A quiet link between the market and your process. See how the Windows Connector turns available broker evidence into a more complete trading journal.</p></div>',
        '</div>',
        '<div class="connector-story">',scene(),
          '<aside class="connector-narrative connector-glass" aria-live="polite" aria-atomic="true">',
            '<div class="connector-narrative-top"><span>THE LINK / EXPLAINED</span><span data-connector-count>01 / 05</span></div>',
            '<div class="connector-narrative-body"><span class="connector-eyebrow" data-connector-tag>01 / DISCOVER</span><h3 data-connector-title>'+stages[0].title+'</h3><p data-connector-lead>'+stages[0].lead+'</p><div class="connector-points" data-connector-points>'+stages[0].chips.map(x=>'<span>'+x+'</span>').join('')+'</div></div>',
            '<p class="connector-narrative-note" data-connector-detail>'+stages[0].detail+'</p>',
            '<div class="connector-actions"><button type="button" data-connector-next>Next: Connect <span aria-hidden="true">→</span></button><a href="#platform">Explore the workspace ↗</a></div>',
          '</aside>',
        '</div>',
        '<div class="connector-navigation" role="group" aria-label="Connector illustrated walkthrough stages">'+steps+'</div>',
        '<div class="connector-foot"><p><strong>From account evidence to decision clarity.</strong> A demonstration of the workflow, not a live account connection or an execution service.</p><button type="button" data-connector-play aria-pressed="false"><span data-connector-play-icon>Ⅱ</span> <span data-connector-play-label>Pause walkthrough</span></button></div>',
      '</section>'
    ].join('');
  }
  const originalRender=core.render.bind(core);
  core.render=function(ctx){
    const template=document.createElement('template');template.innerHTML=originalRender(ctx);
    const root=template.content.querySelector('.concept-living');
    root?.querySelector('#method')?.insertAdjacentHTML('afterend',markup());
    for(const [selector,value] of [['.living-evidence .living-section-id','04 / WHY IT MATTERS'],['.living-platform .living-section-id','05 / INSIDE YM-FX'],['.living-outro .living-section-id','06 / THE REASON']]){
      const label=root?.querySelector(selector);if(label)label.textContent=value;
    }
    return template.innerHTML;
  };
  let cleanup=()=>{};
  const originalMount=core.mount.bind(core);
  core.mount=function(el){
    cleanup();originalMount(el);
    const section=el.querySelector('.concept-living .living-connector');if(!section)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
    let active=0,enabled=!reduce,visible=false,hover=false,focus=false,timer=0,remaining=5500,deadline=0,played=false;
    const buttons=[...section.querySelectorAll('[data-connector-stage]')];
    const orbitCards=[...section.querySelectorAll('[data-connector-card]')];
    const setStep=i=>{
      active=(i+stages.length)%stages.length;const s=stages[active];
      section.dataset.connectorFocus=s.focus;section.dataset.connectorStep=String(active);
      section.style.setProperty('--connector-progress',String((active+1)*20));
      buttons.forEach((b,n)=>{b.classList.toggle('is-active',n===active);b.setAttribute('aria-pressed',String(n===active));});
      // Relative orbital positions keep the active story in front. The
      // other four remain physical, independently floating glass objects.
      orbitCards.forEach((card,n)=>{
        const distance=(n-active+stages.length)%stages.length;
        const slot=distance>2?distance-stages.length:distance;
        card.dataset.slot=String(slot);
        card.setAttribute('aria-pressed',String(n===active));
        card.tabIndex=Math.abs(slot)>1?-1:0;
      });
      const values={'[data-connector-count]':String(active+1).padStart(2,'0')+' / 05','[data-connector-tag]':s.tag,'[data-connector-title]':s.title,'[data-connector-lead]':s.lead,'[data-connector-detail]':s.detail,'[data-connector-scene-status]':s.tag};
      for(const [sel,val] of Object.entries(values)){const node=section.querySelector(sel);if(node)node.textContent=val;}
      const chips=section.querySelector('[data-connector-points]');
      if(chips)chips.replaceChildren(...s.chips.map(label=>{const span=document.createElement('span');span.textContent=label;return span;}));
      const next=section.querySelector('[data-connector-next]');
      if(next)next.innerHTML=active===stages.length-1?'Replay: Discover <span aria-hidden="true">↻</span>':'Next: '+stages[active+1].name+' <span aria-hidden="true">→</span>';
    };
    const syncButton=()=>{
      const b=section.querySelector('[data-connector-play]');if(!b)return;
      b.setAttribute('aria-pressed',String(enabled));
      section.querySelector('[data-connector-play-label]').textContent=enabled?'Pause walkthrough':'Play walkthrough';
      section.querySelector('[data-connector-play-icon]').textContent=enabled?'Ⅱ':'▶';
    };
    const stop=()=>{if(timer){remaining=Math.max(950,deadline-performance.now());clearTimeout(timer);timer=0;}section.classList.remove('connector-running');};
    const schedule=(reset=false)=>{
      stop();if(reset)remaining=5500;syncButton();
      if(!(enabled&&visible&&!hover&&!focus&&!document.hidden))return;
      section.classList.add('connector-running');deadline=performance.now()+remaining;
      timer=setTimeout(()=>{
        timer=0;remaining=5500;
        if(active===stages.length-1){enabled=false;played=true;syncButton();section.classList.remove('connector-running');return;}
        setStep(active+1);schedule(true);
      },remaining);
    };
    const manual=i=>{enabled=false;played=true;setStep(i);schedule(true);};
    const click=e=>{
      const card=e.target.closest('[data-connector-card]');
      if(card){manual(Number(card.dataset.connectorCard));return;}
      const tab=e.target.closest('[data-connector-stage]');if(tab){manual(Number(tab.dataset.connectorStage));return;}
      if(e.target.closest('[data-connector-next]')){manual(active+1);return;}
      if(e.target.closest('[data-connector-play]')){enabled=!enabled;if(enabled&&played&&active===stages.length-1)setStep(0);schedule(true);}
    };
    const pointerOver=e=>{
      const tab=e.target.closest('[data-connector-stage]'),
        card=e.target.closest('[data-connector-card]'),
        narrative=e.target.closest('.connector-narrative');
      if(!tab&&!card&&!narrative)return;
      // A hover freezes the card motion, so moving a pointer across the
      // floating stack never creates a feedback loop of card rotations.
      if(tab&&!tab.contains(e.relatedTarget)){setStep(Number(tab.dataset.connectorStage));remaining=5500;}
      hover=true;stop();syncButton();
    };
    const pointerOut=e=>{
      const target=e.target.closest('[data-connector-stage],[data-connector-card],.connector-narrative');
      if(!target||target.contains(e.relatedTarget))return;
      hover=Boolean(e.relatedTarget?.closest?.('[data-connector-stage],[data-connector-card],.connector-narrative'));
      if(!hover)schedule();
    };
    const focusSelector='[data-connector-stage],[data-connector-card],.connector-narrative,[data-connector-play]';
    const focusIn=e=>{if(e.target.closest(focusSelector)){focus=true;stop();}};
    const focusOut=e=>{if(!e.relatedTarget?.closest?.(focusSelector)){focus=false;schedule();}};
    const orbitKeys=e=>{
      if(!e.target.closest('[data-connector-card]'))return;
      const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if(!delta&&!['Home','End'].includes(e.key))return;
      e.preventDefault();
      manual(e.key==='Home'?0:e.key==='End'?stages.length-1:active+delta);
      orbitCards[active]?.focus();
    };
    const visibility=()=>{if(document.hidden)stop();else schedule();};
    section.addEventListener('click',click);
    if(fine){section.addEventListener('pointerover',pointerOver);section.addEventListener('pointerout',pointerOut);}
    section.addEventListener('focusin',focusIn);section.addEventListener('focusout',focusOut);
    section.addEventListener('keydown',orbitKeys);
    document.addEventListener('visibilitychange',visibility);
    let observer=null;
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(entries=>{
        visible=Boolean(entries[0]?.isIntersecting&&entries[0].intersectionRatio>=.35);
        section.classList.toggle('connector-visible',visible);schedule();
      },{threshold:[0,.2,.35,.55]});
      observer.observe(section.querySelector('.connector-story')||section);
    }else{visible=true;section.classList.add('connector-visible');schedule();}
    const scroll=()=>{if(reduce)return;const b=section.getBoundingClientRect(),h=innerHeight||1;
      section.style.setProperty('--connector-depth',(Math.max(-1,Math.min(1,(b.top+b.height*.48-h*.5)/h))*-9).toFixed(2)+'px');
    };
    addEventListener('scroll',scroll,{passive:true});scroll();
    setStep(0);syncButton();
    cleanup=()=>{
      stop();observer?.disconnect();document.removeEventListener('visibilitychange',visibility);
      removeEventListener('scroll',scroll);section.removeEventListener('click',click);
      section.removeEventListener('pointerover',pointerOver);section.removeEventListener('pointerout',pointerOut);
      section.removeEventListener('focusin',focusIn);section.removeEventListener('focusout',focusOut);
      section.removeEventListener('keydown',orbitKeys);
    };
  };
})();