/* YM-FX Home 06.18 — The Evidence Bridge.
   Product-accurate, keyboard-operable markup. A separate, lazy WebGL module
   enhances this section; the HTML and signal diagram always stand alone. */
(() => {
  'use strict';
  const core=window.YMFXConcept06;
  if(!core) return;

  const chapters=[
    {
      label:'Select',
      overline:'01 / THE SOURCE',
      title:'Start with the account you choose.',
      source:'MetaTrader terminal · broker and account provenance',
      note:'The Windows Connector reads the selected terminal account. Broker, server and account identity stay associated with the resulting evidence.',
      evidence:['Selected terminal','Account provenance','Capture-only context'],
      station:'terminal'
    },
    {
      label:'Preserve',
      overline:'02 / THE RECORD',
      title:'Keep events in their original order.',
      source:'Broker fills · first observed protection · lifecycle',
      note:'Broker fills, order identifiers and available prices remain source records. The first observed protective stop and later modifications are distinguished.',
      evidence:['Opening and closing fills','Original-risk provenance','Observed changes'],
      station:'bridge'
    },
    {
      label:'Understand',
      overline:'03 / THE JOURNAL',
      title:'Put decisions next to the facts.',
      source:'YM-FX journal · setup and reflection',
      note:'A trade record can be linked to the plan, setup and review behind it. Trader-entered observations remain separate from broker-provided facts.',
      evidence:['Setup and planning','Trade-linked notes','Reviewable decisions'],
      station:'journal'
    },
    {
      label:'Recover',
      overline:'04 / THE CONTINUITY',
      title:'Reconnect without rewriting the past.',
      source:'Available broker history · gap reconciliation',
      note:'After reconnecting, YM-FX can reconcile records still available from the broker. Changes that were never observed may remain unknown.',
      evidence:['Reconnection','Missing fills where available','Unobserved changes flagged'],
      station:'recovery'
    }
  ];
  const html=(s)=>s.join('');
  function markup(){
    const buttons=chapters.map((chapter,i)=>[
      '<button class="bridge-chapter',i===0?' is-active':'','" data-bridge-chapter="',i,
      '" aria-pressed="',String(i===0),'" aria-controls="bridge-explanation" type="button">',
      '<span class="bridge-chapter-index">0',i+1,'</span>',
      '<span class="bridge-chapter-title">',chapter.label,'</span>',
      '<span class="bridge-chapter-rule" aria-hidden="true"><i></i></span></button>'
    ].join('')).join('');
    return html([
      '<section id="connector" class="living-connector bridge" data-stage="0" data-bridge-station="terminal" data-renderer="static" aria-labelledby="connector-title">',
      '<div class="bridge-mesh" aria-hidden="true"></div>',
      '<div class="bridge-wrap">',
        '<header class="bridge-heading">',
          '<div><span class="living-section-id">03 / THE CONNECTOR</span>',
            '<h2 id="connector-title">A trade is only<br>half the story.<br><em>Connect the rest.</em></h2></div>',
          '<div class="bridge-heading-aside">',
            '<span class="bridge-heading-symbol" aria-hidden="true">↗</span>',
            '<p>The local link between your MetaTrader terminal and a journal that understands the difference between what happened and why.</p>',
            '<span class="bridge-eyebrow">WINDOWS CONNECTOR / EVIDENCE, NOT SIGNALS</span>',
          '</div>',
        '</header>',
        '<div class="bridge-stage" role="group" aria-label="Illustrative terminal-to-journal evidence bridge">',
          '<div class="bridge-world" data-bridge-world aria-hidden="true">',
            '<div class="bridge-world-glow"></div>',
            '<svg class="bridge-static-path" viewBox="0 0 1200 480" preserveAspectRatio="none" aria-hidden="true">',
              '<defs><linearGradient id="bridge-flow-0618" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8a293d" stop-opacity=".13"/><stop offset=".49" stop-color="#f64966" stop-opacity=".8"/><stop offset="1" stop-color="#ae344d" stop-opacity=".16"/></linearGradient></defs>',
              '<path d="M118 276 C365 270 367 165 600 225 S892 286 1080 218" fill="none" stroke="url(#bridge-flow-0618)" stroke-width="2"/>',
              '<path class="bridge-static-pulse" d="M118 276 C365 270 367 165 600 225 S892 286 1080 218" fill="none" stroke="#ff7184" stroke-width="3" pathLength="100"/>',
            '</svg>',
          '</div>',
          '<div class="bridge-terminal bridge-glass" data-bridge-anchor="terminal">',
            '<div class="bridge-card-top"><span>01 / SOURCE</span><span class="bridge-diamond" aria-hidden="true">◇</span></div>',
            '<div class="bridge-card-heading"><span class="bridge-terminal-mark" aria-hidden="true">MT</span><div><strong>MetaTrader</strong><small>LOCAL TERMINAL</small></div></div>',
            '<div class="bridge-account-card"><small>ACCOUNT MONITORING</small><span><i class="bridge-indicator" aria-hidden="true"></i>Selected account <b>↗</b></span></div>',
            '<p>The broker record begins here.</p>',
          '</div>',
          '<div class="bridge-centerpiece" data-bridge-anchor="bridge">',
            '<div class="bridge-centerpiece-caption"><span class="bridge-caption-number">02</span><span>THE LOCAL CONNECTOR</span></div>',
            '<div class="bridge-core-symbol" aria-hidden="true">',
              '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M43 61 30 74a19 19 0 0 1-27-27l22-22a19 19 0 0 1 27 0"/><path d="m57 39 13-13a19 19 0 0 1 27 27L75 75a19 19 0 0 1-27 0"/><path d="m35 65 30-30"/></svg>',
            '</div>',
            '<span class="bridge-centerpiece-foot">ON YOUR PC · CAPTURE CONTEXT</span>',
          '</div>',
          '<div class="bridge-journal bridge-glass" data-bridge-anchor="journal">',
            '<div class="bridge-card-top"><span>03 / DESTINATION</span><span class="bridge-diamond" aria-hidden="true">◇</span></div>',
            '<div class="bridge-card-heading"><span class="bridge-journal-mark">YM<span>/</span>FX</span><div><strong>The Journal</strong><small>EVIDENCE + REFLECTION</small></div></div>',
            '<div class="bridge-ledger"><span>Broker fills <b>01</b></span><span>Observed protection <b>02</b></span><span>Trader context <b>03</b></span></div>',
            '<p>Records and reasoning, distinguished.</p>',
          '</div>',
          '<div class="bridge-recovery" data-bridge-anchor="recovery" aria-hidden="true"><span>↻</span><div><b>RECONCILIATION</b><small>History after reconnect</small></div></div>',
          '<div class="bridge-stage-edge" aria-hidden="true"><span>ILLUSTRATIVE ARCHITECTURE</span><span>NO LIVE ACCOUNT DATA</span></div>',
        '</div>',
        '<div class="bridge-footer-grid">',
          '<div class="bridge-chapter-nav" role="group" aria-label="Connector workflow chapters">',buttons,'</div>',
          '<article id="bridge-explanation" class="bridge-explanation" aria-live="polite" aria-atomic="true">',
            '<span class="bridge-copy-index" data-bridge-overline>',chapters[0].overline,'</span>',
            '<h3 data-bridge-title>',chapters[0].title,'</h3>',
            '<p data-bridge-note>',chapters[0].note,'</p>',
            '<div class="bridge-evidence-tags" data-bridge-tags>',chapters[0].evidence.map(s=>'<span>'+s+'</span>').join(''),'</div>',
            '<div class="bridge-explanation-bottom"><span data-bridge-source>',chapters[0].source,'</span><button class="bridge-next" type="button" data-bridge-next aria-label="Next stage, Preserve">Next: Preserve <span aria-hidden="true">→</span></button></div>',
          '</article>',
        '</div>',
        '<div class="bridge-coda"><span>CAPTURE AVAILABLE EVIDENCE. KEEP PROVENANCE. LEARN FROM THE PROCESS.</span><span>*Unobserved changes during an outage may not be recoverable.</span></div>',
      '</div></section>'
    ]);
  }
  const originalRender=core.render.bind(core);
  core.render=function(ctx){
    const template=document.createElement('template');
    template.innerHTML=originalRender(ctx);
    const root=template.content.querySelector('.concept-living');
    root?.querySelector('#method')?.insertAdjacentHTML('afterend',markup());
    for(const [selector,value] of [
      ['.living-evidence .living-section-id','04 / WHY IT MATTERS'],
      ['.living-platform .living-section-id','05 / INSIDE YM-FX'],
      ['.living-outro .living-section-id','06 / THE REASON']
    ]){
      const label=root?.querySelector(selector);
      if(label)label.textContent=value;
    }
    return template.innerHTML;
  };

  let lastCleanup=()=>{};
  const originalMount=core.mount.bind(core);
  core.mount=function(host){
    lastCleanup();
    originalMount(host);
    const section=host.querySelector('.concept-living #connector');
    if(!section) return;
    const controls=[...section.querySelectorAll('[data-bridge-chapter]')];
    const stage=section.querySelector('.bridge-stage');
    let index=0;
    let renderer=null;
    let disposed=false;
    let loading=false;
    let inView=false;
    let closeObserver=null;
    let visibleObserver=null;
    let environmentListener=null;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const hardware=Number(navigator.hardwareConcurrency||4);
    const memory=Number(navigator.deviceMemory||4);
    const saveData=Boolean(navigator.connection?.saveData);
    const lightweight=reduced.matches||saveData||hardware<=2||memory<=2;
    const canWebGL=()=>{
      if(lightweight) return false;
      try{
        const c=document.createElement('canvas');
        const ctx=c.getContext('webgl2',{alpha:true,powerPreference:'low-power'});
        const yes=Boolean(ctx);
        ctx?.getExtension('WEBGL_lose_context')?.loseContext();
        return yes;
      }catch{ return false; }
    };
    const renderText=(chapter)=>{
      section.dataset.stage=String(index);
      section.dataset.bridgeStation=chapter.station;
      controls.forEach((button,i)=>{
        const selected=i===index;
        button.classList.toggle('is-active',selected);
        button.setAttribute('aria-pressed',String(selected));
      });
      const labels={
        '[data-bridge-overline]':chapter.overline,
        '[data-bridge-title]':chapter.title,
        '[data-bridge-note]':chapter.note,
        '[data-bridge-source]':chapter.source
      };
      for(const [selector,value] of Object.entries(labels)){
        const element=section.querySelector(selector);
        if(element)element.textContent=value;
      }
      const tags=section.querySelector('[data-bridge-tags]');
      if(tags) tags.replaceChildren(...chapter.evidence.map(value=>{
        const item=document.createElement('span');
        item.textContent=value;
        return item;
      }));
      const next=chapters[(index+1)%chapters.length].label;
      const nextButton=section.querySelector('[data-bridge-next]');
      nextButton.innerHTML='Next: '+next+' <span aria-hidden="true">→</span>';
      nextButton.setAttribute('aria-label','Next stage, '+next);
      section.style.setProperty('--bridge-progress',String((index+1)*25)+'%');
      renderer?.setStage(index);
    };
    const select=(i)=>{
      index=(i+chapters.length)%chapters.length;
      renderText(chapters[index]);
    };
    const click=e=>{
      const tab=e.target.closest('[data-bridge-chapter]');
      if(tab){select(Number(tab.dataset.bridgeChapter));return;}
      if(e.target.closest('[data-bridge-next]'))select(index+1);
    };
    const keys=e=>{
      const button=e.target.closest('[data-bridge-chapter]');
      if(!button)return;
      const i=Number(button.dataset.bridgeChapter);
      let next;
      switch(e.key){
        case 'ArrowRight':case 'ArrowDown':next=(i+1)%chapters.length;break;
        case 'ArrowLeft':case 'ArrowUp':next=(i+chapters.length-1)%chapters.length;break;
        case 'Home':next=0;break;
        case 'End':next=chapters.length-1;break;
        default:return;
      }
      e.preventDefault();
      select(next);
      controls[next].focus();
    };
    const loadWebGL=async()=>{
      if(disposed||loading||renderer||!canWebGL())return;
      loading=true;section.dataset.renderer='loading';
      try{
        // Import only when close to viewport: vendor modules are never
        // requested for visitors who do not scroll to this section.
        const lib=await import('./concept-06-bridge3d.js?v=06-18');
        if(disposed)return;
        renderer=lib.createEvidenceBridge(section.querySelector('[data-bridge-world]'),{
          stage:index,
          visible:inView,
          onFailure:()=>{section.dataset.renderer='static';}
        });
        section.dataset.renderer='webgl';
      }catch(err){
        section.dataset.renderer='static';
        // The SVG and semantic HTML remain fully functional.
        console.info('YM-FX Connector uses its accessible static view.',err?.name||'WebGL unavailable');
      }finally{loading=false;}
    };
    if('IntersectionObserver' in window){
      closeObserver=new IntersectionObserver(entries=>{
        if(entries[0]?.isIntersecting)void loadWebGL();
      },{rootMargin:'320px 0px',threshold:0});
      closeObserver.observe(stage);
      visibleObserver=new IntersectionObserver(entries=>{
        inView=Boolean(entries[0]?.isIntersecting);
        renderer?.setVisible(inView&&!document.hidden);
      },{threshold:[0,.05,.3]});
      visibleObserver.observe(stage);
    }else{inView=true;void loadWebGL();}
    const visibility=()=>renderer?.setVisible(inView&&!document.hidden);
    document.addEventListener('visibilitychange',visibility);
    let pointer={x:0,y:0};
    const pointerMove=e=>{
      const b=stage.getBoundingClientRect();
      pointer={
        x:Math.max(-1,Math.min(1,((e.clientX-b.left)/b.width-.5)*2)),
        y:Math.max(-1,Math.min(1,((e.clientY-b.top)/b.height-.5)*2))
      };
      renderer?.setPointer(pointer);
    };
    stage.addEventListener('pointermove',pointerMove,{passive:true});
    stage.addEventListener('pointerleave',()=>renderer?.setPointer({x:0,y:0}));
    section.addEventListener('click',click);
    section.addEventListener('keydown',keys);
    renderText(chapters[0]);
    lastCleanup=()=>{
      disposed=true;
      closeObserver?.disconnect();
      visibleObserver?.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      stage.removeEventListener('pointermove',pointerMove);
      section.removeEventListener('click',click);
      section.removeEventListener('keydown',keys);
      renderer?.dispose();
      renderer=null;
    };
  };
})();