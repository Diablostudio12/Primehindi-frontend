(() => {
  'use strict';

  const token = () => localStorage.getItem('pdi_stream_token') || '';
  const readUser = () => {
    try { return JSON.parse(localStorage.getItem('pdi_stream_user') || '{}') || {}; }
    catch { return {}; }
  };
  const initial = (name) => String(name || 'A').trim().charAt(0).toUpperCase() || 'A';
  const escapeText = (value) => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const BANNER_PRESETS = [
    { name: 'Shadow Monarch', url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1600&q=80' },
    { name: 'Cyber Neon Tokyo', url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80' },
    { name: 'Crimson Flame', url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1600&q=80' },
    { name: 'Astral Cosmos', url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1600&q=80' }
  ];

  const getAnimeCatalog = () => {
    if (typeof window.A !== 'undefined' && Array.isArray(window.A) && window.A.length) return window.A;
    try {
      const cached = JSON.parse(localStorage.getItem('primeHindiCatalogCache') || '[]');
      if (Array.isArray(cached) && cached.length) return cached;
    } catch {}
    return [];
  };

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

  /* Local status management for Watching, Plan to Watch, Completed, Dropped */
  const getLibraryStatus = () => {
    try {
      return JSON.parse(localStorage.getItem('primeHindiAnimeStatus') || '{}') || {};
    } catch { return {}; }
  };

  const saveLibraryStatus = (data) => {
    try { localStorage.setItem('primeHindiAnimeStatus', JSON.stringify(data)); } catch {}
  };

  const getFavorites = () => {
    try {
      const f = JSON.parse(localStorage.getItem('primeHindiFavorites') || '[]');
      return Array.isArray(f) ? f.map(String) : [];
    } catch { return []; }
  };

  const saveFavorites = (list) => {
    try { localStorage.setItem('primeHindiFavorites', JSON.stringify(list.slice(0, 5))); } catch {}
  };

  const getCoverBanner = () => {
    return localStorage.getItem('primeHindiCoverBanner') || BANNER_PRESETS[0].url;
  };

  const getAvatarFrame = () => {
    return localStorage.getItem('primeHindiAvatarFrame') || 'vip';
  };

  /* Mount Personal Anime Hub into profile */
  let activeHubTab = 'watching';

  const mountAnimeHub = () => {
    const page = document.querySelector('#app .profile-page');
    if (!page || !token()) return;

    let hub = page.querySelector('#phAnimeHub');
    if (!hub) {
      hub = document.createElement('div');
      hub.id = 'phAnimeHub';
      hub.className = 'ph-anime-hub';
      
      const identity = page.querySelector('.profile-identity');
      if (identity) identity.insertAdjacentElement('beforebegin', hub);
      else page.prepend(hub);
    }

    const user = readUser();
    const name = user.display_name || user.displayName || user.username || 'Anime Fan';
    const email = user.email || '';
    const bannerUrl = getCoverBanner();
    const frame = getAvatarFrame();
    const photo = user.avatarUrl || user.avatar_url || user.profile_photo_url || user.pendingAvatar || '';
    const letter = initial(name);

    // Frame styling & Tier label
    const tierMeta = {
      vip: { label: '👑 VIP LEGEND', sub: 'Infinite Streaming', class: 'frame-vip' },
      pro: { label: '⚡ ANIME OTAKU', sub: 'Prime Member', class: 'frame-pro' },
      free: { label: '🛡️ EXPLORER', sub: 'Standard Pass', class: 'frame-free' }
    }[frame] || { label: '👑 VIP LEGEND', sub: 'Infinite Streaming', class: 'frame-vip' };

    // Catalog & status resolution
    const catalog = getAnimeCatalog();
    const statusData = getLibraryStatus();
    const favorites = getFavorites();

    // Populate auto-status from history and watchlist
    let history = [];
    try { history = JSON.parse(localStorage.getItem('primeHindiWatchHistory') || '[]'); } catch {}
    let watchlist = [];
    try {
      const rawWl = JSON.parse(localStorage.getItem('primeHindiWatchlist') || '[]');
      watchlist = Array.isArray(rawWl) ? rawWl.map(x => String(typeof x === 'object' ? (x.id ?? x.animeId ?? x.slug) : x)) : [];
    } catch {}

    const allAnimeMap = new Map();
    catalog.forEach(a => {
      const idStr = String(a.i ?? a.id ?? a.slug);
      allAnimeMap.set(idStr, a);
    });

    // Merge history into Watching
    history.forEach(h => {
      const idStr = String(h.animeId);
      if (!statusData[idStr]) {
        const a = allAnimeMap.get(idStr);
        const total = a?.n || a?.episodes?.length || 12;
        const ep = Number(h.episode) || 1;
        statusData[idStr] = {
          status: ep >= total ? 'completed' : 'watching',
          currentEp: ep,
          totalEps: total,
          updatedAt: h.updatedAt || Date.now()
        };
      }
    });

    // Merge watchlist into Plan to Watch
    watchlist.forEach(idStr => {
      if (!statusData[idStr]) {
        statusData[idStr] = { status: 'plan', currentEp: 0, totalEps: 12, updatedAt: Date.now() };
      }
    });

    // Filter items by status
    const getItemsForTab = (tab) => {
      return Object.entries(statusData)
        .filter(([_, v]) => v && v.status === tab)
        .map(([id, v]) => ({ id, ...v, anime: allAnimeMap.get(id) || { t: 'Anime #' + id, i: id, posterUrl: '' } }))
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    };

    const watchingList = getItemsForTab('watching');
    const planList = getItemsForTab('plan');
    const completedList = getItemsForTab('completed');
    const droppedList = getItemsForTab('dropped');

    const counts = {
      watching: watchingList.length,
      plan: planList.length,
      completed: completedList.length,
      dropped: droppedList.length
    };

    // Render Favorites Items
    const favItems = favorites.map(id => allAnimeMap.get(id)).filter(Boolean);

    // Build Hub HTML
    hub.innerHTML = `
      <!-- 1. Panoramic Cover Banner -->
      <div class="ph-hub-banner" style="background-image: linear-gradient(180deg, rgba(10,13,20,0.2) 0%, rgba(10,13,20,0.92) 100%), url('${escapeText(bannerUrl)}')">
        <div class="ph-banner-overlay">
          <button type="button" class="ph-change-banner-btn" id="phChangeBannerBtn">
            <span>🎨</span> Change Cover Banner
          </button>
        </div>
      </div>

      <!-- 2. Profile Identity Hub -->
      <div class="ph-hub-user-bar">
        <div class="ph-hub-avatar-wrap ${tierMeta.class}" id="phAvatarFrameTrigger" title="Click to change your Avatar Frame">
          ${photo 
            ? `<img class="ph-hub-avatar-img" src="${escapeText(photo)}" alt="${escapeText(name)}" onerror="this.outerHTML='<span class=\\'ph-hub-avatar-fallback\\'>${escapeText(letter)}</span>'">`
            : `<span class="ph-hub-avatar-fallback">${escapeText(letter)}</span>`
          }
          <div class="ph-hub-frame-badge">${frame.toUpperCase()}</div>
        </div>

        <div class="ph-hub-user-details">
          <div class="ph-hub-user-title-row">
            <h1 class="ph-hub-username">${escapeText(name)}</h1>
            <span class="ph-hub-tier-pill ${tierMeta.class}">${tierMeta.label}</span>
          </div>
          <p class="ph-hub-email">${escapeText(email || 'Verified Anime Member')} • <span>${tierMeta.sub}</span></p>
        </div>
      </div>

      <!-- 3. Top Favorites Shelf -->
      <section class="ph-hub-favorites-shelf">
        <div class="ph-shelf-header">
          <div class="ph-shelf-title">
            <span>⭐</span>
            <h2>Top Favorites</h2>
          </div>
          <button type="button" class="ph-btn-subtle" id="phAddFavBtn">+ Pin Favorite</button>
        </div>
        <div class="ph-fav-grid">
          ${favItems.length ? favItems.map(a => `
            <div class="ph-fav-card">
              <a href="#/anime/${a.i ?? a.id ?? a.slug}" class="ph-fav-poster">
                ${a.posterUrl || a.poster_url 
                  ? `<img src="${escapeText(a.posterUrl || a.poster_url)}" alt="${escapeText(a.t || a.title)}" loading="lazy">`
                  : `<div class="ph-fav-placeholder">✦</div>`
                }
                <span class="ph-fav-star">★ ${(a.r || a.rating || '9.2')}</span>
              </a>
              <div class="ph-fav-copy">
                <strong>${escapeText(a.t || a.title || 'Anime')}</strong>
                <a href="#/watch/${a.i ?? a.id ?? a.slug}/1" class="ph-fav-play-btn">▶ Watch</a>
              </div>
            </div>
          `).join('') : `
            <div class="ph-fav-empty">
              <p>No favorite anime pinned yet. Click <strong>+ Pin Favorite</strong> to showcase your top titles here!</p>
            </div>
          `}
        </div>
      </section>

      <!-- 4. Interactive Watchlist & Progress Hub Tabs -->
      <section class="ph-hub-library-section">
        <div class="ph-tabs-bar">
          <button type="button" class="ph-tab-btn ${activeHubTab === 'watching' ? 'active' : ''}" data-hub-tab="watching">
            🎬 Watching <span class="ph-tab-count">${counts.watching}</span>
          </button>
          <button type="button" class="ph-tab-btn ${activeHubTab === 'plan' ? 'active' : ''}" data-hub-tab="plan">
            📌 Plan to Watch <span class="ph-tab-count">${counts.plan}</span>
          </button>
          <button type="button" class="ph-tab-btn ${activeHubTab === 'completed' ? 'active' : ''}" data-hub-tab="completed">
            ✅ Completed <span class="ph-tab-count">${counts.completed}</span>
          </button>
          <button type="button" class="ph-tab-btn ${activeHubTab === 'dropped' ? 'active' : ''}" data-hub-tab="dropped">
            🚫 Dropped <span class="ph-tab-count">${counts.dropped}</span>
          </button>
        </div>

        <div class="ph-tab-content-panel">
          ${renderTabGrid(activeHubTab, { watching: watchingList, plan: planList, completed: completedList, dropped: droppedList }[activeHubTab])}
        </div>
      </section>
    `;

    // Wire Banner Selector
    const changeBannerBtn = hub.querySelector('#phChangeBannerBtn');
    if (changeBannerBtn) {
      changeBannerBtn.onclick = () => openBannerPicker();
    }

    // Wire Avatar Frame Cycler
    const frameTrigger = hub.querySelector('#phAvatarFrameTrigger');
    if (frameTrigger) {
      frameTrigger.onclick = () => {
        const next = frame === 'vip' ? 'pro' : frame === 'pro' ? 'free' : 'vip';
        localStorage.setItem('primeHindiAvatarFrame', next);
        mountAnimeHub();
      };
    }

    // Wire Add Favorite
    const addFavBtn = hub.querySelector('#phAddFavBtn');
    if (addFavBtn) {
      addFavBtn.onclick = () => openFavoritePicker(catalog);
    }

    // Wire Tab Switching
    hub.querySelectorAll('[data-hub-tab]').forEach(btn => {
      btn.onclick = () => {
        activeHubTab = btn.dataset.hubTab;
        mountAnimeHub();
      };
    });

    // Wire status select change on cards
    hub.querySelectorAll('[data-status-change]').forEach(sel => {
      sel.onchange = (e) => {
        const id = sel.dataset.statusChange;
        const nextStatus = sel.value;
        const cur = getLibraryStatus();
        if (nextStatus === 'remove') {
          delete cur[id];
        } else {
          cur[id] = cur[id] || { currentEp: 1, totalEps: 12 };
          cur[id].status = nextStatus;
          cur[id].updatedAt = Date.now();
        }
        saveLibraryStatus(cur);
        mountAnimeHub();
      };
    });
  };

  const renderTabGrid = (tabKey, list) => {
    if (!list || !list.length) {
      const messages = {
        watching: 'No anime currently in progress. Start an episode from the catalog to track progress here!',
        plan: 'Your Plan-to-Watch list is empty. Add titles from any anime details page.',
        completed: 'No completed series yet. Mark finished titles to build your anime achievements!',
        dropped: 'No dropped titles.'
      };
      return `<div class="ph-tab-empty"><p>${messages[tabKey] || 'No titles found in this list.'}</p></div>`;
    }

    return `<div class="ph-hub-card-grid">
      ${list.map(item => {
        const a = item.anime;
        const title = a.t || a.title || 'Anime';
        const poster = a.posterUrl || a.poster_url;
        const id = item.id;
        const currentEp = item.currentEp || 1;
        const total = a.n || a.episode_count || a.episodes?.length || item.totalEps || 12;
        const percent = Math.min(100, Math.max(5, Math.round((currentEp / total) * 100)));

        return `
          <article class="ph-hub-anime-card">
            <div class="ph-hub-card-media">
              ${poster 
                ? `<img src="${escapeText(poster)}" alt="${escapeText(title)}" loading="lazy">` 
                : `<div class="ph-hub-no-poster"><b>${escapeText(title.charAt(0))}</b></div>`
              }
              <div class="ph-hub-card-badge">${tabKey === 'completed' ? 'COMPLETED' : 'EP ' + currentEp + '/' + total}</div>
            </div>

            <div class="ph-hub-card-body">
              <h3 class="ph-hub-card-title">${escapeText(title)}</h3>
              <div class="ph-hub-card-meta">${escapeText(a.g || a.genres?.[0] || 'Hindi Dub')} • ${total} Eps</div>

              ${tabKey === 'watching' ? `
                <div class="ph-progress-container">
                  <div class="ph-progress-label">
                    <span>Progress: Ep ${currentEp}/${total}</span>
                    <strong>${percent}%</strong>
                  </div>
                  <div class="ph-progress-track">
                    <div class="ph-progress-fill" style="width: ${percent}%"></div>
                  </div>
                </div>
              ` : ''}

              <div class="ph-hub-card-actions">
                <a href="#/watch/${id}/${currentEp || 1}" class="ph-btn-resume">
                  ${tabKey === 'completed' ? '↺ Rewatch' : '▶ ' + (currentEp > 1 ? 'Resume Ep ' + currentEp : 'Watch')}
                </a>
                <select class="ph-hub-status-select" data-status-change="${id}" aria-label="Change anime list status">
                  <option value="watching" ${tabKey === 'watching' ? 'selected' : ''}>Watching</option>
                  <option value="plan" ${tabKey === 'plan' ? 'selected' : ''}>Plan to Watch</option>
                  <option value="completed" ${tabKey === 'completed' ? 'selected' : ''}>Completed</option>
                  <option value="dropped" ${tabKey === 'dropped' ? 'selected' : ''}>Dropped</option>
                  <option value="remove">Remove</option>
                </select>
              </div>
            </div>
          </article>
        `;
      }).join('')}
    </div>`;
  };

  /* Banner Picker Modal */
  const openBannerPicker = () => {
    let overlay = document.getElementById('phBannerModal');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'phBannerModal';
    overlay.className = 'ph-hub-modal-overlay';
    overlay.innerHTML = `
      <div class="ph-hub-modal-box">
        <div class="ph-hub-modal-head">
          <h3>Choose Cover Banner</h3>
          <button type="button" class="ph-modal-close-btn" id="phCloseBannerModal">&times;</button>
        </div>
        <div class="ph-banner-preset-grid">
          ${BANNER_PRESETS.map((p, i) => `
            <div class="ph-banner-preset-card" data-preset-idx="${i}" style="background-image:url('${p.url}')">
              <span>${escapeText(p.name)}</span>
            </div>
          `).join('')}
        </div>
        <div class="ph-banner-custom-input-row">
          <label style="font-size:12px;color:#8A94A8;">Or paste custom Wallpaper URL:</label>
          <div style="display:flex;gap:8px;margin-top:6px;">
            <input type="url" id="phCustomBannerInput" placeholder="https://..." style="flex:1;padding:10px 14px;background:#0A0D14;border:1px solid #263754;border-radius:10px;color:#fff;">
            <button type="button" id="phApplyCustomBanner" class="ph-btn-subtle" style="background:#2F6BFF;color:#fff;border:0;">Apply</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#phCloseBannerModal').onclick = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

    overlay.querySelectorAll('[data-preset-idx]').forEach(card => {
      card.onclick = () => {
        const idx = Number(card.dataset.presetIdx);
        localStorage.setItem('primeHindiCoverBanner', BANNER_PRESETS[idx].url);
        overlay.remove();
        mountAnimeHub();
      };
    });

    const applyBtn = overlay.querySelector('#phApplyCustomBanner');
    applyBtn.onclick = () => {
      const url = overlay.querySelector('#phCustomBannerInput').value.trim();
      if (url && /^https?:\/\//i.test(url)) {
        localStorage.setItem('primeHindiCoverBanner', url);
        overlay.remove();
        mountAnimeHub();
      }
    };
  };

  /* Favorites Picker Modal */
  const openFavoritePicker = (catalog) => {
    let overlay = document.getElementById('phFavModal');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'phFavModal';
    overlay.className = 'ph-hub-modal-overlay';
    overlay.innerHTML = `
      <div class="ph-hub-modal-box">
        <div class="ph-hub-modal-head">
          <h3>Pin a Favorite Anime (Top 5)</h3>
          <button type="button" class="ph-modal-close-btn" id="phCloseFavModal">&times;</button>
        </div>
        <div style="margin:12px 0;">
          <input type="search" id="phFavSearchInput" placeholder="Search anime title..." style="width:100%;box-sizing:border-box;padding:10px 14px;background:#0A0D14;border:1px solid #263754;border-radius:10px;color:#fff;">
        </div>
        <div class="ph-fav-pick-list" id="phFavPickList" style="max-height:320px;overflow-y:auto;display:grid;gap:8px;"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#phCloseFavModal').onclick = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

    const pickList = overlay.querySelector('#phFavPickList');
    const searchInput = overlay.querySelector('#phFavSearchInput');

    const renderList = (filterText = '') => {
      const f = getFavorites();
      const filtered = catalog.filter(a => (a.t || a.title || '').toLowerCase().includes(filterText.toLowerCase()));
      if (!filtered.length) {
        pickList.innerHTML = '<div style="color:#8A94A8;padding:16px;text-align:center;">No anime found.</div>';
        return;
      }
      pickList.innerHTML = filtered.slice(0, 30).map(a => {
        const id = String(a.i ?? a.id ?? a.slug);
        const isFav = f.includes(id);
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#111622;border:1px solid #1E2536;border-radius:10px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:16px;color:#F59E0B;">★</span>
              <strong style="font-size:13px;color:#F2F5FA;">${escapeText(a.t || a.title)}</strong>
            </div>
            <button type="button" class="ph-btn-subtle" data-fav-toggle="${id}" style="font-size:11px;padding:5px 12px;border-radius:8px;background:${isFav ? '#EF4444' : '#2F6BFF'};color:#fff;border:0;">
              ${isFav ? 'Unpin' : 'Pin to Top'}
            </button>
          </div>
        `;
      }).join('');

      pickList.querySelectorAll('[data-fav-toggle]').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.favToggle;
          let favs = getFavorites();
          if (favs.includes(id)) {
            favs = favs.filter(x => x !== id);
          } else {
            if (favs.length >= 5) favs.shift(); // keep max 5
            favs.push(id);
          }
          saveFavorites(favs);
          renderList(searchInput.value);
          mountAnimeHub();
        };
      });
    };

    renderList();
    searchInput.oninput = () => renderList(searchInput.value);
  };

  /* Inject Sleek CSS Styles for Anime Hub */
  const hubStyles = document.createElement('style');
  hubStyles.id = 'phAnimeHubStyles';
  hubStyles.textContent = `
    .ph-anime-hub {
      margin: 0 0 24px 0;
      border-radius: 24px;
      overflow: hidden;
      background: #0E131F;
      border: 1px solid #1E293B;
      box-shadow: 0 20px 50px rgba(0,0,0,0.5);
    }
    .ph-hub-banner {
      position: relative;
      width: 100%;
      height: 220px;
      background-size: cover;
      background-position: center;
      display: flex;
      align-items: flex-start;
      justify-content: flex-end;
      padding: 16px;
      box-sizing: border-box;
    }
    .ph-banner-overlay {
      position: absolute;
      top: 14px;
      right: 14px;
      z-index: 5;
    }
    .ph-change-banner-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(10,13,20,0.75);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.15);
      color: #F2F5FA;
      font: 600 12px Inter, sans-serif;
      padding: 7px 14px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .ph-change-banner-btn:hover {
      background: rgba(47,107,255,0.85);
      border-color: #2F6BFF;
      transform: translateY(-1px);
    }
    .ph-hub-user-bar {
      position: relative;
      display: flex;
      align-items: flex-end;
      gap: 20px;
      padding: 0 24px 20px 24px;
      margin-top: -55px;
      z-index: 6;
      flex-wrap: wrap;
    }
    .ph-hub-avatar-wrap {
      position: relative;
      width: 105px;
      height: 105px;
      border-radius: 50%;
      background: #111622;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      cursor: pointer;
      transition: transform 0.25s ease;
    }
    .ph-hub-avatar-wrap:hover {
      transform: scale(1.04);
    }
    .ph-hub-avatar-img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
    }
    .ph-hub-avatar-fallback {
      font: 800 38px Sora, sans-serif;
      color: #fff;
    }
    /* Dynamic Glowing Avatar Frames */
    .frame-vip {
      border: 3.5px solid #F59E0B;
      box-shadow: 0 0 24px rgba(245,158,11,0.55), inset 0 0 10px rgba(245,158,11,0.3);
    }
    .frame-pro {
      border: 3.5px solid #A855F7;
      box-shadow: 0 0 22px rgba(168,85,247,0.55), inset 0 0 10px rgba(168,85,247,0.3);
    }
    .frame-free {
      border: 3.5px solid #00D1FF;
      box-shadow: 0 0 18px rgba(0,209,255,0.45);
    }
    .ph-hub-frame-badge {
      position: absolute;
      bottom: -6px;
      left: 50%;
      transform: translateX(-50%);
      background: #0A0D14;
      border: 1px solid currentColor;
      font: 800 9px Sora, sans-serif;
      letter-spacing: 0.08em;
      padding: 2px 8px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .frame-vip .ph-hub-frame-badge { color: #F59E0B; border-color: #F59E0B; }
    .frame-pro .ph-hub-frame-badge { color: #A855F7; border-color: #A855F7; }
    .frame-free .ph-hub-frame-badge { color: #00D1FF; border-color: #00D1FF; }

    .ph-hub-user-details {
      flex: 1;
      min-width: 220px;
    }
    .ph-hub-user-title-row {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .ph-hub-username {
      font: 800 clamp(22px, 4vw, 30px) Sora, sans-serif;
      color: #F2F5FA;
      margin: 0;
    }
    .ph-hub-tier-pill {
      font: 700 11px Sora, sans-serif;
      padding: 4px 10px;
      border-radius: 999px;
      letter-spacing: 0.05em;
    }
    .ph-hub-tier-pill.frame-vip { background: rgba(245,158,11,0.18); color: #FBBF24; border: 1px solid rgba(245,158,11,0.4); }
    .ph-hub-tier-pill.frame-pro { background: rgba(168,85,247,0.18); color: #C084FC; border: 1px solid rgba(168,85,247,0.4); }
    .ph-hub-tier-pill.frame-free { background: rgba(0,209,255,0.18); color: #38BDF8; border: 1px solid rgba(0,209,255,0.4); }

    .ph-hub-email {
      font-size: 13px;
      color: #8A94A8;
      margin: 4px 0 0 0;
    }
    .ph-hub-email span { color: #C9D1DE; font-weight: 500; }

    /* Top Favorites Shelf */
    .ph-hub-favorites-shelf {
      padding: 18px 24px;
      background: rgba(17,22,34,0.65);
      border-top: 1px solid #1E293B;
      border-bottom: 1px solid #1E293B;
    }
    .ph-shelf-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 14px;
    }
    .ph-shelf-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ph-shelf-title span { font-size: 18px; color: #F59E0B; }
    .ph-shelf-title h2 { font: 700 16px Sora, sans-serif; color: #F2F5FA; margin: 0; }
    .ph-btn-subtle {
      background: #1E293B;
      border: 1px solid #334155;
      color: #C9D1DE;
      padding: 6px 12px;
      font: 600 12px Inter, sans-serif;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .ph-btn-subtle:hover {
      background: #2F6BFF;
      color: #fff;
      border-color: #2F6BFF;
    }
    .ph-fav-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
      gap: 12px;
    }
    .ph-fav-card {
      background: #111622;
      border: 1px solid #1E2536;
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .ph-fav-card:hover {
      transform: translateY(-2px);
      border-color: #F59E0B;
    }
    .ph-fav-poster {
      position: relative;
      display: block;
      width: 100%;
      aspect-ratio: 2/3;
      overflow: hidden;
      background: #0A0D14;
    }
    .ph-fav-poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .ph-fav-star {
      position: absolute;
      top: 6px;
      right: 6px;
      background: rgba(10,13,20,0.8);
      backdrop-filter: blur(4px);
      color: #F59E0B;
      font: 700 10px Sora, sans-serif;
      padding: 2px 6px;
      border-radius: 6px;
    }
    .ph-fav-copy {
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
      justify-content: space-between;
    }
    .ph-fav-copy strong {
      font: 600 12px Inter, sans-serif;
      color: #F2F5FA;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ph-fav-play-btn {
      display: inline-block;
      text-align: center;
      background: rgba(47,107,255,0.15);
      border: 1px solid rgba(47,107,255,0.4);
      color: #82AAFF;
      font: 600 11px Inter, sans-serif;
      padding: 4px 8px;
      border-radius: 8px;
      text-decoration: none;
      transition: all 0.2s;
    }
    .ph-fav-play-btn:hover {
      background: #2F6BFF;
      color: #fff;
    }
    .ph-fav-empty {
      grid-column: 1 / -1;
      padding: 16px;
      text-align: center;
      color: #8A94A8;
      border: 1px dashed #263754;
      border-radius: 12px;
      font-size: 13px;
    }

    /* Library Tabs */
    .ph-hub-library-section {
      padding: 24px;
    }
    .ph-tabs-bar {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 12px;
      border-bottom: 1px solid #1E293B;
      scrollbar-width: none;
    }
    .ph-tabs-bar::-webkit-scrollbar { display: none; }
    .ph-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 999px;
      background: #111622;
      border: 1px solid #1E2536;
      color: #8A94A8;
      font: 600 13px Inter, sans-serif;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s ease;
    }
    .ph-tab-btn:hover {
      color: #F2F5FA;
      border-color: #334155;
    }
    .ph-tab-btn.active {
      background: #2F6BFF;
      border-color: #2F6BFF;
      color: #fff;
      box-shadow: 0 4px 16px rgba(47,107,255,0.35);
    }
    .ph-tab-count {
      background: rgba(0,0,0,0.25);
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 11px;
    }
    .ph-tab-content-panel {
      margin-top: 20px;
    }
    .ph-tab-empty {
      padding: 36px 20px;
      text-align: center;
      color: #8A94A8;
      border: 1px dashed #263754;
      border-radius: 16px;
      font-size: 14px;
    }

    /* Hub Anime Cards */
    .ph-hub-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 16px;
    }
    .ph-hub-anime-card {
      background: #111622;
      border: 1px solid #1E293B;
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .ph-hub-anime-card:hover {
      transform: translateY(-2px);
      border-color: #3B82F6;
    }
    .ph-hub-card-media {
      position: relative;
      width: 100%;
      height: 140px;
      background: #0A0D14;
      overflow: hidden;
    }
    .ph-hub-card-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .ph-hub-card-badge {
      position: absolute;
      bottom: 8px;
      left: 8px;
      background: rgba(10,13,20,0.85);
      backdrop-filter: blur(4px);
      color: #00D1FF;
      font: 700 10px Sora, sans-serif;
      padding: 3px 8px;
      border-radius: 6px;
      letter-spacing: 0.05em;
    }
    .ph-hub-card-body {
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }
    .ph-hub-card-title {
      font: 700 15px Sora, sans-serif;
      color: #F2F5FA;
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ph-hub-card-meta {
      font-size: 12px;
      color: #8A94A8;
    }
    /* Progress Bar */
    .ph-progress-container {
      margin: 6px 0;
      display: grid;
      gap: 5px;
    }
    .ph-progress-label {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #AAB8D0;
    }
    .ph-progress-label strong { color: #00D1FF; }
    .ph-progress-track {
      width: 100%;
      height: 6px;
      background: #1E2536;
      border-radius: 999px;
      overflow: hidden;
    }
    .ph-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #2F6BFF, #00D1FF);
      border-radius: 999px;
      transition: width 0.3s ease;
    }
    .ph-hub-card-actions {
      display: flex;
      gap: 8px;
      margin-top: auto;
      padding-top: 8px;
    }
    .ph-btn-resume {
      flex: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #2F6BFF;
      color: #fff;
      font: 600 12px Inter, sans-serif;
      padding: 8px 12px;
      border-radius: 10px;
      text-decoration: none;
      min-height: 38px;
      transition: background 0.2s;
    }
    .ph-btn-resume:hover { background: #1D53DB; }
    .ph-hub-status-select {
      background: #0A0D14;
      border: 1px solid #1E2536;
      color: #C9D1DE;
      font: 500 11px Inter, sans-serif;
      border-radius: 10px;
      padding: 0 8px;
      cursor: pointer;
    }

    /* Modal Overlay */
    .ph-hub-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(0,0,0,0.75);
      backdrop-filter: blur(8px);
      display: grid;
      place-items: center;
      padding: 20px;
    }
    .ph-hub-modal-box {
      width: 100%;
      max-width: 520px;
      background: #111622;
      border: 1px solid #263754;
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.6);
    }
    .ph-hub-modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }
    .ph-hub-modal-head h3 { font: 700 18px Sora, sans-serif; color: #F2F5FA; margin: 0; }
    .ph-modal-close-btn {
      background: transparent;
      border: 0;
      color: #8A94A8;
      font-size: 24px;
      cursor: pointer;
    }
    .ph-banner-preset-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 16px;
    }
    .ph-banner-preset-card {
      height: 90px;
      border-radius: 12px;
      background-size: cover;
      background-position: center;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      border: 2px solid transparent;
      display: flex;
      align-items: flex-end;
      padding: 8px;
      box-sizing: border-box;
      transition: border-color 0.2s;
    }
    .ph-banner-preset-card:hover { border-color: #2F6BFF; }
    .ph-banner-preset-card span {
      background: rgba(10,13,20,0.8);
      padding: 2px 8px;
      border-radius: 6px;
      font: 600 11px Inter, sans-serif;
      color: #fff;
    }

    @media (max-width: 600px) {
      .ph-hub-banner { height: 160px; }
      .ph-hub-avatar-wrap { width: 85px; height: 85px; }
      .ph-hub-user-bar { margin-top: -42px; padding: 0 16px 16px 16px; gap: 14px; }
      .ph-hub-card-grid { grid-template-columns: 1fr; }
      .ph-fav-grid { grid-template-columns: repeat(3, 1fr); }
    }
  `;
  document.head.appendChild(hubStyles);

  /* Watch stats panel */
  const mountStats = async () => {
    mountAnimeHub();
  };

  /* Observe app mutations */
  const app = document.getElementById('app');
  if (app) new MutationObserver(() => { syncHeader(); mountStats(); }).observe(app, { childList: true, subtree: true });

  window.addEventListener('storage', syncHeader);
  window.addEventListener('hashchange', () => { syncHeader(); mountStats(); });
  document.addEventListener('prime-hindi-account-changed', syncHeader);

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
