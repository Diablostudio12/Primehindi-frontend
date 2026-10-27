(() => {
  'use strict';
  const colors = ['#2F6BFF', '#7048FF', '#087F8C', '#B45309', '#BE185D', '#0F766E'];
  const token = () => localStorage.getItem('pdi_stream_token') || '';
  const readUser = () => {
    try { return JSON.parse(localStorage.getItem('pdi_stream_user') || '{}') || {}; }
    catch { return {}; }
  };
  const initial = (name) => String(name || 'A').trim().charAt(0).toUpperCase() || 'A';
  const escapeText = (value) => String(value ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const syncHeader = () => {
    const button = document.getElementById('accountBtn');
    if (!button) return;
    const signedIn = !!token();
    const user = readUser();
    const name = user.display_name || user.displayName || user.username || 'User';
    const letter = initial(name);
    const photo = user.avatarUrl || user.avatar_url || user.profile_photo_url || user.avatar || '';
    button.href = signedIn ? '#/profile' : '#/signin';
    button.classList.add('account-avatar-only');
    button.classList.toggle('account-signed-in', signedIn);
    button.setAttribute('aria-label', signedIn ? 'Your profile' : 'Sign in');
    button.title = signedIn ? 'Your profile' : 'Sign in';
    button.innerHTML = photo
      ? '<img class="header-account-avatar" src="' + String(photo).replace(/[&<>"]/g, '') + '" alt="" onerror="this.outerHTML=\'<span class=&quot;header-account-initial&quot;>' + escapeText(letter) + '</span>\'">'
      : '<span class="header-account-initial">' + escapeText(letter) + '</span>';
    const logout = document.getElementById('accountLogoutBtn');
    if (logout) logout.remove();
  };
  const setText = (element, value) => { if (element && element.textContent !== value) element.textContent = value; };
  const localCount = (key, uniqueAnime) => {
    try {
      const rows = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(rows)) return 0;
      if (!uniqueAnime) return rows.length;
      return new Set(rows.map(x => String(x && typeof x === 'object' ? (x.animeId ?? x.id ?? '') : x)).filter(Boolean)).size;
    } catch { return 0; }
  };
  const mountStats = async () => {
    const page = document.querySelector('#app .profile-page');
    if (!page || !token()) return;
    const currentToken = token();
    let panel = page.querySelector('#phWatchStats');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'phWatchStats';
      panel.className = 'ph-watch-stats';
      panel.innerHTML = '<div class="ph-watch-stats-heading"><div><span>YOUR ACTIVITY</span><h2>Watch statistics</h2></div><small>Personal overview</small></div><div class="ph-watch-stats-grid"><article><span>Watch history</span><strong data-stat="history">—</strong><small>Titles opened on this device</small></article><article><span>My List</span><strong data-stat="list">—</strong><small>Saved titles on this device</small></article><article><span>Episodes tracked</span><strong data-stat="episodes">—</strong><small>Saved playback progress</small></article></div>';
      const identity = page.querySelector('.profile-identity');
      if (identity) identity.insertAdjacentElement('afterend', panel);
      else page.prepend(panel);
    }
    setText(panel.querySelector('[data-stat="history"]'), String(localCount('primeHindiWatchHistory', true)));
    setText(panel.querySelector('[data-stat="list"]'), String(localCount('primeHindiWatchlist', true)));
    // The app MutationObserver calls mountStats after DOM changes. Fetch once per
    // profile panel and session token, otherwise this request's own DOM updates loop.
    // Global guard survives profile-panel re-renders and duplicate script initializations.
    // Keep stats to one request per auth token for this page lifetime.
    if (window.__phStatsRequestToken === currentToken) return;
    window.__phStatsRequestToken = currentToken;
    panel.dataset.statsToken = currentToken;
    try {
      const response = await fetch('/api/me/stats', { headers: { Authorization: 'Bearer ' + currentToken }, cache: 'no-store' });
      if (response.status === 401) {
        if (token() === currentToken) {
          localStorage.removeItem('pdi_stream_token');
          localStorage.removeItem('pdi_stream_user');
          syncHeader();
        }
        return;
      }
      if (!response.ok) throw new Error('stats unavailable');
      const stats = await response.json();
      if (!panel.isConnected || token() !== currentToken) return;
      setText(panel.querySelector('[data-stat="episodes"]'), String(Number(stats.episodes_started) || 0));
    } catch {
      const item = panel.querySelector('[data-stat="episodes"]');
      setText(item, '—');
    }
  };
  const style = document.createElement('style');
  style.textContent = `
    header #accountBtn.account-signed-in{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;min-width:42px;max-width:42px;padding:0;border-radius:50%;overflow:hidden}header #accountBtn .ph-header-account-name{display:none!important}
    .ph-header-avatar{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:50%;background:var(--avatar-color,#2F6BFF);color:#fff;font:800 14px/1 Sora,Inter,sans-serif;border:1px solid #ffffff35;box-shadow:0 3px 12px #0004}
    .ph-header-account-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px}
    .ph-header-logout{flex:none;width:36px;height:38px;border:1px solid var(--ln);border-radius:11px;color:var(--sv);background:var(--cd)}
    .ph-header-logout:hover{color:#fff;border-color:var(--ac);background:#17294a}
    .ph-watch-stats{margin:0 0 18px;padding:18px;background:linear-gradient(135deg,#111b2e,#101522);border:1px solid #263754;border-radius:19px}
    .ph-watch-stats-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
    .ph-watch-stats-heading span{font:800 9px Sora,Inter,sans-serif;letter-spacing:.16em;color:#82aaff}
    .ph-watch-stats-heading h2{font:700 18px Sora,Inter,sans-serif;margin-top:4px}
    .ph-watch-stats-heading>small{font-size:10px;white-space:nowrap}
    .ph-watch-stats-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
    .ph-watch-stats-grid article{min-width:0;padding:12px 10px;border:1px solid #273752;border-radius:13px;background:#0b111d;display:grid;gap:5px}
    .ph-watch-stats-grid article>span{font-size:10px;color:#aab8d0}
    .ph-watch-stats-grid article>strong{font:800 clamp(20px,4vw,27px)/1.1 Sora,Inter,sans-serif;color:#fff;overflow-wrap:anywhere}
    .ph-watch-stats-grid article>small{font-size:9px;line-height:1.35}
    @media(max-width:430px){header #accountBtn.account-signed-in{width:36px;height:36px;min-width:36px;max-width:36px;padding:0}header #accountBtn .ph-header-avatar{width:100%;height:100%}.ph-header-logout{display:none!important}.ph-watch-stats{padding:13px;border-radius:16px}.ph-watch-stats-grid{gap:6px}.ph-watch-stats-grid article{padding:10px 7px}.ph-watch-stats-grid article>span{font-size:9px}.ph-watch-stats-grid article>small{font-size:8px}}
  `;
  document.head.appendChild(style);
  const app = document.getElementById('app');
  if (app) new MutationObserver(() => { syncHeader(); mountStats(); }).observe(app, { childList: true, subtree: true });
  // The main router calls syncAccountButton during navigation; observing the button's
  // own children here would create a mutation loop, so update on route/storage events instead.
  window.addEventListener('storage', syncHeader);
  window.addEventListener('hashchange', () => { syncHeader(); mountStats(); });
  document.addEventListener('prime-hindi-account-changed', syncHeader);
  const header = document.querySelector('body > header');
  const accountButton = document.getElementById('accountBtn');
  const notificationButton = document.getElementById('headerNotifications');
  const ageToggle = document.getElementById('headerAgeToggle');
  if (header && accountButton && notificationButton && ageToggle) {
    accountButton.insertAdjacentElement('afterend', notificationButton);
    notificationButton.insertAdjacentElement('afterend', ageToggle);
  }
  if (notificationButton && !notificationButton.dataset.wired) {
    notificationButton.dataset.wired = '1';
    notificationButton.addEventListener('click', () => {
      const existing = document.getElementById('pdiNotifToggle');
      if (existing) existing.click();
      else {
        const panel = document.getElementById('pdiNotificationWidget');
        if (panel) panel.scrollIntoView({behavior:'smooth',block:'end'});
        else window.dispatchEvent(new CustomEvent('prime-hindi-open-notifications'));
      }
    });
  }
  if (ageToggle && !ageToggle.dataset.wired) {
    ageToggle.dataset.wired = '1';
    const key = 'primeHindi18PlusEnabled';
    const applyAge = value => {
      ageToggle.setAttribute('aria-pressed', value ? 'true' : 'false');
      document.body.classList.toggle('ph-adult-content-enabled', !!value);
      try { localStorage.setItem(key, value ? '1' : '0'); } catch {}
    };
    let enabled = false;
    try { enabled = localStorage.getItem(key) === '1'; } catch {}
    applyAge(enabled);
    ageToggle.addEventListener('click', () => applyAge(ageToggle.getAttribute('aria-pressed') !== 'true'));
  }
  syncHeader();
  if (token()) {
    fetch('/api/me', { headers: { Authorization: 'Bearer ' + token() }, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('session invalid');
        const user = await response.json();
        if (token()) localStorage.setItem('pdi_stream_user', JSON.stringify(user));
        syncHeader();
      })
      .catch(() => {
        localStorage.removeItem('pdi_stream_token');
        localStorage.removeItem('pdi_stream_user');
        syncHeader();
      });
  }
  mountStats();
})();
