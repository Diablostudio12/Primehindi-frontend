/* Prime Hindi: authenticated playback with language and server selection. */
(function () {
  'use strict';
  const PENDING_KEY = 'primeHindiPendingPlayback';
  const TOKEN_KEY = 'pdi_stream_token';
  const LANGUAGE_KEY = 'primeHindiAudioLanguage';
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
    const preferred = localStorage.getItem(LANGUAGE_KEY) || 'Hindi';
    const preferredMatch = matches.find(episode => languageOf(episode).toLowerCase() === preferred.toLowerCase());
    if (preferredMatch) return preferredMatch;
    const hindi = matches.find(episode => languageOf(episode).toLowerCase() === 'hindi');
    if (hindi) return hindi;
    const selectedId = document.querySelector('[data-report-video]')?.dataset.episodeId;
    return matches.find(episode => String(episode.id) === String(selectedId)) || matches[0];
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
    const valid = stored.filter(source => source && typeof source.url === 'string' && source.url.trim());
    if (valid.length) return valid.map((source, index) => {
      const unpacked = unpackUrl(source.url, source.playerMode);
      return {
        name: String(source.name || source.serverName || source.sourceMirror || source.linkType || ('Server ' + (index + 1))),
        sourceMirror: String(source.sourceMirror || ''),
        linkType: String(source.linkType || ''),
        url: unpacked.url,
        playerMode: unpacked.mode
      };
    });
    if (!data.videoUrl) return [];
    const unpacked = unpackUrl(data.videoUrl);
    return [{ name: 'Primary server', sourceMirror: '', linkType: '', url: unpacked.url, playerMode: unpacked.mode }];
  }

  function addControlStyles() {
    if (document.getElementById('phAudioControlsStyle')) return;
    const style = document.createElement('style');
    style.id = 'phAudioControlsStyle';
    style.textContent = '.ph-audio-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:10px 0 14px;padding:12px 14px;border:1px solid #293344;border-radius:10px;background:#111923;color:#e7edf6}.ph-audio-controls label{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px;color:#aebbd0}.ph-audio-controls select{min-width:140px;max-width:100%;min-height:38px;padding:7px 10px;border:1px solid #34445a;border-radius:7px;background:#0b111a;color:#f4f7fb}.ph-audio-controls .ph-source-meta{font-size:12px;color:#8998ad;overflow-wrap:anywhere}@media(max-width:560px){.ph-audio-controls{align-items:stretch}.ph-audio-controls label{width:100%;justify-content:space-between}.ph-audio-controls select{flex:1;min-width:0}}';
    document.head.appendChild(style);
  }

  function getControls(player) {
    let controls = player.parentElement?.querySelector(':scope > .ph-audio-controls');
    if (!controls) {
      controls = document.createElement('div');
      controls.className = 'ph-audio-controls';
      controls.setAttribute('aria-label', 'Audio language and video server');
      player.insertAdjacentElement('afterend', controls);
    }
    return controls;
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

  function renderControls(player, anime, watch, episode, sources, activeSource, token) {
    addControlStyles();
    const controls = getControls(player);
    controls.replaceChildren();

    const matches = episodesFor(anime, watch);
    const languages = [...new Set(matches.map(languageOf))];
    languages.sort((a, b) => {
      const order = ['Hindi', 'English', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati', 'Punjabi', 'Urdu', 'Japanese', 'Spanish', 'Arabic', 'Indonesian'];
      const ai = order.indexOf(a), bi = order.indexOf(b);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi) || a.localeCompare(b);
    });

    if (languages.length > 1) {
      const label = document.createElement('label');
      label.append(document.createTextNode('Audio language'));
      const select = document.createElement('select');
      select.setAttribute('aria-label', 'Audio language');
      languages.forEach(language => {
        const option = document.createElement('option');
        option.value = language;
        option.textContent = language;
        select.appendChild(option);
      });
      select.value = languageOf(episode);
      select.addEventListener('change', () => {
        const next = matches.find(item => languageOf(item) === select.value);
        if (!next) return;
        localStorage.setItem(LANGUAGE_KEY, select.value);
        updateReportEpisode(next);
        void loadEpisode(next, anime, watch, token);
      });
      label.appendChild(select);
      controls.appendChild(label);
    }

    if (sources.length > 1) {
      const label = document.createElement('label');
      label.append(document.createTextNode('Server'));
      const select = document.createElement('select');
      select.setAttribute('aria-label', 'Video server');
      sources.forEach((source, index) => {
        const option = document.createElement('option');
        option.value = String(index);
        option.textContent = source.name + (source.sourceMirror ? ' · ' + source.sourceMirror : '');
        select.appendChild(option);
      });
      const preferredServer = localStorage.getItem('primeHindiServer:' + languageOf(episode));
      const preferredIndex = sources.findIndex(source => source.name === preferredServer);
      select.value = String(preferredIndex >= 0 ? preferredIndex : Math.max(0, sources.indexOf(activeSource)));
      select.addEventListener('change', () => {
        const source = sources[Number(select.value)];
        if (!source) return;
        localStorage.setItem('primeHindiServer:' + languageOf(episode), source.name);
        renderSource(player, source);
      });
      label.appendChild(select);
      controls.appendChild(label);
    } else if (sources[0]) {
      const meta = document.createElement('span');
      meta.className = 'ph-source-meta';
      meta.textContent = 'Server: ' + sources[0].name + (sources[0].sourceMirror ? ' · ' + sources[0].sourceMirror : '');
      controls.appendChild(meta);
    }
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
      const preferredServer = localStorage.getItem('primeHindiServer:' + languageOf(episode));
      const selected = sources.find(source => source.name === preferredServer) || sources[0];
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
