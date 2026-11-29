// Prime Hindi Community Hub: live chat, watch parties and a mood-based anime assistant.
// Additive and self-contained. Plain HTTP polling (no WebSockets), fails quietly if the API is down.
// Watch party has two modes: direct <video> episodes are synced automatically; episodes inside a
// third-party iframe player (e.g. Abyss) cannot be controlled, so a shared "party clock" with a
// countdown is used and everyone presses play together.
(() => {
  if (window.__phCommunity) return;
  window.__phCommunity = true;
  const TOKEN_KEY = 'pdi_stream_token';
  const token = () => localStorage.getItem(TOKEN_KEY) || '';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, el = document) => el.querySelector(sel);
  const api = async (path, opts = {}) => {
    const r = await fetch(path, { ...opts, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token(), ...(opts.headers || {}) } });
    let d = null;
    try { d = await r.json(); } catch { /* empty body */ }
    if (!r.ok) { const e = new Error((d && d.error) || 'Something went wrong (' + r.status + ')'); e.status = r.status; throw e; }
    return d;
  };
  const route = () => {
    const h = location.hash;
    let m = h.match(/^#\/?watch\/(\d+)(?:\/(\d+))?/);
    if (m) return { kind: 'watch', animeId: Number(m[1]), ep: m[2] ? Number(m[2]) : 1 };
    m = h.match(/^#\/?anime\/(\d+)/);
    if (m) return { kind: 'anime', animeId: Number(m[1]) };
    return { kind: 'other' };
  };
  const I = {
    chat: 'M4 5h16v11H9l-5 4z',
    close: 'M6 6l12 12M18 6L6 18',
    send: 'M3 11l18-8-8 18-2-8z',
    flag: 'M6 3v18M6 4h11l-2 4 2 4H6'
  };
  const icon = (n, stroke) => '<svg viewBox="0 0 24 24" aria-hidden="true" ' + (stroke ? 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"' : '') + '><path d="' + I[n] + '"/></svg>';
  const buzz = () => { try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch { /* not supported */ } };

  const toast = (text) => {
    const el = document.createElement('div');
    el.className = 'phc-toast';
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('in'), 30);
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 400); }, 3200);
  };

  // ---------- Chat component ----------
  function mountChat(container, room) {
    const box = document.createElement('div');
    box.className = 'phc-chat';
    box.innerHTML = '<div class="phc-msgs" aria-live="polite"><div class="phc-empty">Loading chat…</div></div>' +
      '<div class="phc-err"></div>' +
      '<form class="phc-form"><input maxlength="300" placeholder="Say something about anime…" autocomplete="off" aria-label="Message"><button type="submit" aria-label="Send">' + icon('send') + '</button></form>';
    container.appendChild(box);
    const msgs = $('.phc-msgs', box);
    const err = $('.phc-err', box);
    const input = $('input', box);
    const btn = $('button', box);
    let last = 0;
    let alive = true;
    let timer = null;
    let first = true;

    const add = (rows) => {
      if (first) { msgs.innerHTML = ''; }
      if (!rows.length) {
        if (first) msgs.innerHTML = '<div class="phc-empty">No messages yet. Say hi!</div>';
        first = false;
        return;
      }
      const near = first || msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 90;
      const empty = $('.phc-empty', msgs);
      if (empty) empty.remove();
      rows.forEach((m) => {
        const d = document.createElement('div');
        d.className = 'phc-msg' + (m.mine ? ' mine' : '');
        d.innerHTML = '<b>' + esc(m.name) + '</b><span>' + esc(m.body) + '</span>' +
          (m.mine ? '' : '<button type="button" class="phc-rep" data-report="' + m.id + '" title="Report this message" aria-label="Report this message">' + icon('flag', true) + '</button>');
        msgs.appendChild(d);
        last = Math.max(last, m.id);
      });
      first = false;
      if (near) msgs.scrollTop = msgs.scrollHeight;
    };
    const poll = async () => {
      if (!alive) return;
      if (!document.hidden) {
        try {
          const d = await api('/api/community/chat?room=' + encodeURIComponent(room) + (last ? '&after=' + last : ''));
          if (!alive) return;
          add(d.messages || []);
          err.textContent = '';
        } catch (e) {
          if (!alive) return;
          if (first) { msgs.innerHTML = ''; first = false; }
          err.textContent = e.message;
        }
      }
      if (alive) timer = setTimeout(poll, 3000);
    };
    box.addEventListener('click', async (ev) => {
      const b = ev.target.closest('[data-report]');
      if (!b) return;
      if (!confirm('Report this message? After 3 reports it is hidden.')) return;
      try { await api('/api/community/chat/' + b.dataset.report + '/report', { method: 'POST', body: '{}' }); toast('Thanks, report received.'); } catch (e) { toast(e.message); }
    });
    box.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const body = input.value.trim();
      if (!body) return;
      btn.disabled = true;
      try {
        await api('/api/community/chat', { method: 'POST', body: JSON.stringify({ room, body }) });
        input.value = '';
        err.textContent = '';
        clearTimeout(timer);
        poll();
      } catch (e) { err.textContent = e.message; }
      btn.disabled = false;
      input.focus();
    });
    poll();
    return { destroy() { alive = false; clearTimeout(timer); box.remove(); } };
  }

  // ---------- Watch party engine ----------
  let party = null;
  let ploop = null;
  let pushT = null;
  let statusHtml = '';
  let statusShort = '';
  const hubState = { open: false, tab: 'chat', room: 'global', chat: null };

  // Party clock (iframe mode): position in seconds, negative while the countdown runs.
  let clock = null;
  let lastLocal = 0;
  let prevPlaying = null;
  let cdState = 0; // 0 idle, 1 counting down, 2 showing GO
  let goAt = 0;
  const hasVideo = () => !!document.querySelector('video');
  const setClock = (pos, playing) => { clock = { pos, playing, at: performance.now() }; };
  const clockNow = () => (!clock ? 0 : clock.playing ? clock.pos + (performance.now() - clock.at) / 1000 : clock.pos);
  const fmtClock = (s) => {
    const neg = s < 0;
    const a = Math.floor(Math.abs(s));
    return (neg ? '−' : '') + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0');
  };

  const setStatus = (html, short) => {
    statusHtml = html;
    statusShort = short || '';
    const el = $('.phc-status');
    if (el) el.innerHTML = html;
    updatePill();
  };
  function guidedSync(st) {
    const was = prevPlaying;
    setClock(st.position, st.playing);
    if (st.playing && st.position < 0 && cdState === 0) cdState = 1;
    if (was === false && st.playing && st.position >= 0) { toast('Host resumed. Press play on your player.'); buzz(); }
    if (was === true && !st.playing) { toast('Host paused at ' + fmtClock(st.position) + '. Pause your player too.'); buzz(); }
    prevPlaying = st.playing;
    setStatus(st.playing
      ? 'Embedded player: when the host starts, press play together and match the party clock.'
      : 'Host paused at ' + fmtClock(st.position) + '. Pause your player and wait for the host.', 'Guided');
  }
  function applySync(st) {
    const r = route();
    const wantEp = st.episode || 1;
    if (st.anime_id == null) { setStatus('Waiting for the host to open an episode…', 'Waiting'); return; }
    const same = r.kind === 'watch' && r.animeId === st.anime_id && r.ep === wantEp;
    if (!same) { setStatus('Host is watching episode ' + wantEp + '. <button class="phc-link" data-act="go">Go there</button>', 'Go to host'); return; }
    const v = document.querySelector('video');
    if (!v) { guidedSync(st); return; }
    const drift = Math.abs(v.currentTime - st.position);
    if (st.playing) {
      if (drift > 2.5) { try { v.currentTime = st.position; } catch { /* not seekable yet */ } }
      if (v.paused) {
        v.play().then(() => setStatus('In sync with the host', 'In sync'), () => setStatus('Tap <button class="phc-link" data-act="syncplay">here</button> to start playback', 'Tap to sync'));
      } else setStatus('In sync with the host', 'In sync');
    } else {
      if (!v.paused) v.pause();
      if (drift > 1) { try { v.currentTime = st.position; } catch { /* not seekable yet */ } }
      setStatus('Host paused', 'Paused');
    }
  }
  async function partyTick() {
    clearTimeout(ploop);
    if (!party || !token()) return;
    try {
      const st = await api('/api/community/party/' + party.code);
      if (!party) return;
      party = { ...party, ...st };
      if (st.is_host) {
        if (hasVideo()) setStatus('You are the host. Press play and everyone follows.', 'Hosting');
        else {
          if (performance.now() - lastLocal > 3000) setClock(st.position, st.playing);
          setStatus('You are the host. Embedded player: press "Start together", then press play at GO.', 'Hosting');
        }
      } else applySync(st);
    } catch (e) {
      if (e.status === 404 || e.status === 400) { leaveLocal('This watch party has ended.'); return; }
    }
    if (party) ploop = setTimeout(partyTick, party.is_host ? 6000 : 2000);
  }
  function pushState() {
    if (!party || !party.is_host) return;
    const r = route();
    const v = document.querySelector('video');
    const body = {
      playing: v ? !v.paused && !v.ended : false,
      position: v ? v.currentTime || 0 : 0,
      anime_id: r.kind === 'watch' ? r.animeId : undefined,
      episode: r.kind === 'watch' ? r.ep : undefined
    };
    if (!v) { setClock(0, false); lastLocal = performance.now(); }
    api('/api/community/party/' + party.code + '/state', { method: 'POST', body: JSON.stringify(body) }).catch(() => {});
  }
  async function clockPost(playing, pos) {
    const r = route();
    const body = {
      playing,
      position: pos,
      anime_id: r.kind === 'watch' ? r.animeId : undefined,
      episode: r.kind === 'watch' ? r.ep : undefined
    };
    await api('/api/community/party/' + party.code + '/clock', { method: 'POST', body: JSON.stringify(body) });
    setClock(pos, playing);
    lastLocal = performance.now();
  }
  ['play', 'pause', 'seeked'].forEach((ev) => document.addEventListener(ev, (e) => {
    if (e.target && e.target.tagName === 'VIDEO' && party && party.is_host) { clearTimeout(pushT); pushT = setTimeout(pushState, 250); }
  }, true));
  setInterval(() => {
    if (!party || !party.is_host) return;
    const v = document.querySelector('video');
    if (v && !v.paused) pushState();
  }, 5000);
  window.addEventListener('hashchange', () => {
    if (party && party.is_host) setTimeout(pushState, 900);
    if (party) { cdState = 0; prevPlaying = null; }
  });

  function enterParty(st) {
    party = st;
    clock = null;
    prevPlaying = null;
    cdState = 0;
    sessionStorage.setItem('ph_party', st.code);
    partyTick();
    updatePill();
  }
  function leaveLocal(msg) {
    party = null;
    clock = null;
    cdState = 0;
    sessionStorage.removeItem('ph_party');
    clearTimeout(ploop);
    statusHtml = '';
    updatePill();
    if (hubState.open && hubState.tab === 'party') renderTab();
    if (msg) toast(msg);
  }

  // ---------- UI shell ----------
  const style = document.createElement('style');
  style.textContent = `
    #phCommunity{--c:var(--ac,#08cfff);font-family:Inter,system-ui,sans-serif}
    .phc-fab{position:fixed;right:14px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:900;width:52px;height:52px;border-radius:18px;border:1px solid #1f5a7a;cursor:pointer;
      display:grid;place-items:center;color:#04121c;background:linear-gradient(145deg,#7ff0ff,var(--c) 55%,#2f6bff);box-shadow:0 0 22px #08cfff66,0 8px 24px #0008}
    .phc-fab svg{width:24px;height:24px;fill:currentColor}
    .phc-pill{position:fixed;right:14px;bottom:calc(136px + env(safe-area-inset-bottom,0px));z-index:900;display:none;align-items:center;gap:7px;padding:7px 11px;border-radius:99px;border:1px solid #1f5a7a;
      background:#0b1626;color:#fff;font:700 11px Sora,Inter,sans-serif;cursor:pointer;box-shadow:0 0 16px #08cfff44}
    .phc-pill.on{display:flex}.phc-pill i{width:8px;height:8px;border-radius:50%;background:#3dff9a;box-shadow:0 0 8px #3dff9a}
    .phc-back{position:fixed;inset:0;z-index:950;background:#0008;display:none}
    .phc-sheet{position:fixed;z-index:1000;left:0;right:0;bottom:0;height:min(78vh,640px);display:none;flex-direction:column;border-radius:22px 22px 0 0;overflow:hidden;
      background:linear-gradient(170deg,#0e1626,#0a0f1b);border:1px solid #1d3a55;border-bottom:0;box-shadow:0 -10px 40px #000a;color:#e8f1fb}
    #phCommunity.open .phc-back,#phCommunity.open .phc-sheet{display:flex}
    #phCommunity.open .phc-fab,#phCommunity.open .phc-pill{display:none}
    .phc-sheet header{display:flex;align-items:center;gap:8px;padding:10px 10px 8px 12px;border-bottom:1px solid #1b293e}
    .phc-tabs{flex:1;display:flex;gap:6px}
    .phc-tabs button{flex:1;padding:9px 4px;border-radius:12px;border:1px solid #22324a;background:#0a101c;color:#8ea6c4;font:700 11px Sora,Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
    .phc-tabs button.on{color:#04121c;background:linear-gradient(145deg,#7ff0ff,var(--c));border-color:transparent}
    .phc-x{width:36px;height:36px;border-radius:12px;border:1px solid #22324a;background:#0a101c;color:#cfe9f5;display:grid;place-items:center;cursor:pointer}
    .phc-x svg{width:18px;height:18px}
    .phc-body{flex:1;min-height:0;display:flex;flex-direction:column;padding:12px;gap:10px;overflow:auto}
    .phc-chips{display:flex;gap:6px;flex-wrap:wrap}
    .phc-chips button{padding:6px 11px;border-radius:99px;border:1px solid #22324a;background:#0a101c;color:#9fb4cf;font:600 11px Inter,sans-serif;cursor:pointer}
    .phc-chips button.on{border-color:var(--c);color:#fff;box-shadow:0 0 12px #08cfff33}
    .phc-chat{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}
    .phc-msgs{flex:1;min-height:120px;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:2px}
    .phc-empty,.phc-note{margin:auto;color:#7f93ad;font-size:12px;text-align:center;padding:14px}
    .phc-msg{position:relative;max-width:88%;padding:8px 30px 8px 11px;border-radius:14px;background:#111b2c;border:1px solid #1b293e;font-size:13px;line-height:1.4;word-break:break-word}
    .phc-msg b{display:block;font:700 10px Sora,Inter,sans-serif;color:#7fd8ee;margin-bottom:2px}
    .phc-msg.mine{align-self:flex-end;background:linear-gradient(160deg,#10304a,#0c2236);border-color:#1f5a7a;padding-right:11px}
    .phc-msg.mine b{color:#9ff5ff}
    .phc-rep{position:absolute;top:6px;right:6px;width:20px;height:20px;border:0;background:none;color:#4d617d;cursor:pointer;padding:0}
    .phc-rep svg{width:13px;height:13px}.phc-rep:hover{color:#ff6b6b}
    .phc-err{min-height:0;color:#ff8a8a;font-size:11px}
    .phc-form{display:flex;gap:8px}
    .phc-form input,.phc-card input{flex:1;min-width:0;padding:11px 13px;border-radius:14px;border:1px solid #22324a;background:#0a101c;color:#fff;font-size:16px;outline:none}
    .phc-form input:focus,.phc-card input:focus{border-color:var(--c)}
    .phc-form button,.phc-card button.pri{padding:0 16px;min-height:44px;border-radius:14px;border:0;cursor:pointer;font:800 12px Sora,Inter,sans-serif;color:#04121c;background:linear-gradient(145deg,#7ff0ff,var(--c))}
    .phc-form button svg{width:18px;height:18px;fill:currentColor}
    .phc-form button:disabled,.phc-card button:disabled{opacity:.5}
    .phc-card{padding:14px;border-radius:16px;background:#0b1220;border:1px solid #1b293e;display:grid;gap:8px}
    .phc-card h4{margin:0;font:800 12px Sora,Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#cfe9f5}
    .phc-card p,.phc-card small{margin:0;font-size:12px;line-height:1.5;color:#8ea6c4}
    .phc-card form{display:flex;gap:8px}
    .phc-code{font:800 28px/1 Sora,Inter,sans-serif;letter-spacing:.22em;color:#fff;text-shadow:0 0 18px #08cfff66}
    .phc-row{display:flex;gap:8px;flex-wrap:wrap}
    .phc-row button{padding:9px 13px;border-radius:12px;border:1px solid #22324a;background:#0a101c;color:#cfe9f5;font:700 11px Inter,sans-serif;cursor:pointer}
    .phc-row button.go{border-color:var(--c);color:#04121c;background:linear-gradient(145deg,#7ff0ff,var(--c))}
    .phc-clockbox{display:flex;align-items:baseline;justify-content:space-between;padding:10px 12px;border-radius:12px;background:#08101c;border:1px dashed #1f5a7a}
    .phc-clockbox small{font:800 9px Sora,Inter,sans-serif;letter-spacing:.2em;color:var(--c)}
    .phc-clk{font:800 26px/1 Sora,Inter,sans-serif;color:#fff;font-variant-numeric:tabular-nums}
    .phc-status{font-size:12px;color:#9fdcf0}
    .phc-link{background:none;border:0;padding:0;color:var(--c);text-decoration:underline;font:inherit;cursor:pointer}
    .phc-reply{margin:0;font-size:13px;color:#cfe9f5;line-height:1.5}
    .phc-pick{display:flex;gap:10px;align-items:center;padding:8px;border-radius:14px;background:#0b1220;border:1px solid #1b293e;text-decoration:none;color:#fff}
    .phc-pick img{width:50px;height:70px;object-fit:cover;border-radius:9px;background:#16233a;flex:none}
    .phc-pick span{display:grid;gap:3px;min-width:0}.phc-pick b{font-size:13px}.phc-pick small{font-size:11px;color:#8ea6c4}
    .phc-count{position:fixed;inset:0;z-index:1200;display:none;place-items:center;pointer-events:none;background:radial-gradient(circle,#04121ccc 0,#04121c66 60%,transparent 100%)}
    .phc-count.on{display:grid}
    .phc-count div{display:grid;justify-items:center;gap:6px;text-align:center}
    .phc-count b{font:800 min(40vw,190px)/1 Sora,Inter,sans-serif;color:#fff;text-shadow:0 0 40px #08cfffcc,0 0 90px #2f6bff}
    .phc-count small{font:800 14px Sora,Inter,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#9ff5ff}
    .phc-toast{position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom,0px));transform:translate(-50%,16px);opacity:0;z-index:10000;padding:10px 15px;border-radius:14px;
      background:#0b1626;border:1px solid var(--ac,#08cfff);color:#fff;font:700 12px Sora,Inter,sans-serif;transition:all .3s;max-width:88vw;text-align:center}
    .phc-toast.in{opacity:1;transform:translate(-50%,0)}
    @media(min-width:800px){.phc-fab{bottom:24px;right:24px}.phc-pill{bottom:86px;right:24px}
      .phc-sheet{left:auto;right:20px;bottom:20px;width:410px;height:min(640px,82vh);border-radius:22px;border-bottom:1px solid #1d3a55}
      #phCommunity.open .phc-back{display:none}}
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'phCommunity';
  root.innerHTML = '<button class="phc-fab" aria-label="Open community hub">' + icon('chat') + '</button>' +
    '<button class="phc-pill" aria-label="Open watch party"><i></i><span></span></button><div class="phc-back"></div>' +
    '<section class="phc-sheet" role="dialog" aria-label="Community hub"><header><div class="phc-tabs">' +
    '<button data-tab="chat">Chat</button><button data-tab="party">Party</button><button data-tab="ai">Assistant</button></div>' +
    '<button class="phc-x" aria-label="Close">' + icon('close', true) + '</button></header><div class="phc-body"></div></section>' +
    '<div class="phc-count" aria-live="assertive"><div></div></div>';
  document.body.appendChild(root);
  const body = $('.phc-body', root);
  const countEl = $('.phc-count', root);

  // Party clock ticker: updates the on-screen clock and the big countdown / GO overlay.
  setInterval(() => {
    const guided = !!party && !!clock && !hasVideo();
    const pos = guided ? clockNow() : 0;
    const clk = $('.phc-clk');
    if (clk && clock) clk.textContent = fmtClock(pos);
    if (guided && clock.playing && pos < 0) cdState = 1;
    else if (cdState === 1 && guided && clock.playing && pos >= 0) { cdState = 2; goAt = performance.now(); buzz(); }
    else if (cdState === 1) cdState = 0;
    let html = '';
    if (cdState === 1) html = '<small>Starting in</small><b>' + Math.ceil(-pos) + '</b>';
    else if (cdState === 2) {
      if (performance.now() - goAt < 2200 && guided) html = '<b>GO!</b><small>Press play now</small>';
      else cdState = 0;
    }
    countEl.classList.toggle('on', !!html);
    if (html) $('div', countEl).innerHTML = html;
  }, 250);

  function updatePill() {
    const pill = $('.phc-pill', root);
    pill.classList.toggle('on', !!party);
    if (party) $('span', pill).textContent = 'PARTY ' + party.code + (statusShort ? ' · ' + statusShort : '');
  }
  function setOpen(v) {
    hubState.open = v;
    root.classList.toggle('open', v);
    if (v) renderTab();
    else if (hubState.chat) { hubState.chat.destroy(); hubState.chat = null; }
  }
  function signInPrompt() {
    body.innerHTML = '<div class="phc-card"><h4>Join the community</h4><p>Sign in to chat with other fans, start watch parties and get anime picks for your mood.</p>' +
      '<button class="pri" data-act="signin">Sign in</button></div>';
  }

  function renderTab() {
    if (hubState.chat) { hubState.chat.destroy(); hubState.chat = null; }
    root.querySelectorAll('.phc-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === hubState.tab));
    if (!token()) { signInPrompt(); return; }
    const r = route();
    if (hubState.tab === 'chat') {
      if (hubState.room === 'anime' && !r.animeId) hubState.room = 'global';
      body.innerHTML = '<div class="phc-chips"><button data-room="global" class="' + (hubState.room === 'global' ? 'on' : '') + '">Global</button>' +
        (r.animeId ? '<button data-room="anime" class="' + (hubState.room === 'anime' ? 'on' : '') + '">This anime</button>' : '') + '</div><div class="phc-slot" style="flex:1;min-height:0;display:flex;flex-direction:column"></div>';
      hubState.chat = mountChat($('.phc-slot', body), hubState.room === 'anime' && r.animeId ? 'anime-' + r.animeId : 'global');
    } else if (hubState.tab === 'party') {
      if (!party) {
        body.innerHTML = '<div class="phc-card"><h4>Start a watch party</h4><p>Open an episode, then start a party. Friends join with your code and watch together.</p>' +
          '<button class="pri" data-act="start" ' + (r.kind === 'watch' ? '' : 'disabled') + '>Start party for this episode</button>' +
          (r.kind === 'watch' ? '' : '<small>Open an episode first, then come back here.</small>') + '</div>' +
          '<div class="phc-card"><h4>Join a party</h4><form data-form="join"><input maxlength="6" placeholder="CODE" autocapitalize="characters" autocomplete="off" aria-label="Party code" style="text-transform:uppercase;letter-spacing:.2em">' +
          '<button class="pri" type="submit">Join</button></form><div class="phc-err" data-join-err></div></div>';
      } else {
        const guidedUi = r.kind === 'watch' && !hasVideo();
        const clockBox = guidedUi
          ? '<div class="phc-clockbox"><small>PARTY CLOCK</small><b class="phc-clk">' + fmtClock(clockNow()) + '</b></div>' +
            (party.is_host
              ? '<div class="phc-row"><button class="go" data-act="c-start">Start together</button><button data-act="c-pause">Pause</button><button data-act="c-resume">Resume</button></div>' +
                '<small>This episode plays in an embedded player the site cannot control. Press Start together: everyone gets a 5 second countdown, then presses play at GO. Use Pause and Resume to stop and restart the clock.</small>'
              : '<small>This episode plays in an embedded player the site cannot control. When the host starts, press play at GO, and use the clock to stay together.</small>')
          : '';
        body.innerHTML = '<div class="phc-card"><h4>' + (party.is_host ? 'Your party' : 'Party hosted by ' + esc(party.host || 'a friend')) + '</h4><div class="phc-code">' + esc(party.code) + '</div>' +
          '<div class="phc-status">' + statusHtml + '</div>' + clockBox + '<div class="phc-row"><button data-act="copy">Copy invite</button><button data-act="leave">' + (party.is_host ? 'End party' : 'Leave') + '</button></div></div>' +
          '<div class="phc-slot" style="flex:1;min-height:200px;display:flex;flex-direction:column"></div>';
        hubState.chat = mountChat($('.phc-slot', body), 'party-' + party.code);
      }
    } else {
      body.innerHTML = '<div class="phc-chips">' + ['Sad', 'Funny', 'Action', 'Romance', 'Chill', 'Scary', 'Adventure'].map((m) => '<button data-mood="' + m + '">' + m + '</button>').join('') + '</div>' +
        '<form class="phc-form" data-form="ai"><input maxlength="300" placeholder="How are you feeling? e.g. something funny" autocomplete="off" aria-label="Your mood"><button type="submit" aria-label="Ask">' + icon('send') + '</button></form>' +
        '<div class="phc-ai-out" style="display:grid;gap:8px"><div class="phc-note">Tell me your mood or a genre and I will pick from the Prime Hindi library.</div></div>';
    }
  }

  async function ask(message) {
    const out = $('.phc-ai-out', body);
    if (!out) return;
    out.innerHTML = '<div class="phc-note">Finding picks…</div>';
    try {
      const d = await api('/api/community/assistant', { method: 'POST', body: JSON.stringify({ message }) });
      if (!$('.phc-ai-out', body)) return;
      out.innerHTML = '<p class="phc-reply">' + esc(d.reply) + '</p>' + (d.picks || []).map((p) => {
        const img = /^(https?:)?\//.test(p.poster_url || '') ? '<img loading="lazy" alt="" src="' + esc(p.poster_url) + '" onerror="this.style.visibility=\'hidden\'">' : '<img alt="" style="visibility:hidden">';
        const meta = (p.genres || []).concat(p.rating ? ['★ ' + p.rating] : [], p.hindi_dub ? ['Hindi dub'] : []).map(esc).join(' · ');
        return '<a class="phc-pick" href="#/anime/' + p.id + '" data-close>' + img + '<span><b>' + esc(p.title) + '</b><small>' + meta + '</small></span></a>';
      }).join('');
    } catch (e) {
      if ($('.phc-ai-out', body)) $('.phc-ai-out', body).innerHTML = '<div class="phc-err">' + esc(e.message) + '</div>';
    }
  }

  root.addEventListener('click', async (ev) => {
    const t = ev.target;
    if (t.closest('.phc-fab') || t.closest('.phc-pill')) {
      if (t.closest('.phc-pill')) hubState.tab = 'party';
      setOpen(true);
      return;
    }
    if (t.closest('.phc-x') || t.classList.contains('phc-back')) { setOpen(false); return; }
    const tab = t.closest('[data-tab]');
    if (tab) { hubState.tab = tab.dataset.tab; renderTab(); return; }
    const room = t.closest('[data-room]');
    if (room) { hubState.room = room.dataset.room; renderTab(); return; }
    const mood = t.closest('[data-mood]');
    if (mood) { ask('I want something ' + mood.dataset.mood.toLowerCase()); return; }
    if (t.closest('[data-close]')) { setTimeout(() => setOpen(false), 50); return; }
    const act = t.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'signin') { setOpen(false); location.hash = '#/signin'; }
    else if (a === 'start') {
      const r = route();
      if (r.kind !== 'watch') return;
      act.disabled = true;
      try { enterParty(await api('/api/community/party', { method: 'POST', body: JSON.stringify({ anime_id: r.animeId, episode: r.ep }) })); renderTab(); } catch (e) { toast(e.message); act.disabled = false; }
    } else if (a === 'leave') {
      const wasHost = party && party.is_host;
      const code = party && party.code;
      if (wasHost) { try { await api('/api/community/party/' + code, { method: 'DELETE' }); } catch { /* party expires on its own */ } }
      leaveLocal();
    } else if (a === 'copy') {
      const text = 'Join my Prime Hindi watch party! Code: ' + party.code + ' at ' + location.origin;
      try { await navigator.clipboard.writeText(text); toast('Invite copied'); } catch { prompt('Copy your invite:', text); }
    } else if (a === 'go' && party && party.anime_id != null) {
      location.hash = '#/watch/' + party.anime_id + '/' + (party.episode || 1);
      setOpen(false);
    } else if (a === 'syncplay') {
      const v = document.querySelector('video');
      if (v && party) { try { v.currentTime = party.position || 0; } catch { /* ignore */ } v.play().catch(() => {}); }
    } else if (a === 'c-start' || a === 'c-pause' || a === 'c-resume') {
      if (!party || !party.is_host) return;
      act.disabled = true;
      try {
        if (a === 'c-start') { cdState = 1; await clockPost(true, -5); setOpen(false); }
        else if (a === 'c-pause') { await clockPost(false, Math.max(0, clockNow())); toast('Clock paused. Pause your player too.'); }
        else { await clockPost(true, Math.max(0, clockNow())); toast('Clock running. Press play on your player.'); }
      } catch (e) { cdState = 0; toast(e.message); }
      act.disabled = false;
    }
  });
  root.addEventListener('submit', async (ev) => {
    const form = ev.target.closest('[data-form]');
    if (!form) return;
    if (form.dataset.form === 'join') {
      ev.preventDefault();
      const code = $('input', form).value.trim().toUpperCase();
      const errEl = $('[data-join-err]', body);
      if (!/^[A-Z0-9]{6}$/.test(code)) { errEl.textContent = 'Party codes have 6 letters or numbers.'; return; }
      try { enterParty(await api('/api/community/party/' + code)); renderTab(); } catch (e) { errEl.textContent = e.message; }
    } else if (form.dataset.form === 'ai') {
      ev.preventDefault();
      const input = $('input', form);
      const msg = input.value.trim();
      if (msg) ask(msg);
    }
  });
  window.addEventListener('hashchange', () => { if (hubState.open && (hubState.tab === 'chat' || hubState.tab === 'party')) renderTab(); });
  window.addEventListener('storage', () => { if (!token() && party) leaveLocal(); });
  document.addEventListener('prime-hindi-account-changed', () => { if (!token() && party) leaveLocal(); if (hubState.open) renderTab(); });

  const saved = sessionStorage.getItem('ph_party');
  if (saved && token()) { party = { code: saved }; partyTick(); updatePill(); }
})();
