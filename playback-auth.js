/* Prime Hindi: authenticated playback with language and server selection. */
(function () {
  'use strict';
  const PENDING_KEY = 'primeHindiPendingPlayback';
  const TOKEN_KEY = 'pdi_stream_token';
  let requestSerial = 0;

  function currentWatch() {
    const parts = String(location.hash || '').replace(/^#\/?/, '').split('/');
    if (parts[0] !== 'watch' || !parts[1] || !parts[2]) return null;
    return {
      animeId: decodeURIComponent(parts[1]),
      episodeNumber: Number(parts[2]) || 1,
      seasonNumber: Number(parts[3]) || 0
    };
  }

  function getAnime(watch) {
    const catalog = typeof A !== 'undefined' && Array.isArray(A) ? A : [];
    return catalog.find(item => String(item.i) === String(watch.animeId)) || null;
  }

  function languageOf(episode) {
    return String(episode?.language || episode?.audio || 'Hindi').trim() || 'Hindi';
  }

  function episodesFor(anime, watch) {
    return (anime.episodes || []).filter(episode =>
      Number(episode.episodeNumber ?? episode.episode_number) === watch.episodeNumber &&
      (!watch.seasonNumber || Number(episode.seasonNumber ?? episode.season_number ?? 1) === watch.seasonNumber)
    );
  }

  function findEpisode(watch, anime) {
    const matches = episodesFor(anime, watch);
    if (!matches.length) return null;
    return matches.find(episode => languageOf(episode).toLowerCase() === 'hindi') || matches[0];
  }

  function sendToSignIn() {
    localStorage.setItem(PENDING_KEY, location.hash);
    if (location.hash !== '#/signin') location.hash = '#/signin';
  }

  function unpackUrl(value, mode) {
    const raw = String(value || '').trim();
    const match = raw.match(/^__PDI_(PROVIDER|CUSTOM)__:/i);
    return {
      url: raw.replace(/^__PDI_(?:PROVIDER|CUSTOM)__:/i, ''),
      mode: mode === 'provider' || match?.[1]?.toUpperCase() === 'PROVIDER' ? 'provider' : 'custom'
    };
  }

  function getSources(data) {
    const stored = Array.isArray(data.videoSources) ? data.videoSources : [];
    const first = stored.find(source => source && typeof source.url === 'string' && source.url.trim());
    if (data.videoUrl) {
      const unpacked = unpackUrl(data.videoUrl, first?.playerMode);
      return [{ name: 'Primary server', sourceMirror: '', linkType: '', url: unpacked.url, playerMode: unpacked.mode }];
    }
    if (!first) return [];
    const unpacked = unpackUrl(first.url, first.playerMode);
    return [{
      name: String(first.name || first.serverName || first.sourceMirror || first.linkType || 'Primary server'),
      sourceMirror: String(first.sourceMirror || ''),
      linkType: String(first.linkType || ''),
      url: unpacked.url,
      playerMode: unpacked.mode
    }];
  }

  function updateReportEpisode(episode) {
    const report = document.querySelector('.wt [data-report-video]');
    if (report && episode?.id) report.dataset.episodeId = String(episode.id);
  }

  function renderSource(player, source) {
    if (!source?.url) return;
    const unpacked = unpackUrl(source.url, source.playerMode);
    player.querySelectorAll('video,iframe,.custom-video-wrap').forEach(node => node.remove());
    player.querySelector('img')?.remove();
    player.querySelector('.mu')?.remove();
    player.insertAdjacentHTML('afterbegin', streamMarkup(unpacked.url, unpacked.mode));
    player.dataset.authLoaded = '1';
    initStreamPlayers();
    initCustomPlayerUI();
  }

  function renderControls(player) {
    player.parentElement?.querySelector(':scope > .ph-audio-controls')?.remove();
  }

  async function loadEpisode(episode, anime, watch, token) {
    if (!episode?.id) return;
    const serial = ++requestSerial;
    const player = document.querySelector('.wt .pl');
    if (!player) return;
    player.dataset.loadingEpisodeId = String(episode.id);
    try {
      const response = await fetch('/api/episodes/' + encodeURIComponent(episode.id) + '/play', {
        method: 'GET',
        headers: { Authorization: 'Bearer ' + token },
        cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (serial !== requestSerial) return;
      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('pdi_stream_user');
        sendToSignIn();
        return;
      }
      if (!response.ok) throw new Error(data.error || 'This episode is currently unavailable.');
      const sources = getSources(data);
      if (!sources.length) throw new Error('No playable server link is available for this language.');
      const selected = sources[0];
      updateReportEpisode(episode);
      renderSource(player, selected);
      player.dataset.currentEpisodeId = String(episode.id);
      renderControls(player, anime, watch, episode, sources, selected, token);
    } catch (error) {
      if (serial !== requestSerial) return;
      const placeholder = player.querySelector('.mu');
      if (placeholder) placeholder.textContent = error.message || 'Episode could not be loaded.';
      else {
        const note = document.createElement('div');
        note.className = 'mu';
        note.style.padding = '12px';
        note.textContent = error.message || 'Episode could not be loaded.';
        player.appendChild(note);
      }
    } finally {
      if (serial === requestSerial) delete player.dataset.loadingEpisodeId;
    }
  }

  async function protectPlayback() {
    const watch = currentWatch();
    if (!watch) {
      requestSerial += 1;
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

    const anime = getAnime(watch);
    if (!anime || !Array.isArray(anime.episodes)) { requestSerial += 1; return; }
    const episode = findEpisode(watch, anime);
    if (!episode?.id) { requestSerial += 1; return; }
    const player = document.querySelector('.wt .pl');
    if (!player) return;
    if (player.dataset.authLoaded === '1' && player.dataset.currentEpisodeId === String(episode.id)) return;
    if (player.dataset.loadingEpisodeId === String(episode.id)) return;
    await loadEpisode(episode, anime, watch, token);
  }

  window.addEventListener('hashchange', protectPlayback);
  const app = document.getElementById('app');
  if (app && window.MutationObserver) {
    new MutationObserver(() => {
      if (currentWatch()) void protectPlayback();
    }).observe(app, { childList: true, subtree: true });
  }
  void protectPlayback();
})();
