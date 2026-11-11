(function () {
  // Load the admin-selected logo first, then use the repository logo as a
  // same-origin fallback. Never expose a broken-image icon or alt text.
  var MIN_TIME = 1300;
  var MAX_TIME = 15000;

  var css = '' +
    '#ph-preloader{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;' +
    'background:radial-gradient(circle at 50% 45%,#10143a 0%,#070913 55%,#030409 100%);' +
    'transition:opacity .6s ease,visibility .6s ease;}' +
    '#ph-preloader.ph-out{opacity:0;visibility:hidden;}' +
    '#ph-preloader .ph-wrap{display:flex;flex-direction:column;align-items:center;gap:28px;width:min(72vw,420px);perspective:900px;}' +
    '#ph-preloader .ph-logo{width:100%;height:auto;display:block;visibility:hidden;opacity:0;transform-style:preserve-3d;' +
    'backface-visibility:visible;will-change:transform,filter;}' +
    '#ph-preloader .ph-logo.ph-ready{visibility:visible;animation:phIn .7s cubic-bezier(.2,.8,.2,1) forwards,phGlow 2.2s ease-in-out .7s infinite;}' +
    '#ph-preloader .ph-fallback{display:none;color:#fff;font:800 clamp(24px,7vw,44px)/1.15 system-ui,sans-serif;' +
    'letter-spacing:.02em;text-align:center;text-shadow:0 0 22px rgba(59,91,255,.45);}' +
    '#ph-preloader .ph-bar{width:55%;height:3px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;}' +
    '#ph-preloader .ph-bar span{display:block;height:100%;width:40%;border-radius:3px;' +
    'background:linear-gradient(90deg,#00c6ff,#3b5bff,#a53bff);animation:phSlide 1.1s ease-in-out infinite;}' +
    '@keyframes phIn{from{opacity:0;transform:scale(.94);}to{opacity:1;transform:scale(1);}}' +
    '@keyframes phGlow{0%,100%{filter:drop-shadow(0 0 10px rgba(59,91,255,.35));}50%{filter:drop-shadow(0 0 26px rgba(165,59,255,.6));}}' +
    '@keyframes phSlide{0%{transform:translateX(-110%);}100%{transform:translateX(280%);}}' +
    'html.ph-lock,html.ph-lock body{overflow:hidden!important;}' +
    '@media(prefers-reduced-motion:reduce){#ph-preloader .ph-logo.ph-ready{animation:none!important;}#ph-preloader .ph-bar span{animation:none!important;}}';

  var style = document.createElement('style');
  style.id = 'ph-preload-css';
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  var el = document.createElement('div');
  el.id = 'ph-preloader';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="ph-wrap"><img class="ph-logo" alt=""><div class="ph-fallback">Prime Hindi</div><div class="ph-bar"><span></span></div></div>';
  document.documentElement.appendChild(el);

  var logoEl = el.querySelector('.ph-logo');
  var fallbackEl = el.querySelector('.ph-fallback');
  var logoCandidates = [];
  var settled = false;

  function addLogoCandidate(value) {
    if (typeof value === 'string' && value.trim() && !logoCandidates.includes(value.trim())) {
      logoCandidates.push(value.trim());
    }
  }

  function tryLogo(index) {
    if (settled) return;
    if (index >= logoCandidates.length) {
      settled = true;
      fallbackEl.style.display = 'block';
      return;
    }
    var candidate = new Image();
    candidate.onload = function () {
      if (settled) return;
      settled = true;
      logoEl.src = candidate.src;
      logoEl.classList.add('ph-ready');
    };
    candidate.onerror = function () {
      tryLogo(index + 1);
    };
    candidate.src = logoCandidates[index];
  }

  // Same-origin API avoids the obsolete Netlify backend URL previously used
  // by the preloader. The branding endpoint remains the source of truth.
  fetch('/api/branding', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('Branding request failed');
      return response.json();
    })
    .then(function (data) {
      if (data && typeof data.logoUrl === 'string') addLogoCandidate(data.logoUrl);
      addLogoCandidate('/logo.png');
      addLogoCandidate('/logo.jpg');
      addLogoCandidate('/app-icon.svg');
      tryLogo(0);
    })
    .catch(function () {
      addLogoCandidate('/logo.png');
      addLogoCandidate('/logo.jpg');
      addLogoCandidate('/app-icon.svg');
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
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 700);
    }, wait);
  }

  function catalogDone() {
    try {
      return typeof catalogReady === 'undefined' ? true : catalogReady === true;
    } catch (error) {
      return false;
    }
  }

  function check() {
    if (!done && loaded && catalogDone()) hide();
  }

  if (!loaded) window.addEventListener('load', function () {
    loaded = true;
    check();
  });
  var checkTimer = setInterval(check, 120);
  setTimeout(function () {
    clearInterval(checkTimer);
    hide();
  }, MAX_TIME);

  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      if (el.parentNode) el.parentNode.removeChild(el);
      document.documentElement.classList.remove('ph-lock');
    }
  });
})();