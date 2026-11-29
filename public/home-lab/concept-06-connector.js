/* Interactive schematic of the local Connector. All states are illustrative. */
(() => {
  'use strict';
  const core = window.YMFXConcept06;
  if (!core) return;

  const stages = [
    {name:'Capture', title:'The opening fill.', source:'MetaTrader / broker deal',
      note:'The Windows Connector associates the opening fill with its MetaTrader account. It records the first stop it observes separately.',
      action:'Disconnect the demo', tracks:['Opening fill','Stop observed','—','—']},
    {name:'Disconnect', title:'A break in the tape.', source:'Windows Connector / observation gap',
      note:'The terminal goes offline. In this example the position closes during the gap, while the Connector cannot observe fills or protection changes.',
      action:'Reconnect & reconcile', tracks:['Opening fill','Stop observed','Capture gap','—']},
    {name:'Reconcile', title:'The close returns.', source:'MetaTrader / available history',
      note:'After reconnecting, the Connector finds the closing deal in broker history. Stop edits during the gap may remain unknown.',
      action:'Open journal review', tracks:['Opening fill','Stop observed','Gap retained','Close recovered']},
    {name:'Review', title:'The decision, beside the facts.', source:'YM-FX / journal review',
      note:'The journal links the recovered fill to the trader’s plan and reflection. The gap stays visible so review can distinguish observed events from later interpretation.',
      action:'Rewind the demo', tracks:['Opening fill','Stop observed','Gap retained','Journal linked']}
  ];

  function reel(side) {
    return `<div class="tape-reel tape-reel-${side}"><div class="tape-wheel"></div><b></b></div>`;
  }

  function markup() {
    const first = stages[0];
    return `<section id="connector" class="living-connector tape" data-stage="0" aria-labelledby="connector-title">
      <div class="tape-layout"><header class="tape-head">
        <span class="living-section-id">03 / THE CONNECTOR</span>
        <h2 id="connector-title">Run the <br><em>trade tape.</em></h2>
        <p>Follow one position from MetaTrader to your journal. Cut the connection mid-trade to see what survives.</p>
      </header>
      <div class="tape-machine">
        <div class="tape-plaque"><strong>YM<span>/</span>FX</strong><span>CONNECTOR &nbsp;/&nbsp; INTERACTIVE DEMO</span></div>
        <div class="tape-window" aria-hidden="true">
          <div class="tape-ruler"></div>${reel('left')}${reel('right')}
          <div class="tape-guide"></div><div class="tape-headblock"></div>
          <span class="tape-legend">METATRADER</span><span class="tape-legend">YM–FX</span>
        </div>
        <div class="tape-track" aria-label="Example trade lifecycle">${first.tracks.map(label=>`<span>${label}</span>`).join('')}</div>
        <div class="tape-controls" role="group" aria-label="Explore the trade tape">${stages.map((stage,index)=>
          `<button type="button" data-chapter="${index}" aria-controls="connector-record" aria-pressed="${index===0}">${stage.name}</button>`).join('')}</div>
      </div>
      <div class="tape-readout" id="connector-record" aria-live="polite" aria-atomic="true"><span data-source>${first.source}</span><h3>${first.title}</h3><p>${first.note}</p></div>
      <div class="tape-action"><button type="button" data-advance><span>${first.action}</span> <b aria-hidden="true">→</b></button></div>
      </div></section>`;
  }
  const originalRender = core.render.bind(core);
  core.render = function(ctx) {
    const template = document.createElement('template');
    template.innerHTML = originalRender(ctx);
    const root = template.content.querySelector('.concept-living');
    root?.querySelector('#method')?.insertAdjacentHTML('afterend', markup());
    for (const [selector, value] of [
      ['.living-evidence .living-section-id', '04 / WHY IT MATTERS'],
      ['.living-platform .living-section-id', '05 / INSIDE YM-FX'],
      ['.living-outro .living-section-id', '06 / THE REASON']
    ]) {
      const label = root?.querySelector(selector);
      if (label) label.textContent = value;
    }
    return template.innerHTML;
  };

  const originalMount = core.mount.bind(core);
  core.mount = function(el) {
    originalMount(el);
    const section = el.querySelector('#connector');
    if (!section || section.dataset.ready) return;
    section.dataset.ready = 'true';
    const controls = [...section.querySelectorAll('[data-chapter]')];
    function inspect(index) {
      if (section.dataset.stage === String(index)) return;
      const stage = stages[index];
      section.dataset.stage = String(index);
      controls.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      section.querySelector('[data-source]').textContent = stage.source;
      section.querySelector('h3').textContent = stage.title;
      section.querySelector('.tape-readout p').textContent = stage.note;
      section.querySelector('[data-advance] span').textContent = stage.action;
      section.querySelectorAll('.tape-track span').forEach((node, i) => {
        node.textContent = stage.tracks[i];
      });
    }
    section.querySelector('[data-advance]').addEventListener('click', () => {
      inspect((Number(section.dataset.stage) + 1) % stages.length);
    });
    controls.forEach((button, i) => {
      button.addEventListener('click', () => inspect(i));
      button.addEventListener('keydown', event => {
        const next = {ArrowRight: (i + 1) % controls.length, ArrowLeft: (i + controls.length - 1) % controls.length, Home: 0, End: controls.length - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        controls[next].focus();
        inspect(next);
      });
    });
  };
})();
