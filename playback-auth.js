/* Prime Hindi: require an authenticated session before episode playback. */
(function () {
  'use strict';
  const PENDING_KEY = 'primeHindiPendingPlayback';
  const TOKEN_KEY = 'pdi_stream_token';
  let requestKey = '';
  let busy = false;

  function currentWatch() {
    const parts = String(location.hash || '').replace(/^#\/?/, '').split('/');
    if (parts[0] !== 'watch' || !parts[1] || !parts[2]) return null;
    return {
      animeId: decodeURIComponent(parts[1]),
      episodeNumber: Number(parts[2]) || 1,
      seasonNumber: Number(parts[3]) || 0
    };
  }

  function findEpisode(watch) {
    const catalog = typeof A !== 'undefined' && Array.isArray(A) ? A : [];
    const anime = catalog.find(x => String(x.i) === String(watch.animeId)) || null;
    if (!anime || !Array.isArray(anime.episodes)) return null;
    const selectedId = document.querySelector('[data-report-video]')?.dataset.episodeId;
    if (selectedId) {
      const selected = anime.episodes.find(e => String(e.id) === String(selectedId));
      if (selected) return selected;
    }
    return anime.episodes.find(e =>
      Number(e.episodeNumber ?? e.episode_number) === watch.episodeNumber &&
      (!watch.seasonNumber || Number(e.seasonNumber ?? e.season_number ?? 1) === watch.seasonNumber)
    ) || null;
  }

  function sendToSignIn() {
    localStorage.setItem(PENDING_KEY, location.hash);
    if (location.hash !== '#/signin') location.hash = '#/signin';
  }

  async function protectPlayback() {
    const watch = currentWatch();
    if (!watch) {
      if (location.hash === '#/profile') {
        const pending = localStorage.getItem(PENDING_KEY);
        if (pending && localStorage.getItem(TOKEN_KEY)) {
          localStorage.removeItem(PENDING_KEY);
          location.hash = pending;
        }
      }
      return;
    }

    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      sendToSignIn();
      return;
    }

    const episode = findEpisode(watch);
    if (!episode || !episode.id) return;
    const key = watch.animeId + ':' + episode.id;
    const player = document.querySelector('.wt .pl');
    if (!player || player.dataset.authLoaded === '1' || busy || requestKey === key) return;

    busy = true;
    requestKey = key;
    try {
      const response = await fetch('/api/episodes/' + encodeURIComponent(episode.id) + '/play', {
        method: 'GET',
        headers: { Authorization: 'Bearer ' + token },
        cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('pdi_stream_user');
        requestKey = '';
        sendToSignIn();
        return;
      }
      if (!response.ok || !data.videoUrl) {
        throw new Error(data.error || 'This episode is currently unavailable.');
      }

      const raw = String(data.videoUrl);
      const provider = raw.startsWith('__PDI_PROVIDER__:');
      player.querySelector('.mu')?.remove();
      player.querySelector('img')?.remove();
      player.querySelectorAll('video,iframe,.custom-video-wrap').forEach(node => node.remove());
      player.insertAdjacentHTML('afterbegin', streamMarkup(raw.replace(/^__PDI_(?:PROVIDER|CUSTOM)__:/, ''), provider ? 'provider' : 'custom'));
      player.dataset.authLoaded = '1';
      initStreamPlayers();
      initCustomPlayerUI();
    } catch (error) {
      const placeholder = player.querySelector('.mu');
      if (placeholder) placeholder.textContent = error.message || 'Episode could not be loaded.';
    } finally {
      busy = false;
      if (requestKey === key) requestKey = '';
    }
  }

  window.addEventListener('hashchange', protectPlayback);
  const app = document.getElementById('app');
  if (app && window.MutationObserver) {
    new MutationObserver(() => {
      if (currentWatch()) protectPlayback();
    }).observe(app, { childList: true, subtree: true });
  }
  protectPlayback();
})();
