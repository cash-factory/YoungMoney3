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
  function scene(){
    return [
    '<div class="connector-stage-scene" role="img" aria-label="Illustrative flow: MetaTrader terminal, local Connector, broker evidence and reconnection">',
      '<span class="connector-signal-orbit" aria-hidden="true"></span>',
      '<div class="connector-terminal connector-glass" aria-hidden="true">',
        '<div class="connector-glass-top"><span class="connector-window-dots"><i></i><i></i><i></i></span><span>TERMINAL / SOURCE</span></div>',
        '<span class="connector-terminal-kicker">01 / BROKER ACCOUNT</span><strong>MetaTrader 5</strong>',
        '<div class="connector-mini-line"><i></i><span>Terminal detected</span><b>↗</b></div>',
        '<div class="connector-mini-line"><i></i><span>Account selected</span><b>✓</b></div>',
        '<div class="connector-source-foot">WINDOWS · LOCAL TERMINAL</div>',
      '</div>',
      '<svg class="connector-link connector-link-a" viewBox="0 0 300 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 25C65 25 70 12 150 25S232 38 300 25" fill="none" stroke="currentColor" stroke-width="1.5"/><circle r="4" fill="currentColor"><animateMotion dur="4.8s" repeatCount="indefinite" path="M0 25C65 25 70 12 150 25S232 38 300 25"/></circle></svg>',
      '<div class="connector-engine connector-glass" aria-hidden="true">',
        '<div class="connector-glass-top"><span>YM / FX</span><span>WINDOWS CONNECTOR</span></div>',
        '<div class="connector-engine-emblem"><svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M40 7 67 17v22c0 16-9 27-27 34C22 66 13 55 13 39V17z"/><path d="M28 40h24M40 28v24"/></svg></div>',
        '<strong>The local bridge.</strong><p>Terminal → Evidence → YM-FX</p>',
        '<span class="connector-engine-state"><i></i> CAPTURE-ONLY ILLUSTRATION</span>',
      '</div>',
      '<svg class="connector-link connector-link-b" viewBox="0 0 300 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 25C60 9 115 40 170 25S246 22 300 25" fill="none" stroke="currentColor" stroke-width="1.5"/><circle r="4" fill="currentColor"><animateMotion dur="5.2s" repeatCount="indefinite" path="M0 25C60 9 115 40 170 25S246 22 300 25"/></circle></svg>',
      '<div class="connector-ledger connector-glass" aria-hidden="true">',
        '<div class="connector-glass-top"><span>WORKSPACE / EVIDENCE</span><span>▤</span></div>',
        '<strong>Every change has a history.</strong>',
        '<div class="connector-ledger-line"><i></i><span>Orders and fills</span><b>01</b></div>',
        '<div class="connector-ledger-line"><i></i><span>Initial protection</span><b>02</b></div>',
        '<div class="connector-ledger-line"><i></i><span>Later changes</span><b>03</b></div>',
        '<div class="connector-ledger-line"><i></i><span>Linked journal note</span><b>04</b></div>',
      '</div>',
      '<div class="connector-recovery connector-glass" aria-hidden="true"><span class="connector-recovery-icon">↻</span><span><b>CONTINUITY</b><small>Reconcile after reconnect</small></span><span class="connector-recovery-dots"><i></i><i></i><i></i></span></div>',
      '<div class="connector-scene-bottom"><span>ILLUSTRATIVE FLOW / NOT LIVE TERMINAL DATA</span><span data-connector-scene-status>01 / DISCOVER</span></div>',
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
    const setStep=i=>{
      active=(i+stages.length)%stages.length;const s=stages[active];
      section.dataset.connectorFocus=s.focus;section.dataset.connectorStep=String(active);
      buttons.forEach((b,n)=>{b.classList.toggle('is-active',n===active);b.setAttribute('aria-pressed',String(n===active));});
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
      const tab=e.target.closest('[data-connector-stage]');if(tab){manual(Number(tab.dataset.connectorStage));return;}
      if(e.target.closest('[data-connector-next]')){manual(active+1);return;}
      if(e.target.closest('[data-connector-play]')){enabled=!enabled;if(enabled&&played&&active===stages.length-1)setStep(0);schedule(true);}
    };
    const pointerOver=e=>{
      const tab=e.target.closest('[data-connector-stage]'),narrative=e.target.closest('.connector-narrative');
      if(!tab&&!narrative)return;
      if(tab&&!tab.contains(e.relatedTarget)){setStep(Number(tab.dataset.connectorStage));remaining=5500;}
      hover=true;stop();syncButton();
    };
    const pointerOut=e=>{
      const target=e.target.closest('[data-connector-stage],.connector-narrative');
      if(!target||target.contains(e.relatedTarget))return;
      hover=Boolean(e.relatedTarget?.closest?.('[data-connector-stage],.connector-narrative'));
      if(!hover)schedule();
    };
    const focusIn=e=>{if(e.target.closest('[data-connector-stage],.connector-narrative,[data-connector-play]')){focus=true;stop();}};
    const focusOut=e=>{if(!e.relatedTarget?.closest?.('[data-connector-stage],.connector-narrative,[data-connector-play]')){focus=false;schedule();}};
    const visibility=()=>{if(document.hidden)stop();else schedule();};
    section.addEventListener('click',click);
    if(fine){section.addEventListener('pointerover',pointerOver);section.addEventListener('pointerout',pointerOut);}
    section.addEventListener('focusin',focusIn);section.addEventListener('focusout',focusOut);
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
    };
  };
})();