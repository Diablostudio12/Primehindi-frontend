(function () {
  // Always prefer the exact logo saved from Admin Portal > Branding settings.
  var MIN_TIME = 1300;   // minimum show time (ms)
  var MAX_TIME = 15000;  // failsafe: force hide after this (catalog can be slow on cold start)

  var css = '' +
  '#ph-preloader{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;' +
  'background:radial-gradient(circle at 50% 45%,#10143a 0%,#070913 55%,#030409 100%);' +
  'transition:opacity .6s ease,visibility .6s ease;}' +
  '#ph-preloader.ph-out{opacity:0;visibility:hidden;}' +
  '#ph-preloader .ph-wrap{display:flex;flex-direction:column;align-items:center;gap:28px;width:min(72vw,420px);perspective:900px;}' +
  '#ph-preloader .ph-logo{width:100%;height:auto;display:none;opacity:0;transform-style:preserve-3d;backface-visibility:visible;will-change:transform,filter;' +
  'animation:phIn .9s cubic-bezier(.2,.8,.2,1) .1s forwards,phSpin3D 3.6s linear 1s infinite,phGlow 2.2s ease-in-out 1s infinite;}' +
  '#ph-preloader .ph-bar{width:55%;height:3px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;' +
  'opacity:0;animation:phFade .5s ease .6s forwards;}' +
  '#ph-preloader .ph-bar span{display:block;height:100%;width:40%;border-radius:3px;' +
  'background:linear-gradient(90deg,#00c6ff,#3b5bff,#a53bff);animation:phSlide 1.1s ease-in-out infinite;}' +
  '@keyframes phIn{from{opacity:0;transform:scale(.88) rotateY(0deg);}to{opacity:1;transform:scale(1) rotateY(0deg);}}' +
  '@keyframes phSpin3D{0%{transform:rotateY(0deg) rotateX(0deg);}25%{transform:rotateY(90deg) rotateX(2deg);}50%{transform:rotateY(180deg) rotateX(0deg);}75%{transform:rotateY(270deg) rotateX(-2deg);}100%{transform:rotateY(360deg) rotateX(0deg);}}' +
  '@keyframes phFade{to{opacity:1;}}' +
  '@keyframes phGlow{0%,100%{filter:drop-shadow(0 0 10px rgba(59,91,255,.35));}50%{filter:drop-shadow(0 0 26px rgba(165,59,255,.6));}}' +
  '@keyframes phSlide{0%{transform:translateX(-110%);}100%{transform:translateX(280%);}}' +
  'html.ph-lock,html.ph-lock body{overflow:hidden !important;}';

  var style = document.createElement('style');
  style.id = 'ph-preload-css';
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  var el = document.createElement('div');
  el.id = 'ph-preloader';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="ph-wrap"><img class="ph-logo" alt="Primordial Streams logo"><div class="ph-fallback" style="display:none;color:#fff;font:800 clamp(24px,7vw,44px)/1.15 system-ui,sans-serif;letter-spacing:.02em;text-align:center;text-shadow:0 0 22px rgba(59,91,255,.45)">PRIMORDIAL <span style="color:#e7c75a">STREAMS</span></div><div class="ph-bar"><span></span></div></div>';
  document.documentElement.appendChild(el);
  var logoEl = el.querySelector('.ph-logo');
  var fallbackEl = el.querySelector('.ph-fallback');
  var logoCandidates = [];
  function addLogoCandidate(value) { if (typeof value === 'string' && value.trim() && !logoCandidates.includes(value.trim())) logoCandidates.push(value.trim()); }
  function tryLogo(index) {
    if (index >= logoCandidates.length) { logoEl.style.display = 'none'; fallbackEl.style.display = 'block'; return; }
    logoEl.onload = function () { logoEl.style.display = 'block'; fallbackEl.style.display = 'none'; };
    logoEl.onerror = function () { tryLogo(index + 1); };
    logoEl.src = logoCandidates[index];
  }
  var backendBase = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? ''
    : (localStorage.getItem('backend_url') || 'https://primehindi-backend.netlify.app');
  fetch((backendBase ? backendBase : '') + '/api/branding', { cache: 'no-store' }).then(function (r) {
    if (!r.ok) throw new Error('Branding request failed');
    return r.json();
  }).then(function (data) {
    // The admin-saved URL (including optimized data URLs) is the source of truth.
    if (data && typeof data.logoUrl === 'string' && data.logoUrl.trim()) {
      addLogoCandidate(data.logoUrl);
    }
    if (backendBase) {
      addLogoCandidate(backendBase + '/assets/logo.jpg');
      addLogoCandidate(backendBase + '/assets/logo.png');
    }
    addLogoCandidate('/assets/logo.png');
    addLogoCandidate('/assets/logo.jpg');
    addLogoCandidate('/logo.png');
    addLogoCandidate('/logo.jpg');
    tryLogo(0);
  }).catch(function () {
    if (backendBase) {
      addLogoCandidate(backendBase + '/assets/logo.jpg');
      addLogoCandidate(backendBase + '/assets/logo.png');
    }
    addLogoCandidate('/assets/logo.png');
    addLogoCandidate('/assets/logo.jpg');
    addLogoCandidate('/logo.png');
    addLogoCandidate('/logo.jpg');
    tryLogo(0);
  });

  document.documentElement.classList.add('ph-lock');

  var start = Date.now();
  var done = false;
  var loaded = document.readyState === 'complete';

  function hide() {
    if (done) return;
    done = true;
    var wait = Math.max(0, MIN_TIME - (Date.now() - start));
    setTimeout(function () {
      el.classList.add('ph-out');
      document.documentElement.classList.remove('ph-lock');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700);
    }, wait);
  }

  // Keep the preloader up until the catalog has actually rendered (home page),
  // so the "Loading catalog..." placeholder and footer are never shown to the user.
  // Pages without a catalog (catalogReady undeclared) hide right after the load event.
  function catalogDone() {
    try { return typeof catalogReady === 'undefined' ? true : catalogReady === true; }
    catch (e) { return false; }
  }
  function check() {
    if (done) return;
    if (loaded && catalogDone()) hide();
  }
  if (!loaded) window.addEventListener('load', function () { loaded = true; check(); });
  setInterval(check, 120);
  setTimeout(hide, MAX_TIME);

  // back/forward button par preloader stuck na ho
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      var p = document.getElementById('ph-preloader');
      if (p && p.parentNode) p.parentNode.removeChild(p);
      document.documentElement.classList.remove('ph-lock');
    }
  });

  // Admin anime lookup: use the authenticated same-origin backend proxy instead
  // of calling Jikan directly from the browser (avoids browser-side rate limits/CORS).
  if (/(^|\\/)admin(?:\\/|$)/i.test(window.location.pathname) || /admin-portal\\.html$/i.test(window.location.pathname)) {
    document.addEventListener('DOMContentLoaded', function () {
      if (typeof window.lookupAnime !== 'function') return;
      var lookupButton = document.querySelector('button[onclick="lookupAnime()"]');
      if (lookupButton) lookupButton.textContent = 'Auto-fill anime details';
      function notify(message, bad) {
        var box = document.getElementById('toast');
        if (!box) return;
        box.textContent = message;
        box.classList.toggle('bad', !!bad);
        box.classList.remove('hidden');
        window.setTimeout(function () { box.classList.add('hidden'); }, 3500);
      }
      window.lookupAnime = async function () {
        var titleInput = document.getElementById('animeLookupTitle');
        var form = document.getElementById('animeForm');
        var title = (titleInput && titleInput.value.trim()) || (form && form.elements.title && form.elements.title.value.trim());
        var status = document.getElementById('animeLookupStatus');
        if (!title) {
          if (status) status.textContent = 'Enter an anime title first.';
          return;
        }
        if (status) status.textContent = 'Searching anime catalogue…';
        try {
          var token = sessionStorage.getItem('ps_admin_token') || '';
          var response = await fetch('/api/admin/anime-lookup?q=' + encodeURIComponent(title), {
            method: 'GET',
            cache: 'no-store',
            headers: { Accept: 'application/json', Authorization: 'Bearer ' + token }
          });
          var payload = await response.json().catch(function () { return {}; });
          if (!response.ok) throw new Error(payload.error || 'Anime lookup failed (' + response.status + ').');
          var a = Array.isArray(payload.data) ? payload.data[0] : null;
          if (!a) throw new Error('No matching anime found. Try the English or Japanese title.');
          if (!form) throw new Error('Anime form is not ready. Close and reopen it.');
          form.elements.title.value = a.title_english || a.title || title;
          form.elements.altTitle.value = a.title_japanese || '';
          form.elements.year.value = a.year || (a.aired && a.aired.prop && a.aired.prop.from && a.aired.prop.from.year) || '';
          form.elements.description.value = a.synopsis || '';
          form.elements.posterUrl.value = (a.images && a.images.jpg && (a.images.jpg.large_image_url || a.images.jpg.image_url)) || '';
          form.elements.bannerUrl.value = (a.trailer && a.trailer.images && a.trailer.images.maximum_image_url) ||
            ((a.images && a.images.jpg && a.images.jpg.large_image_url) || '');
          form.elements.genres.value = (Array.isArray(a.genres) ? a.genres : []).map(function (g) { return g.name; }).filter(Boolean).join(', ');
          var type = String(a.type || '').toLowerCase();
          form.elements.type.value = type === 'movie' ? 'movie' : type === 'ova' ? 'ova' : type === 'special' ? 'special' : 'series';
          var releaseStatus = String(a.status || '').toLowerCase();
          if (form.elements.status) {
            form.elements.status.value = releaseStatus.indexOf('finished') >= 0 ? 'completed' :
              releaseStatus.indexOf('not yet') >= 0 ? 'upcoming' : 'ongoing';
          }
          if (status) status.textContent = 'Details filled from the anime catalogue. Review all fields before saving.';
          notify('Anime details filled', false);
        } catch (error) {
          if (status) status.textContent = error.message || 'Anime lookup failed.';
          notify(error.message || 'Anime lookup failed.', true);
        }
      };
    }, { once: true });
  }
})();
