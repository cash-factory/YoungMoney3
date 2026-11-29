/* YM-FX Home 06.19 — The Living Trace.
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

  // Visual model: semantic evidence examples with no fabricated broker fills.
  // The distinction between broker facts, observations and trader commentary
  // is the feature being demonstrated — not decorative fake trade profits.
  const traces=[
    [
      ['LOCAL','Selected terminal','The trader chooses which MetaTrader account to monitor.'],
      ['BROKER','Broker & server','Account provenance travels with available records.'],
      ['SCOPE','Capture-only intent','No trade execution is performed by this showcase.']
    ],
    [
      ['BROKER','Opening fill','Broker deal identity, price, volume and timestamp.'],
      ['OBSERVED','First protective stop','Initial-risk baseline with observation provenance.'],
      ['VERSIONED','Later SL / TP edits','Separate changes; earlier evidence remains intact.']
    ],
    [
      ['BROKER','Execution evidence','The original broker record is still distinguishable.'],
      ['TRADER','Plan & setup','Your thinking is linked, not misrepresented as broker data.'],
      ['REVIEW','Decision pattern','Reflect on process independently of profit or loss.']
    ],
    [
      ['GAP','Connection interrupted','The Windows PC cannot capture while offline.'],
      ['RECOVER','Broker-history fill','Reconcile missing deals when history is available.'],
      ['UNKNOWN','Unobserved modifications','Events not observed cannot be reconstructed as fact.']
    ]
  ];
  const coreCaptions=[
    ['LOCAL FIRST','Your terminal. Your selected account.'],
    ['SOURCE PRESERVED','What was recorded stays recorded.'],
    ['CONTEXT ATTACHED','Facts and decisions remain distinguishable.'],
    ['HISTORY RECONCILED','Recover what exists. Flag what does not.']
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
          '<div class="trace-heading-copy"><span class="living-section-id">03 / THE CONNECTOR</span>',
            '<h2 id="connector-title">The trade happened.<br><em>Now see the whole story.</em></h2>',
            '<p class="trace-header-lede">Not another trade list. A living connection between broker evidence, the decisions behind it, and what you do differently next.</p></div>',
          '<div class="bridge-heading-aside">',
            '<span class="trace-heading-number" aria-hidden="true">01<span>—</span>04</span>',
            '<span class="trace-side-rule"></span>',
            '<span class="bridge-eyebrow">META TRADER → LOCAL CONNECTOR → YM-FX</span>',
            '<p>From the trading terminal to a reviewable record — with the source and limits of each fact made visible.</p>',
          '</div>',
        '</header>',
        '<div class="bridge-stage trace-stage" role="group" aria-label="Interactive illustration of the MetaTrader to YM-FX evidence path">',
          '<div class="bridge-world" data-bridge-world aria-hidden="true">',
            '<div class="bridge-world-glow"></div>',
            '<svg class="bridge-static-path" viewBox="0 0 1440 660" preserveAspectRatio="none" aria-hidden="true">',
              '<defs><linearGradient id="bridge-flow-0619" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#ad415a" stop-opacity=".08"/><stop offset=".5" stop-color="#ff5f77" stop-opacity=".95"/><stop offset="1" stop-color="#e73957" stop-opacity=".1"/></linearGradient></defs>',
              '<path class="trace-path-under" d="M176 307 C380 315 432 232 720 312 S1055 350 1256 296" />',
              '<path class="bridge-static-pulse" d="M176 307 C380 315 432 232 720 312 S1055 350 1256 296" pathLength="100"/>',
            '</svg>',
          '</div>',
          '<div class="trace-stage-top"><span>YM/FX / THE EVIDENCE PATH</span><span data-trace-beat>01 / SOURCE</span></div>',
          '<div class="trace-stage-inner">',
            '<div class="bridge-terminal bridge-glass" data-bridge-anchor="terminal">',
              '<div class="bridge-card-top"><span>01 / THE SOURCE</span><span aria-hidden="true">◈</span></div>',
              '<div class="trace-terminal-identity"><span class="bridge-terminal-mark">MT</span><div><strong>MetaTrader</strong><small>YOUR WINDOWS TERMINAL</small></div></div>',
              '<div class="trace-terminal-screen">',
                '<div class="trace-screen-title"><span class="trace-light-dot"></span>ACCOUNT DISCOVERY <span>LOCAL</span></div>',
                '<div class="trace-field"><span>BROKER & SERVER</span><b>Retained with account</b></div>',
                '<div class="trace-field"><span>ACCOUNT</span><b>Selected by trader</b></div>',
                '<div class="trace-terminal-bottom"><span class="trace-pulse-dot"></span> CAPTURE SCOPE <b>READ ONLY</b></div>',
              '</div>',
              '<div class="trace-card-subtitle">Source metadata, never an invented trade.</div>',
            '</div>',
            '<div class="bridge-centerpiece" data-bridge-anchor="bridge">',
              '<div class="trace-core-halo" aria-hidden="true"><i></i><i></i><i></i></div>',
              '<div class="trace-core-plate">',
                '<span class="trace-plate-kicker">THE LOCAL LINK</span>',
                '<strong>YM<span>/</span>FX</strong>',
                '<div class="trace-plate-rule"></div>',
                '<span class="trace-plate-label">CONNECTOR</span>',
              '</div>',
              '<span class="trace-core-caption" data-core-kicker>LOCAL FIRST</span>',
              '<span class="trace-core-subline" data-core-caption>Your terminal. Your selected account.</span>',
            '</div>',
            '<div class="bridge-journal bridge-glass" data-bridge-anchor="journal">',
              '<div class="bridge-card-top"><span>02 / THE RECORD</span><span aria-hidden="true">◈</span></div>',
              '<div class="trace-journal-head"><span class="trace-journal-mark">YM<span>/</span>FX</span><div><small>EVIDENCE ARCHIVE</small><strong>One trade. Every known chapter.</strong></div></div>',
              '<ol class="trace-record-list" data-trace-records>',
                traces[0].map((row,i)=>'<li class="trace-record"><span class="trace-record-index">0'+(i+1)+'</span><span class="trace-record-copy"><b>'+row[1]+'</b><small>'+row[2]+'</small></span><span class="trace-record-source">'+row[0]+'</span></li>').join(''),
              '</ol>',
              '<div class="trace-journal-foot"><span class="trace-pulse-dot"></span><span>Known facts retain their origin.</span></div>',
            '</div>',
          '</div>',
          '<div class="trace-signal-legend" aria-hidden="true"><span class="trace-legend-a">TERMINAL</span><i></i><span class="trace-legend-b">LOCAL BRIDGE</span><i></i><span class="trace-legend-c">JOURNAL</span></div>',
          '<div class="bridge-recovery" data-bridge-anchor="recovery" aria-hidden="true"><span>↻</span><div><b>AFTER RECONNECTION</b><small>Available history, not invented events</small></div></div>',
          '<div class="bridge-stage-edge" aria-hidden="true"><span>ILLUSTRATIVE ARCHITECTURE / NO LIVE BROKER DATA</span><span>CAPTURE → CONTEXT → REVIEW</span></div>',
        '</div>',
        '<div class="trace-storybar">',
          '<div class="trace-story-head"><span>EXPLORE THE CONNECTION</span><button type="button" data-trace-play aria-pressed="false" aria-label="Play the Connector walkthrough"><span class="trace-play-icon">▶</span><span data-trace-play-label>Play story</span></button></div>',
          '<div class="bridge-chapter-nav" role="group" aria-label="Connector workflow chapters">',buttons,'</div>',
        '</div>',
        '<div class="bridge-explanation" id="bridge-explanation" aria-live="polite" aria-atomic="true">',
          '<div class="trace-story-number"><span data-bridge-overline>',chapters[0].overline,'</span><span>FOUR MOMENTS. ONE RELIABLE RECORD.</span></div>',
          '<div class="trace-explanation-inner">',
            '<div><h3 data-bridge-title>',chapters[0].title,'</h3>',
              '<p data-bridge-note>',chapters[0].note,'</p></div>',
            '<div class="trace-facts-panel"><span>WHAT THIS PRESERVES</span><div class="bridge-evidence-tags" data-bridge-tags>',chapters[0].evidence.map(t=>'<span>'+t+'</span>').join(''),'</div></div>',
          '</div>',
          '<div class="bridge-explanation-bottom"><span data-bridge-source>',chapters[0].source,'</span><button class="bridge-next" type="button" data-bridge-next aria-label="Next stage, Preserve">Next: Preserve <span aria-hidden="true">→</span></button></div>',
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
      // The stage changes visibly, not merely by replacing a paragraph.
      // All demonstration rows are explicitly illustrative.
      const rows=section.querySelector('[data-trace-records]');
      if(rows){
        rows.replaceChildren(...traces[index].map((row,i)=>{
          const li=document.createElement('li');
          li.className='trace-record';
          const number=document.createElement('span');number.className='trace-record-index';number.textContent='0'+(i+1);
          const copy=document.createElement('span');copy.className='trace-record-copy';
          const heading=document.createElement('b');heading.textContent=row[1];
          const description=document.createElement('small');description.textContent=row[2];
          copy.append(heading,description);
          const origin=document.createElement('span');origin.className='trace-record-source';origin.textContent=row[0];
          li.append(number,copy,origin);
          return li;
        }));
      }
      section.querySelector('[data-core-kicker]').textContent=coreCaptions[index][0];
      section.querySelector('[data-core-caption]').textContent=coreCaptions[index][1];
      section.querySelector('[data-trace-beat]').textContent='0'+(index+1)+' / '+chapters[index].label.toUpperCase();
      section.style.setProperty('--bridge-progress',String((index+1)*25)+'%');
      renderer?.setStage(index);
    };
    const select=(i)=>{
      index=(i+chapters.length)%chapters.length;
      renderText(chapters[index]);
    };
    let playing=false;
    let playTimer=null;
    const playButton=section.querySelector('[data-trace-play]');
    const setPlaying=enabled=>{
      playing=Boolean(enabled);
      playButton.setAttribute('aria-pressed',String(playing));
      section.dataset.tracePlaying=String(playing);
      playButton.querySelector('[data-trace-play-label]').textContent=playing?'Pause story':'Play story';
      playButton.querySelector('.trace-play-icon').textContent=playing?'Ⅱ':'▶';
      playButton.setAttribute('aria-label',playing?'Pause the Connector walkthrough':'Play the Connector walkthrough');
      if(playTimer){clearInterval(playTimer);playTimer=null;}
      if(playing){
        playTimer=setInterval(()=>{
          if(!disposed && inView && !document.hidden)select(index+1);
        },6100);
      }
    };
    const stopPlaying=()=>setPlaying(false);
    const click=e=>{
      const tab=e.target.closest('[data-bridge-chapter]');
      if(tab){stopPlaying();select(Number(tab.dataset.bridgeChapter));return;}
      if(e.target.closest('[data-bridge-next]')){stopPlaying();select(index+1);return;}
      if(e.target.closest('[data-trace-play]')){setPlaying(!playing);return;}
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
      stopPlaying();
      select(next);
      controls[next].focus();
    };
    const loadWebGL=async()=>{
      if(disposed||loading||renderer||!canWebGL())return;
      loading=true;section.dataset.renderer='loading';
      try{
        // Import only when close to viewport: vendor modules are never
        // requested for visitors who do not scroll to this section.
        const lib=await import('./concept-06-bridge3d.js?v=06-19');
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
      stopPlaying();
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