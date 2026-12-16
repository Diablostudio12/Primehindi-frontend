/* Public site: 18+ toggle. Loaded in <head> so the fetch wrapper is ready before the catalog loads.
   - Toggle OFF: normal catalog (backend hides 18+ anime).
   - Toggle ON : ONLY 18+ anime are shown (home, search, browse, studio pages). */
(function () {
  'use strict';
  if (window.__pdiAdult) return;
  window.__pdiAdult = true;
  var KEY = 'pdi_adult_ok';
  function isOn() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function setOn(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* ignore */ } }

  var API_LIST = /^(https?:\/\/[^/]+)?\/api\/anime(\?|$)/;
  var API_STUDIO_PAGE = /^(https?:\/\/[^/]+)?\/api\/studios\/[^/?]+(\?|$)/;

  // Keep only anime flagged is_adult === true (works for [..] and { anime: [..] } responses).
  function adultOnly(body) {
    if (Array.isArray(body)) {
      return body.filter(function (r) { return r && r.is_adult === true; });
    }
    if (body && Array.isArray(body.anime)) {
      var copy = {};
      for (var k in body) if (Object.prototype.hasOwnProperty.call(body, k)) copy[k] = body[k];
      copy.anime = body.anime.filter(function (r) { return r && r.is_adult === true; });
      return copy;
    }
    return body;
  }

  // When ON: ask the API for 18+ anime too (backend hides them otherwise), then drop all non-18+ anime.
  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var wantOnlyAdult = false;
    try {
      if (isOn() && typeof input === 'string') {
        var method = ((init && init.method) || 'GET').toUpperCase();
        if (method === 'GET' && /^(https?:\/\/[^/]+)?\/api\/(anime|studios)(\/|\?|$)/.test(input) && !/[?&]adult=/.test(input)) {
          wantOnlyAdult = API_LIST.test(input) || API_STUDIO_PAGE.test(input);
          input = input + (input.indexOf('?') > -1 ? '&' : '?') + 'adult=1';
        } else if (method === 'GET' && (API_LIST.test(input) || API_STUDIO_PAGE.test(input))) {
          wantOnlyAdult = true;
        }
      }
    } catch (e) { /* ignore */ }
    var p = origFetch(input, init);
    if (!wantOnlyAdult) return p;
    return p.then(function (res) {
      if (!res || !res.ok) return res;
      return res.clone().json().then(function (body) {
        return new Response(JSON.stringify(adultOnly(body)), {
          status: res.status,
          statusText: res.statusText,
          headers: { 'Content-Type': 'application/json' }
        });
      }).catch(function () { return res; });
    });
  };

  var css = '.pdi-adult{display:inline-flex;align-items:center;gap:7px;border:1px solid rgba(255,255,255,.28);background:transparent;color:inherit;border-radius:999px;padding:5px 10px 5px 9px;font:700 12px/1 inherit;cursor:pointer;white-space:nowrap}' +
    '.pdi-adult i{width:26px;height:14px;border-radius:999px;background:#5b6178;position:relative;transition:.2s;flex:none}' +
    '.pdi-adult i:after{content:"";position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:#fff;transition:.2s}' +
    '.pdi-adult.on{border-color:#ff4d6d}.pdi-adult.on i{background:#ff4d6d}' +
    /* Knob fix: ONE positioning method only (left + self-width), so it can never overflow the track
       (earlier, left:14px + translateX(11px) from the header CSS were stacking up). */
    'html body .pdi-adult i{display:block!important;position:relative!important;flex:none!important;overflow:visible!important}' +
    'html body .pdi-adult:not(.on) i,html body #headerAgeToggle.pdi-adult:not(.on) i{background:#5b6178!important}' +
    'html body .pdi-adult.on i,html body #headerAgeToggle.pdi-adult.on i{background:#ff4d6d!important}' +
    'html body .pdi-adult:not(.on) i:after,html body #headerAgeToggle.pdi-adult:not(.on) i:after{top:50%!important;left:2px!important;right:auto!important;transform:translate(0,-50%)!important;transition:left .18s,transform .18s!important}' +
    'html body .pdi-adult.on i:after,html body #headerAgeToggle.pdi-adult.on i:after{top:50%!important;left:calc(100% - 2px)!important;right:auto!important;transform:translate(-100%,-50%)!important;transition:left .18s,transform .18s!important}' +
    '#dr .pdi-adult{margin:10px 16px;align-self:flex-start}' +
    '#pdiAdultModal{position:fixed;inset:0;z-index:99999;background:rgba(5,7,14,.78);display:flex;align-items:center;justify-content:center;padding:18px}' +
    '#pdiAdultModal .box{max-width:380px;width:100%;background:#121626;color:#f3f5fb;border:1px solid #252b44;border-radius:18px;padding:22px;text-align:center;font:15px/1.45 system-ui,sans-serif}' +
    '#pdiAdultModal h3{margin:0 0 8px;font-size:20px}#pdiAdultModal p{margin:0 0 18px;color:#aab2cc}' +
    '#pdiAdultModal button{font:inherit;font-weight:700;border-radius:11px;padding:11px 16px;cursor:pointer;border:1px solid #252b44;background:#171c30;color:#f3f5fb;margin:0 4px}' +
    '#pdiAdultModal button.go{background:linear-gradient(135deg,#ff4d6d,#8b5cf6);border-color:transparent}';

  function paint() {
    document.querySelectorAll('.pdi-adult').forEach(function (b) {
      b.classList.toggle('on', isOn());
      b.setAttribute('aria-pressed', isOn() ? 'true' : 'false');
    });
  }

  function confirmAge(done) {
    var m = document.createElement('div');
    m.id = 'pdiAdultModal';
    m.innerHTML = '<div class="box"><h3>18+ content</h3><p>This will show only anime meant for adults. Are you 18 years or older?</p><button type="button" data-no>Cancel</button><button type="button" class="go" data-yes>Yes, I am 18+</button></div>';
    m.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-yes')) { m.remove(); done(); }
      else if (e.target.hasAttribute('data-no') || e.target === m) m.remove();
    });
    document.body.appendChild(m);
  }

  function toggle() {
    if (isOn()) {
      setOn(false);
      location.href = '/';
    } else {
      confirmAge(function () { setOn(true); location.reload(); });
    }
  }

  function makeBtn() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pdi-adult';
    b.setAttribute('aria-label', 'Toggle 18+ content');
    b.innerHTML = '18+<i></i>';
    b.addEventListener('click', toggle);
    return b;
  }

  function mount() {
    if (!document.querySelector('style[data-pdi-adult-style]')) {
      var st = document.createElement('style');
      st.setAttribute('data-pdi-adult-style', '1');
      st.textContent = css;
      document.head.appendChild(st);
    }
    var header = document.querySelector('header');
    if (header) {
      // index.html already owns the visible header toggle; bind it instead of cloning it.
      var existing = document.getElementById('headerAgeToggle') || header.querySelector('.pdi-adult');
      if (existing) {
        existing.classList.add('pdi-adult');
        if (!existing.dataset.pdiAdultBound) {
          existing.dataset.pdiAdultBound = '1';
          existing.addEventListener('click', toggle);
        }
      } else {
        var acc = document.getElementById('accountBtn');
        header.insertBefore(makeBtn(), acc || header.lastElementChild);
      }
    }
    var dr = document.getElementById('dr');
    if (dr && !dr.querySelector('.pdi-adult')) dr.insertBefore(makeBtn(), dr.firstChild);
    paint();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
