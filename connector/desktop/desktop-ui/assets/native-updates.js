/* Signed Signal Desk updater. Real broker capture and copier safety take priority. */
(() => {
  'use strict';
  const KEY = 'ymfx:signaldesk:auto-updates';
  const PERIOD = 4 * 60 * 60 * 1000;
  const state = {
    configured: null, checking: false, version: '', notes: [], lastCheck: 'idle',
    installing: false, restartPending: false, detail: 'Check for updates to see the newest version.',
    auto: (() => {try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }})(),
  };
  let deps = null;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function verifiedIdle(model) {
    // Cached counters are insufficient: the bridge independently audits the
    // durable SQLite outbox, unresolved copier tasks and older local approvals.
    return !!model && model.update_safe === true &&
      model.source === 'local-connector' && model.demo === false &&
      model.capture_active === false && model.copying_armed === false &&
      model.copy_permission_available === false && model.queued_updates === 0 &&
      Array.isArray(model.sessions) &&
      !model.sessions.some(s => s.status === 'monitoring' || s.status === 'recovering');
  }
  function canInstall() {
    return !!deps && !state.restartPending && deps.hasBridge() && !deps.isBusy() && verifiedIdle(deps.getModel());
  }
  function panel(icon) {
    const release = state.version;
    const notes = state.notes.length
      ? state.notes.map(note => '<li>' + safe(note) + '</li>').join('')
      : '<li>Release notes are brief and contain no private account details.</li>';
    const controls = '<div class="native-update-actions">' +
      '<button type="button" class="btn" data-native-update="check" ' +
      (state.checking || state.installing ? 'disabled aria-busy="true"' : '') + '>' + (state.checking ? 'Checking securely…' : 'Check for updates') + '</button>' +
      (release ? '<button type="button" class="btn red" data-native-update="install" ' +
      (state.installing || !canInstall() ? 'disabled' : '') + '>Install & restart</button>' : '') +
      '</div>';
    return '<section class="native-card native-update-panel" aria-label="Software updates">' +
      '<div class="native-card-head"><h2>' + icon('refresh') + ' Software updates</h2></div>' +
      '<div class="native-pad"><p class="native-update-message" role="status">' + safe(state.detail) + '</p>' +
      (state.restartPending ? '<p class="native-update-warning">Restart Signal Desk to verify the installed version. Installation is disabled until restart.</p>' : '') +
      (release ? '<strong class="native-update-version">Version ' + safe(release) +
         ' available</strong><ul class="native-update-notes">' + notes + '</ul>' : '') +
      controls +
      (release && !canInstall() ? '<p class="native-update-warning">Installation waits until monitoring is stopped, queued uploads have finished and copying is disabled.</p>' : '') +
      '<label class="native-update-toggle"><input type="checkbox" data-native-update-auto ' +
       (state.auto ? 'checked' : '') + '> Install automatically when verified as idle</label>' +
      '<small>Signed update packages are verified before installation. Your broker credentials and journal records stay local.</small>' +
      '</div></section>';
  }
  function topbar() {
    const label=state.restartPending?'Restart required':state.checking?'Checking updates…'
      :state.version?'Update '+state.version
      :state.lastCheck==='current'?'Up to date ✓'
      :state.lastCheck==='failed'?'Retry update check'
      :state.lastCheck==='unconfigured'?'Updates not configured':'Check updates';
    return '<button type="button" class="native-update-toolbar" data-native-update="check" data-update-state="' +
      safe(state.restartPending?'restart-pending':state.checking?'checking':state.lastCheck) + '" ' +
      (state.checking||state.installing?'disabled aria-busy="true"':'') + '>' +
      (state.checking?'<span class="native-update-spinner" aria-hidden="true"></span>':'') +
      safe(label) + '</button>';
  }
  async function check(manual = false) {
    if (!deps || state.checking || state.installing) return;
    const invoke = window.__TAURI__?.core?.invoke;
    if (typeof invoke !== 'function') {
      state.detail = 'The signed update service is unavailable in this preview.';
      deps.refreshView();
      return;
    }
    state.checking = true;
    state.lastCheck='checking';
    state.detail = 'Checking for verified Signal Desk updates…';
    if(manual)deps.notify?.('Checking for verified updates…');
    deps.refreshView();
    try {
      const response = await invoke('check_connector_update');
      state.configured = response?.configured === true;
      if (!state.configured) {
        state.version = '';
        state.notes = [];
        state.detail = 'Signed updates are not configured for this build. No download or installation was attempted.';
        state.lastCheck='unconfigured';
      } else if (response.available === true &&
                 /^[0-9]+\.[0-9]+\.[0-9]+(?:[-+][a-zA-Z0-9.]+)?$/.test(response.version)) {
        state.version = response.version;
        state.notes = Array.isArray(response.notes)
          ? response.notes.slice(0,4).filter(x => typeof x === 'string' && x.length <= 130)
          : [];
        state.detail = 'A verified update is available. It can install when this connector is idle.';
        state.lastCheck='available';
      } else {
        state.version = '';
        state.notes = [];
        state.detail = 'No update available — Signal Desk is current on this configured release channel.';
        state.lastCheck='current';
      }
    } catch {
      state.detail = 'Update check could not complete. Check connectivity and retry; broker monitoring is unaffected.';
      state.lastCheck='failed';
    } finally {
      state.checking = false;
      deps.refreshView();
      if(manual)deps.notify?.(state.detail);
      if (!manual && state.auto && state.version && canInstall()) void install();
    }
  }
  async function install() {
    if (!deps || !state.version || state.installing || state.restartPending) return;
    if (!canInstall()) {
      state.detail = 'Stop monitoring, finish pending uploads and disable copying before installing.';
      deps.refreshView();
      return;
    }
    const invoke = window.__TAURI__?.core?.invoke;
    if (typeof invoke !== 'function') return;
    state.installing = true;
    state.detail = 'Preparing the signed update. Windows will restart the connector after installation.';
    deps.refreshView();
    try {
      // We require a verified idle snapshot. Shut down only our bundled local
      // sidecar, then let Tauri check/signature-verify the update again.
      // Even if the sidecar exits between the first check and this call,
      // never bypass an independent last-second idle proof.
      if (!deps.hasBridge()) throw new Error('Local connector stopped unexpectedly');
      const proof = await deps.request('snapshot');
      if (!verifiedIdle(proof) || deps.isBusy() || !deps.hasBridge())
        throw new Error('New broker capture or copier work is pending');
      try { await deps.request('shutdown'); } catch { /* May exit before replying. */ }
      await deps.waitForBridgeStop(15000);
      await invoke('install_connector_update', { expectedVersion: state.version });
      // If the native installer returns without closing this WebView, it is
      // not proof a new executable is running. Block repeat installation in
      // this process; allow a manual check, but don't announce success.
      state.installing = false;
      state.restartPending = true;
      state.version = '';
      state.notes = [];
      state.lastCheck = 'restart-pending';
      state.detail = 'Installer returned. Restart Signal Desk to verify the installed version.';
      deps.notify?.(state.detail);
      deps.refreshView();
    } catch {
      state.installing = false;
      state.detail = 'The update could not start. Reopen the app and check again.';
      deps.refreshView();
    }
  }
  function handleClick(event) {
    const btn = event.target.closest('[data-native-update]');
    if (!btn) return false;
    if (btn.dataset.nativeUpdate === 'check') void check(true);
    if (btn.dataset.nativeUpdate === 'install') void install();
    return true;
  }
  function handleChange(event) {
    if (!event.target.matches('[data-native-update-auto]')) return;
    state.auto = !!event.target.checked;
    try { localStorage.setItem(KEY, state.auto ? 'on' : 'off'); } catch {}
    deps?.refreshView();
  }
  function onSnapshot() {
    if (state.auto && state.version && !state.checking && !state.installing && canInstall()) {
      void install();
    }
  }
  function attach(api) {
    deps = api;
    document.addEventListener('change', handleChange, true);
    window.setTimeout(() => check(false), 9500);
    window.setInterval(() => {
      if (!document.hidden) void check(false);
    }, PERIOD);
  }
  window.YMFXUpdates = {attach, panel, topbar, handleClick, onSnapshot,
    statusText:()=>state.restartPending?'Restart Signal Desk to verify the installed version.':state.lastCheck==='idle'?'Update status not checked yet':state.detail,
    isInstalling: () => state.installing,
    debug: () => ({...state,canInstall:canInstall()})};
})();
