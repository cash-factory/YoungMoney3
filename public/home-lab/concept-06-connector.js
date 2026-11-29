/* An interactive example. All fields below describe evidence types. */
(() => {
  'use strict';
  const core = window.YMFXConcept06;
  if (!core) return;

  const chapters = [
    {label:'Terminal', title:'Choose the source.', text:'The Windows Connector reads the selected MetaTrader account locally. Broker and server identity travel with its records.',
      sheet:'Source manifest', columns:['Source field','Origin'], rows:[['Trading account','Selected terminal'],['Server identity','Broker'],['Capture scope','Selected account']]},
    {label:'Lifecycle', title:'Follow the fill.', text:'Execution history and observed protection changes form a sequence. The first stop the Connector sees stays distinct from later edits.',
      sheet:'Position lifecycle', columns:['Event','Evidence'], rows:[['Opening fill','Deal history'],['First observed stop','Local observation'],['Protection change','Later observation'],['Closing fill and fees','Deal history']]},
    {label:'Review', title:'Read the decision.', text:'Review the execution alongside the trader’s plan and reflection. Each entry keeps its author and source.',
      sheet:'Journal record', columns:['Review field','Source'], rows:[['Execution sequence','Broker record'],['Planned risk','Trader’s plan'],['Decision notes','Trader’s journal'],['Post-trade reflection','Trader’s review']]},
    {label:'Recovery', title:'Account for the gap.', text:'Local observation pauses during a disconnect. After reconnecting, available broker history can restore fills. Unobserved stop edits may remain unknown.',
      sheet:'Reconciliation record', columns:['During the gap','After reconnect'], rows:[['Local observation','Interrupted'],['Historical fills','Recover if available'],['Unrecorded stop edits','May remain unknown'],['New observations','Resume capture']]}
  ];

  function sheet(chapter) {
    return `<h4>${chapter.sheet}</h4><table><thead><tr>${chapter.columns.map(col => `<th scope="col">${col}</th>`).join('')}</tr></thead>
      <tbody>${chapter.rows.map(([field,source]) => `<tr><th scope="row">${field}</th><td>${source}</td></tr>`).join('')}</tbody></table>`;
  }

  function markup() {
    const first = chapters[0];
    return `<section id="connector" class="living-connector dossier" aria-labelledby="connector-title">
      <header><span class="living-section-id">03 / THE CONNECTOR</span>
      <h2 id="connector-title">Every trade leaves <em>a record.</em></h2>
      <p>Follow one trade from MetaTrader into your YM-FX journal.</p></header>
      <div class="dossier-book"><nav aria-label="Explore the Connector workflow">${chapters.map((chapter,i) =>
        `<button type="button" data-chapter="${i}" aria-controls="connector-record" aria-pressed="${i===0}"><small>0${i+1}</small> ${chapter.label}</button>`).join('')}</nav>
      <div id="connector-record" aria-live="polite" aria-atomic="true">
        <div class="dossier-caption"><span data-folio>01 / 04</span><h3>${first.title}</h3><p>${first.text}</p></div>
        <div class="dossier-sheet"><small>ILLUSTRATIVE RECORD</small><div data-sheet>${sheet(first)}</div></div>
      </div></div></section>`;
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
  const originalMount = core.mount.bind(core);
  core.mount = function(el) {
    originalMount(el);
    const section = el.querySelector('.dossier');
    if (!section || section.dataset.ready) return;
    section.dataset.ready = 'true';
    const buttons = [...section.querySelectorAll('[data-chapter]')];
    function select(index) {
      const chapter = chapters[index];
      buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
      section.querySelector('[data-folio]').textContent = '0' + (index+1) + ' / 04';
      section.querySelector('h3').textContent = chapter.title;
      section.querySelector('.dossier-caption p').textContent = chapter.text;
      section.querySelector('[data-sheet]').innerHTML = sheet(chapter);
    }
    buttons.forEach((button,i) => {
      button.addEventListener('click', () => select(i));
      button.addEventListener('keydown', event => {
        const targets = {ArrowRight:(i+1)%buttons.length, ArrowLeft:(i+buttons.length-1)%buttons.length, Home:0, End:buttons.length-1};
        if (!Object.hasOwn(targets,event.key)) return;
        event.preventDefault();
        const next = targets[event.key];
        buttons[next].focus();
        select(next);
      });
    });
  };
})();
