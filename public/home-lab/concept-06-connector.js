/* Interactive schematic of the local Connector. All states are illustrative. */
(() => {
  'use strict';
  const core = window.YMFXConcept06;
  if (!core) return;

  const stages = [
    {name:'Terminal', title:'A local connection.', source:'MetaTrader → Windows Connector',
      note:'The Connector reads the MetaTrader account you select on your PC. Its broker and server stay attached to the trade record.',
      face:'Terminal link', detail:'Selected MetaTrader account',
      body:'<div class="frost-link"><b>MT</b><i></i><b>YM</b></div><div class="frost-pair"><span>MetaTrader</span><span>Local Connector</span></div>'},
    {name:'Lifecycle', title:'The order of events.', source:'Broker history + local observations',
      note:'Follow the opening deal, the first stop the Connector observed, and the close. Later protection changes keep their own place in the sequence.',
      face:'Position lifecycle', detail:'Execution evidence',
      body:'<ol class="frost-ledger"><li>Opening fill <small>Broker deal</small></li><li>First observed stop <small>Local capture</small></li><li>Closing fill <small>Broker deal</small></li></ol>'},
    {name:'Review', title:'The decision behind the fill.', source:'YM-FX journal / trader context',
      note:'Review the execution beside your plan and reflection. Each entry keeps its source, so you can trace a journal observation back to the trade.',
      face:'Decision journal', detail:'Linked review',
      body:'<div class="frost-journal"><small>TRADER’S PLAN</small><b>What was the setup?</b><div></div><small>LINKED EVIDENCE</small><span>Opening fill ↗</span></div>'},
    {name:'Recovery', title:'What survives a disconnect.', source:'Reconnect → reconcile available history',
      note:'After reconnecting, the Connector can recover a closing fill from available broker history. Stop edits during the gap may remain unknown.',
      face:'History reconciliation', detail:'After a disconnect',
      body:'<div class="frost-gap"><i></i><b>Gap</b><i></i></div><div class="frost-result"><span>Closing fill</span><b>Recoverable*</b><span>Unobserved edits</span><b>Unknown</b></div>'}
  ];

  function position(index, active) {
    return (index - active + stages.length + 1) % stages.length - 1;
  }

  function markup() {
    const first = stages[0];
    const cards = stages.map((stage,i) => `<article class="frost-card" data-slot="${position(i,0)}" aria-hidden="${i!==0}">
      <div class="frost-brand"><b>YM <em>/</em> FX</b><span>0${i+1} / 04</span></div>
      <div class="frost-face"><small>${stage.detail}</small><h4>${stage.face}</h4>${stage.body}</div>
      <footer>${i===3?'Demo · *Where broker history is available':'Illustrative workflow'}<span aria-hidden="true">✳</span></footer></article>`).join('');
    return `<section id="connector" class="living-connector frost" data-stage="0" aria-labelledby="connector-title">
      <div class="frost-layout"><div class="frost-copy"><span class="living-section-id">03 / THE CONNECTOR</span>
      <h2 id="connector-title">From terminal.<br><em>To journal.</em></h2>
      <div id="connector-record" aria-live="polite" aria-atomic="true"><small data-source>${first.source}</small><h3>${first.title}</h3><p>${first.note}</p></div></div>
      <div class="frost-scene" role="region" aria-roledescription="carousel" aria-label="Illustrative Connector workflow"><div class="frost-filament" aria-hidden="true"></div>${cards}</div>
      <div class="frost-navigation"><div class="frost-chapters" role="group" aria-label="Connector stages">${stages.map((stage,i)=>
        `<button type="button" data-chapter="${i}" aria-controls="connector-record" aria-pressed="${i===0}">${stage.name}</button>`).join('')}</div>
      <div class="frost-arrows"><button type="button" data-prev aria-label="Previous stage">↑</button><button type="button" data-advance aria-label="Next stage">↓</button></div></div>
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
      section.querySelector('#connector-record p').textContent = stage.note;
      section.querySelectorAll('.frost-card').forEach((card,i) => {
        card.dataset.slot = position(i,index);
        card.setAttribute('aria-hidden', String(i !== index));
      });
    }
    function move(direction) {
      inspect((Number(section.dataset.stage) + direction + stages.length) % stages.length);
    }
    section.querySelector('[data-prev]').addEventListener('click', () => move(-1));
    section.querySelector('[data-advance]').addEventListener('click', () => move(1));
    const scene = section.querySelector('.frost-scene');
    let start = null;
    scene.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      start = {x:event.clientX, y:event.clientY};
      scene.setPointerCapture(event.pointerId);
    });
    scene.addEventListener('pointercancel', () => { start = null; });
    scene.addEventListener('pointerup', event => {
      if (!start || !event.isPrimary) return;
      const x = event.clientX - start.x;
      const y = event.clientY - start.y;
      start = null;
      const distance = Math.abs(x) > Math.abs(y) ? x : y;
      if (Math.abs(distance) > 35) move(distance < 0 ? 1 : -1);
      else {
        const card = document.elementFromPoint(event.clientX,event.clientY)?.closest('.frost-card');
        if (card && card.dataset.slot !== '0') move(Number(card.dataset.slot));
      }
    });
    controls.forEach((button, i) => {
      button.addEventListener('click', () => inspect(i));
      button.addEventListener('keydown', event => {
        const next = {ArrowDown:(i + 1) % controls.length, ArrowUp:(i + controls.length - 1) % controls.length, ArrowRight: (i + 1) % controls.length, ArrowLeft: (i + controls.length - 1) % controls.length, Home: 0, End: controls.length - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        controls[next].focus();
        inspect(next);
      });
    });
  };
})();
