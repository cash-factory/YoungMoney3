/* Interactive schematic of the local Connector. All states are illustrative. */
(() => {
  'use strict';
  const core = window.YMFXConcept06;
  if (!core) return;

  const stages = [
    { name: 'Terminal', title: 'Select the terminal.',
      text: 'The Windows Connector reads the MetaTrader account you select. Each captured record keeps its broker and server context.',
      facts: ['MetaTrader terminal', 'Selected account', 'Broker & server'] },
    { name: 'Capture', title: 'Trace the position.',
      text: 'Follow the opening fill, first observed stop, later protection changes and close. Broker history and local observations each keep their place in the sequence.',
      facts: ['Opening fill', 'Observed protection', 'Closing deal'] },
    { name: 'Journal', title: 'Review the decision.',
      text: 'Read the execution alongside your plan and reflection in YM-FX. Your notes add decision context while the captured events keep their original source.',
      facts: ['Execution record', 'Trading plan', 'Review notes'] },
    { name: 'Recover', title: 'Reconcile the gap.',
      text: 'Local observation pauses on disconnect. Once reconnected, the Connector can recover fills from available broker history. Unobserved stop edits may remain unknown.',
      facts: ['Observation paused', 'History checked', 'Capture resumes'] }
  ];

  function plate(stage, index) {
    return `<button type="button" class="relay-station" data-chapter="${index}"
      aria-controls="connector-record" aria-pressed="${index === 0}" aria-label="${index + 1}. ${stage.name}">
      <span class="relay-plate" aria-hidden="true">
        <span class="relay-etch">YM–FX <b>0${index + 1}</b></span>
        <span class="relay-lens"><span class="relay-glyph"></span></span>
        <span class="relay-serial"></span>
      </span>
      <span class="relay-name"><small>0${index + 1}</small>${stage.name}</span>
    </button>`;
  }

  function evidence(stage) {
    return stage.facts.map(fact => `<li>${fact}</li>`).join('');
  }

  function markup() {
    return `<section id="connector" class="living-connector relay" data-stage="0" aria-labelledby="connector-title">
      <header class="relay-heading">
        <span class="living-section-id">03 / THE CONNECTOR</span>
        <h2 id="connector-title">Follow the <em>signal.</em></h2>
        <p>From a fill in MetaTrader to a decision in your journal. Explore how the local Connector carries the evidence across.</p>
      </header>
      <div class="relay-bench">
        <div class="relay-legend"><span><i></i> CONNECTOR / SIGNAL PATH</span><span>INTERACTIVE DEMO</span></div>
        <div class="relay-field">
          <div class="relay-deck" aria-hidden="true"></div>
          <div class="relay-light" aria-hidden="true"></div>
          <div class="relay-beam" aria-hidden="true"><i></i></div>
          <div class="relay-stations" role="group" aria-label="Inspect a stage of the Connector">
            ${stages.map(plate).join('')}
          </div>
        </div>
        <div class="relay-caption" aria-live="polite" aria-atomic="true" id="connector-record">
          <div class="relay-readout"><span data-phase>01 / TERMINAL</span><h3>${stages[0].title}</h3></div>
          <div class="relay-detail"><p>${stages[0].text}</p><ul>${evidence(stages[0])}</ul></div>
        </div>
      </div>
    </section>`;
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
      section.querySelector('[data-phase]').textContent = '0' + (index + 1) + ' / ' + stage.name.toUpperCase();
      section.querySelector('h3').textContent = stage.title;
      section.querySelector('.relay-detail p').textContent = stage.text;
      section.querySelector('.relay-detail ul').innerHTML = evidence(stage);
    }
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
