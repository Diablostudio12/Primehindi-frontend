// Prime Hindi "Hunter License": XP, levels, rank titles, badges, daily streak and the Hall of Legends.
// Additive: mounts on the profile page only, and fails silently if the API is unreachable.
(() => {
  if (window.__phGamify) return;
  window.__phGamify = true;
  const TOKEN_KEY = 'pdi_stream_token';
  const token = () => localStorage.getItem(TOKEN_KEY) || '';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Number(n || 0).toLocaleString('en-IN');
  const api = async (path, opts = {}) => {
    const r = await fetch(path, { ...opts, headers: { Authorization: 'Bearer ' + token(), ...(opts.headers || {}) } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  };
  const ICONS = {
    play: 'M8 5v14l11-7z',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    crown: 'M3 18h18l-1.5-10-5 4L12 5 9.5 12l-5-4z',
    star: 'M12 2l3 7 7 .6-5.3 4.7 1.6 7L12 17.8 5.7 21.3l1.6-7L2 9.6 9 9z',
    chat: 'M4 5h16v11H9l-5 4z',
    bookmark: 'M6 3h12v18l-6-4-6 4z',
    flame: 'M12 2c1 4-3 5-3 9a4 4 0 0 0 8 0c0-2-1-3-2-4 0 2-1 3-2 3 1-3 0-6-1-8z'
  };
  const BADGE_ICON = {
    'first-blood': 'play', 'binge-mode': 'bolt', marathoner: 'crown', critic: 'star', 'crowd-voice': 'chat',
    collector: 'bookmark', 'on-fire': 'flame', unstoppable: 'flame', legendary: 'crown'
  };
  const icon = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICONS[name] || ICONS.star) + '"/></svg>';

  let checkinTok = '';
  let checkinP = null;
  const toast = (text) => {
    const el = document.createElement('div');
    el.className = 'phg-toast';
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('phg-toast-in'), 30);
    setTimeout(() => { el.classList.remove('phg-toast-in'); setTimeout(() => el.remove(), 400); }, 3800);
  };
  const checkin = () => {
    const tk = token();
    if (!tk) return Promise.resolve(null);
    if (checkinP && checkinTok === tk) return checkinP;
    checkinTok = tk;
    checkinP = api('/api/gamify/checkin', { method: 'POST' })
      .then((d) => {
        const today = new Date().toLocaleDateString('en-CA');
        if (localStorage.getItem('ph_gm_day') !== today) {
          localStorage.setItem('ph_gm_day', today);
          toast('Daily check-in +' + 15 + ' XP' + (d.streak > 1 ? ' · ' + d.streak + '-day streak' : ''));
        }
        return d;
      })
      .catch(() => null);
    return checkinP;
  };

  const view = (me, top) => {
    const pct = Math.round((me.progress || 0) * 100);
    const got = me.badges.filter((b) => b.unlocked).length;
    const badges = me.badges.map((b) =>
      '<div class="phg-badge' + (b.unlocked ? ' on' : '') + '" title="' + esc(b.desc) + '">' +
      '<span class="phg-bi">' + icon(BADGE_ICON[b.id]) + '</span><b>' + esc(b.name) + '</b><small>' + esc(b.desc) + '</small></div>').join('');
    const rows = top.length
      ? top.map((r, i) =>
        '<li' + (r.name === me.name ? ' class="me"' : '') + '><i>' + (i + 1) + '</i><span>' + esc(r.name) +
        '<small>Lv ' + r.level + ' · ' + esc(r.rank) + '</small></span><b>' + fmt(r.xp) + ' XP</b></li>').join('')
      : '<li class="empty">No legends yet. Be the first!</li>';
    return (
      '<div class="phg-top">' +
      '<div class="phg-hex"><small>LV</small><strong>' + me.level + '</strong></div>' +
      '<div class="phg-id"><span class="phg-kicker">HUNTER LICENSE</span><h2>' + esc(me.rank) + '</h2><small>' + fmt(me.xp) + ' XP total</small></div>' +
      '<div class="phg-streak' + (me.streak > 0 ? ' hot' : '') + '">' + icon('flame') + '<strong>' + me.streak + '</strong><small>day streak</small></div>' +
      '</div>' +
      '<div class="phg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><div class="phg-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="phg-barinfo"><span>' + fmt(me.xp - me.xp_floor) + ' / ' + fmt(me.xp_next - me.xp_floor) + ' XP</span><span>to Level ' + (me.level + 1) + '</span></div>' +
      '<h3>Badges <small>' + got + '/' + me.badges.length + '</small></h3><div class="phg-badges">' + badges + '</div>' +
      '<h3>Hall of Legends <small>Top 10</small></h3><ol class="phg-board">' + rows + '</ol>' +
      '<p class="phg-hint">Earn XP by watching episodes, reviewing, commenting, saving titles and visiting daily.</p>'
    );
  };

  const mount = async () => {
    const page = document.querySelector('#app .profile-page');
    if (!page || !token()) return;
    let panel = page.querySelector('#phGamify');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'phGamify';
      panel.className = 'phg';
      panel.innerHTML = '<div class="phg-loading">Loading your progress…</div>';
      const identity = page.querySelector('.profile-identity');
      if (identity) identity.insertAdjacentElement('afterend', panel);
      else page.prepend(panel);
    }
    const tk = token();
    try {
      await checkin();
      const [me, board] = await Promise.all([
        api('/api/gamify/me'),
        fetch('/api/gamify/leaderboard').then((r) => r.json()).catch(() => ({ top: [] }))
      ]);
      if (!panel.isConnected || token() !== tk) return;
      panel.innerHTML = view(me, board.top || []);
    } catch {
      if (panel.isConnected) panel.innerHTML = '<div class="phg-loading">Progress is unavailable right now.</div>';
    }
  };

  const style = document.createElement('style');
  style.textContent = `
    .phg{--g:var(--ac,#08cfff);margin:0 0 18px;padding:18px;border-radius:20px;position:relative;overflow:hidden;
      background:radial-gradient(120% 90% at 100% 0%,#0b2a3f 0%,transparent 55%),linear-gradient(160deg,#0e1626,#0a0f1b);
      border:1px solid #1d3a55;box-shadow:0 0 0 1px #08cfff14,0 14px 40px #0007}
    .phg:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;
      background:repeating-linear-gradient(0deg,transparent 0 3px,#08cfff10 3px 4px)}
    .phg>*{position:relative}
    .phg-loading{padding:18px 4px;color:#8ea6c4;font-size:13px}
    .phg-top{display:flex;align-items:center;gap:14px}
    .phg-hex{flex:none;width:68px;height:76px;display:grid;place-content:center;text-align:center;color:#04121c;
      background:linear-gradient(145deg,#7ff0ff,var(--g) 55%,#2f6bff);clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%);
      filter:drop-shadow(0 0 10px #08cfff88)}
    .phg-hex small{font:800 9px Sora,Inter,sans-serif;letter-spacing:.2em;margin-bottom:-2px}
    .phg-hex strong{font:800 28px/1 Sora,Inter,sans-serif}
    .phg-id{min-width:0;flex:1}
    .phg-kicker{font:800 9px Sora,Inter,sans-serif;letter-spacing:.2em;color:var(--g)}
    .phg-id h2{font:800 22px/1.15 Sora,Inter,sans-serif;margin:3px 0;color:#fff;text-shadow:0 0 18px #08cfff55}
    .phg-id small{color:#8ea6c4;font-size:11px}
    .phg-streak{flex:none;display:grid;justify-items:center;gap:1px;padding:8px 10px;border-radius:14px;background:#0b1220;border:1px solid #22324a;color:#5d6b82}
    .phg-streak svg{width:22px;height:22px;fill:currentColor}
    .phg-streak strong{font:800 18px/1 Sora,Inter,sans-serif;color:#cfd8e6}
    .phg-streak small{font-size:9px}
    .phg-streak.hot{color:#ff8a3d;border-color:#ff8a3d55;box-shadow:0 0 16px #ff8a3d33}
    .phg-streak.hot strong{color:#fff}
    .phg-bar{margin-top:16px;height:12px;border-radius:99px;background:#0a1120;border:1px solid #22324a;overflow:hidden;
      background-image:repeating-linear-gradient(90deg,transparent 0 19px,#ffffff10 19px 20px)}
    .phg-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#2f6bff,var(--g),#9ff5ff);box-shadow:0 0 14px #08cfffaa;transition:width .8s cubic-bezier(.2,.8,.2,1)}
    .phg-barinfo{display:flex;justify-content:space-between;margin-top:6px;font-size:10px;color:#8ea6c4}
    .phg h3{display:flex;align-items:baseline;justify-content:space-between;margin:20px 0 10px;font:800 11px Sora,Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#cfe9f5}
    .phg h3 small{font:600 10px Inter,sans-serif;letter-spacing:0;color:#7f93ad;text-transform:none}
    .phg-badges{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    .phg-badge{display:grid;justify-items:center;gap:4px;text-align:center;padding:11px 6px;border-radius:14px;border:1px dashed #26364d;background:#0a101c;opacity:.5;filter:grayscale(1)}
    .phg-badge.on{opacity:1;filter:none;border-style:solid;border-color:#1f5a7a;background:linear-gradient(160deg,#0f2438,#0a1522);box-shadow:0 0 14px #08cfff1f}
    .phg-bi{width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#16233a;color:#6f86a6}
    .phg-badge.on .phg-bi{background:linear-gradient(145deg,#2f6bff,var(--g));color:#04121c}
    .phg-bi svg{width:18px;height:18px;fill:currentColor}
    .phg-badge b{font:700 11px/1.2 Sora,Inter,sans-serif;color:#fff}
    .phg-badge small{font-size:9px;line-height:1.3;color:#8ea6c4}
    .phg-board{list-style:none;margin:0;padding:0;display:grid;gap:6px}
    .phg-board li{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:12px;background:#0a101c;border:1px solid #1b293e}
    .phg-board li.me{border-color:var(--g);box-shadow:0 0 14px #08cfff2a}
    .phg-board li.empty{justify-content:center;color:#8ea6c4;font-size:12px}
    .phg-board i{flex:none;width:24px;height:24px;display:grid;place-items:center;border-radius:8px;background:#16233a;font:800 11px Sora,Inter,sans-serif;color:#9fdcf0;font-style:normal}
    .phg-board li:nth-child(1) i{background:#f5c542;color:#2a1d00}
    .phg-board li:nth-child(2) i{background:#cfd6e2;color:#1b2230}
    .phg-board li:nth-child(3) i{background:#d08b52;color:#2a1405}
    .phg-board li>span{flex:1;min-width:0;display:grid;font-size:13px;font-weight:600;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .phg-board li>span small{font-size:10px;font-weight:500;color:#7f93ad}
    .phg-board b{flex:none;font:800 12px Sora,Inter,sans-serif;color:var(--g)}
    .phg-hint{margin:14px 0 0;font-size:10px;color:#6f86a6;line-height:1.5}
    .phg-toast{position:fixed;left:50%;bottom:92px;transform:translate(-50%,20px);opacity:0;z-index:9999;padding:11px 16px;border-radius:14px;
      background:#0b1626;border:1px solid var(--ac,#08cfff);color:#fff;font:700 12px Sora,Inter,sans-serif;box-shadow:0 0 22px #08cfff55;transition:all .35s ease;max-width:90vw;text-align:center}
    .phg-toast.phg-toast-in{opacity:1;transform:translate(-50%,0)}
    @media(max-width:380px){.phg{padding:14px}.phg-hex{width:58px;height:66px}.phg-hex strong{font-size:23px}.phg-id h2{font-size:19px}}
  `;
  document.head.appendChild(style);

  const app = document.getElementById('app');
  if (app) {
    // Route-level replacements only (same approach as account-enhancements.js): watching every
    // descendant would make our own re-render retrigger the observer.
    new MutationObserver((records) => {
      if (!records.some((record) => record.target === app)) return;
      mount();
    }).observe(app, { childList: true });
  }
  window.addEventListener('hashchange', mount);
  window.addEventListener('storage', mount);
  document.addEventListener('prime-hindi-account-changed', () => { checkin(); mount(); });
  checkin();
  mount();
})();
