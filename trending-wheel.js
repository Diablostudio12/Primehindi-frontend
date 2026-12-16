/* Prime Hindi "Trending now" circular spotlight wheel.
   Additive: loaded by server.js right after hero-desktop.js. It wraps V.home and swaps ONLY the
   "Trending now" section for a swipeable wheel that shows the same titles the old carousel showed.
   index.html and every other script stay untouched; if anything here fails, the old carousel stays. */
(function () {
  'use strict';
  if (window.__phTrendingWheel || typeof V === 'undefined' || typeof A === 'undefined') return;
  window.__phTrendingWheel = true;

  var STEP = 21;          /* degrees between two posters on the wheel */
  var AUTO_MS = 5500;     /* auto-advance interval */
  var USER_HOLD = 4000;   /* after a manual slide, auto-slide continues again after this long */
  var TITLE = 'Trending now';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function log(e) { try { console.error('[PrimeHindi] trending wheel failed:', e); } catch (_) {} }
  function E(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function posterUrl(src, w) {
    if (!src) return '';
    return /^https?:\/\//i.test(src) ? '/img?u=' + encodeURIComponent(src) + '&w=' + w : src;
  }

  /* ---------- styles ---------- */
  var css = [
    '.phw-sec{overflow:visible}',
    '.phw{--cw:clamp(150px,46vw,220px);position:relative;color:var(--tx,#F2F5FA);margin:0 -18px}',
    '@media(min-width:800px){.phw{--cw:230px;margin:0}}',
    '.phw-stage{position:relative;height:calc(var(--cw)*2.05 + 36px);overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:grab;outline:0}',
    '.phw-stage:active{cursor:grabbing}',
    '.phw-stage:focus-visible{box-shadow:inset 0 0 0 2px var(--ac,#08cfff);border-radius:16px}',
    '.phw-glow{position:absolute;left:50%;top:calc(var(--cw)*.8 + 20px);width:min(130vw,980px);aspect-ratio:1;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(8,207,255,.17),transparent 70%);pointer-events:none}',
    '.phw-ring{position:absolute;left:50%;top:calc(var(--cw)*.75 + 20px);width:calc(var(--cw)*4.4);aspect-ratio:1;transform:translateX(-50%);border-radius:50%;border:1px solid var(--ln,#1E2536);pointer-events:none;-webkit-mask-image:linear-gradient(#000,transparent 42%);mask-image:linear-gradient(#000,transparent 42%)}',
    '.phw-card{position:absolute;left:50%;top:20px;width:var(--cw);aspect-ratio:2/3;display:block;overflow:hidden;border-radius:20px;background:linear-gradient(160deg,var(--a,#3675ff),var(--b,#111622));border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 38px -14px rgba(0,0,0,.7);transition:transform .55s cubic-bezier(.22,.8,.24,1),opacity .45s ease,filter .45s ease;will-change:transform;color:inherit;text-decoration:none;-webkit-user-drag:none}',
    '.phw-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;-webkit-user-drag:none}',
    '.phw-card:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top,rgba(10,13,20,.5),transparent 36%)}',
    '.phw-card.is-on{border:2px solid var(--ac,#08cfff);box-shadow:0 0 0 4px rgba(8,207,255,.14),0 26px 48px -16px rgba(0,0,0,.85)}',
    '.phw-card.is-on:after{background:linear-gradient(to top,rgba(10,13,20,.3),transparent 28%)}',
    '.phw-card:focus-visible{outline:2px solid #fff;outline-offset:3px}',
    '.phw-ph{position:absolute;inset:0;display:grid;place-items:center;padding:14px;text-align:center;font:700 15px/1.25 Sora,Inter,system-ui,sans-serif;color:#fff}',
    '.phw-star{position:absolute;top:10px;left:10px;z-index:2;font-style:normal;font-weight:700;font-size:12px;padding:4px 9px;border-radius:999px;background:rgba(10,13,20,.78);color:#ffd36a;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}',
    '.phw-ar{position:absolute;top:calc(var(--cw)*.75 + 20px - 21px);z-index:30;width:42px;height:42px;padding:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:var(--tx,#F2F5FA);background:rgba(10,13,20,.72);border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:background .2s,color .2s,transform .15s}',
    '.phw-ar:hover{background:var(--ac,#08cfff);color:#04121a}',
    '.phw-ar:active{transform:scale(.92)}',
    '.phw-ar:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    '.phw-prev{left:10px}.phw-next{right:10px}',
    '@media(min-width:800px){.phw-prev{left:calc(50% - 330px)}.phw-next{right:calc(50% - 330px)}}',
    '.phw-infos{position:relative;z-index:40;display:grid;margin:calc(var(--cw)*-.55) 18px 0;padding:20px 18px 18px;border-radius:22px;background:var(--cd,#111622);border:1px solid var(--ln,#1E2536);box-shadow:0 -10px 30px -12px rgba(0,0,0,.6)}',
    '@media(min-width:800px){.phw-infos{max-width:760px;margin-left:auto;margin-right:auto;padding:24px 26px 22px}}',
    '.phw-info{grid-area:1/1;visibility:hidden;min-width:0}',
    '.phw-info.is-on{visibility:visible;animation:phwIn .35s ease both}',
    '@keyframes phwIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '.phw-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}',
    '.phw-rank{font-weight:800;font-size:14px;color:var(--ac,#08cfff)}',
    '.phw-chip{font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(8,207,255,.13);color:var(--ac,#08cfff)}',
    '.phw-chip.soft{background:rgba(255,255,255,.07);color:var(--mu,#8A94A8)}',
    '.phw-name{margin:0 0 8px;font:800 clamp(21px,5.4vw,28px)/1.15 Sora,Inter,system-ui,sans-serif;letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.phw-desc{margin:0 0 16px;color:var(--mu,#8A94A8);font-size:14.5px;line-height:1.55;max-width:64ch;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
    '.phw-act{display:flex;flex-wrap:wrap;gap:10px}',
    '.phw-cta,.phw-ghost{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:46px;padding:0 22px;border-radius:14px;font-weight:800;font-size:15.5px;text-decoration:none;transition:transform .15s,filter .2s}',
    '.phw-cta{background:var(--ac,#08cfff);color:#04121a;box-shadow:0 10px 24px -10px rgba(8,207,255,.7)}',
    '.phw-ghost{background:rgba(255,255,255,.08);color:var(--tx,#F2F5FA);border:1px solid rgba(255,255,255,.12)}',
    '.phw-cta:hover,.phw-ghost:hover{filter:brightness(1.1)}',
    '.phw-cta:active,.phw-ghost:active{transform:scale(.97)}',
    '.phw-cta:focus-visible,.phw-ghost:focus-visible{outline:2px solid #fff;outline-offset:3px}',
    '@media(prefers-reduced-motion:reduce){.phw-card{transition:none}.phw-info.is-on{animation:none}.phw-ar{transition:none}}'
  ].join('');
  function injectCss() {
    if (document.getElementById('phw-css')) return;
    var s = document.createElement('style');
    s.id = 'phw-css';
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---------- build the section from the old Trending section ---------- */
  function findAnime(id) {
    for (var k = 0; k < A.length; k++) { if (String(A[k].i) === id) return A[k]; }
    return null;
  }
  function parse(sectionHtml) {
    var t = document.createElement('template');
    t.innerHTML = sectionHtml;
    var items = [], seen = {};
    var cards = t.content.querySelectorAll('a.cd');
    for (var i = 0; i < cards.length; i++) {
      var m = /#\/anime\/([^\/?#]+)/.exec(cards[i].getAttribute('href') || '');
      if (!m) continue;
      var id = decodeURIComponent(m[1]);
      if (seen[id]) continue;
      var a = findAnime(id);
      if (!a) continue;
      seen[id] = 1;
      var im = cards[i].querySelector('img'), r = cards[i].querySelector('.po i');
      items.push({ a: a, id: id, src: im ? im.getAttribute('src') : (a.posterUrl || ''), rating: r ? r.textContent.trim() : '' });
    }
    var link = t.content.querySelector('.pn-sh a, .sh a');
    return { items: items, viewAll: (link && link.getAttribute('href')) || '#/list/trending' };
  }

  function panel(x, i) {
    var a = x.a, chips = '';
    var ty = String(a.type || '').trim();
    if (ty) chips += '<span class="phw-chip soft">' + (/movie/i.test(ty) ? 'Movie' : 'Series') + '</span>';
    if (a.g) chips += '<span class="phw-chip">' + E(a.g) + '</span>';
    var n = Number(a.n);
    if (n > 0 && !/movie/i.test(ty)) chips += '<span class="phw-chip soft">' + n + (n === 1 ? ' episode' : ' episodes') + '</span>';
    if (x.rating) chips += '<span class="phw-chip soft">' + E(x.rating) + '</span>';
    var desc = String(a.description || '').replace(/\s+/g, ' ').trim();
    var id = encodeURIComponent(x.id);
    var canWatch = Array.isArray(a.episodes) && a.episodes.length > 0;
    return '<article class="phw-info" data-n="' + i + '" aria-hidden="true">' +
      '<div class="phw-meta"><span class="phw-rank">#' + (i + 1) + ' Trending</span>' + chips + '</div>' +
      '<h3 class="phw-name">' + E(a.t) + '</h3>' +
      (desc ? '<p class="phw-desc">' + E(desc) + '</p>' : '') +
      '<div class="phw-act">' +
      (canWatch ? '<a class="phw-cta" href="#/watch/' + id + '/1"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>Watch now</a><a class="phw-ghost" href="#/anime/' + id + '">Details</a>'
                : '<a class="phw-cta" href="#/anime/' + id + '">View details</a>') +
      '</div></article>';
  }

  function wheelSection(p) {
    var items = p.items, n = items.length;
    var cards = items.map(function (x, i) {
      var a = x.a;
      var eager = (i < 3 || i >= n - 2);
      return '<a class="phw-card" href="#/anime/' + encodeURIComponent(x.id) + '" data-n="' + i + '" tabindex="-1" aria-label="' + E(a.t) + '" draggable="false" style="--a:' + E((a.c && a.c[0]) || '#3675ff') + ';--b:' + E((a.c && a.c[1]) || '#111622') + '">' +
        '<span class="phw-ph">' + E(a.t) + '</span>' +
        (x.src ? '<img src="' + E(posterUrl(x.src, 480)) + '" data-o="' + E(x.src) + '" alt="' + E(a.t) + '"' + (eager ? '' : ' loading="lazy"') + ' decoding="async" draggable="false" onerror="if(!this.dataset.f&amp;&amp;this.dataset.o){this.dataset.f=1;this.src=this.dataset.o}else{this.remove()}">' : '') +
        (x.rating ? '<i class="phw-star">' + E(x.rating) + '</i>' : '') +
        '</a>';
    }).join('');
    var arrow = function (cls, label, d) {
      return '<button class="phw-ar ' + cls + '" type="button" aria-label="' + label + '"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg></button>';
    };
    return '<section class="pn-sec phw-sec"><div class="pn-sh"><h2>' + TITLE + '</h2><a href="' + E(p.viewAll) + '">View all &rsaquo;</a></div>' +
      '<div class="phw" data-phw>' +
      '<div class="phw-stage" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Trending anime">' +
      '<div class="phw-glow"></div><div class="phw-ring"></div>' + cards +
      arrow('phw-prev', 'Previous anime', 'M15 5l-7 7 7 7') + arrow('phw-next', 'Next anime', 'M9 5l7 7-7 7') +
      '</div>' +
      '<div class="phw-infos" aria-live="polite">' + items.map(panel).join('') + '</div>' +
      '</div></section>';
  }

  function swap(html) {
    if (typeof html !== 'string') return html;
    var h = html.indexOf('<h2>' + TITLE + '</h2>');
    if (h < 0) return html;
    var s = html.lastIndexOf('<section', h), e = html.indexOf('</section>', h);
    if (s < 0 || e < 0) return html;
    e += 10;
    var p = parse(html.slice(s, e));
    if (p.items.length < 3) return html;   /* too few titles for a wheel: keep the old carousel */
    return html.slice(0, s) + wheelSection(p) + html.slice(e);
  }

  var origHome = V.home;
  V.home = function () {
    var html = origHome.apply(this, arguments);
    try {
      var out = swap(html);
      if (out !== html) { injectCss(); setTimeout(scan, 0); }
      return out;
    } catch (e) { log(e); return html; }
  };

  /* ---------- behaviour ---------- */
  function init(root) {
    var stage = root.querySelector('.phw-stage');
    var cards = [].slice.call(root.querySelectorAll('.phw-card'));
    var panels = [].slice.call(root.querySelectorAll('.phw-info'));
    var n = cards.length;
    if (!stage || n < 3 || panels.length !== n) return;
    var active = 0, timer = 0, inView = true, lastUser = 0;
    var drag = null, moved = false, dragEnd = 0;

    function visible() { return window.innerWidth >= 800 ? 3 : 2; }

    function layout() {
      var cw = cards[0].offsetWidth || 190, R = cw * 2.2, v = visible();
      cards.forEach(function (c, i) {
        var d = i - active;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        var ad = Math.abs(d), rad = d * STEP * Math.PI / 180;
        var x = Math.sin(rad) * R, y = (1 - Math.cos(rad)) * R;
        var s = ad === 0 ? 1 : Math.max(.6, 1 - ad * .13);
        c.style.transform = 'translate3d(calc(-50% + ' + x.toFixed(1) + 'px),' + y.toFixed(1) + 'px,0) rotate(' + (d * STEP) + 'deg) scale(' + s.toFixed(3) + ')';
        c.style.zIndex = String(20 - ad);
        c.style.opacity = ad > v ? '0' : (ad === 0 ? '1' : (ad === 1 ? '.92' : (ad === 2 ? '.6' : '.4')));
        c.style.filter = ad === 0 ? 'none' : 'brightness(.58) saturate(.9)';
        c.style.pointerEvents = ad > v ? 'none' : 'auto';
        c.classList.toggle('is-on', ad === 0);
        c.setAttribute('tabindex', ad === 0 ? '0' : '-1');
        c.setAttribute('aria-hidden', ad === 0 ? 'false' : 'true');
      });
      panels.forEach(function (p, i) {
        p.classList.toggle('is-on', i === active);
        p.setAttribute('aria-hidden', i === active ? 'false' : 'true');
      });
    }

    function go(i, user) {
      i = ((i % n) + n) % n;
      if (user) lastUser = Date.now();
      if (i === active) return;
      active = i;
      layout();
    }

    function tick() {
      if (!document.body.contains(root)) { clearInterval(timer); window.removeEventListener('resize', onResize); return; }
      if (reduce || !inView || document.hidden || drag) return;
      if (document.activeElement === stage && stage.matches(':focus-visible')) return; /* keyboard user is on the wheel */
      if (Date.now() - lastUser < USER_HOLD) return;
      go(active + 1, false);
    }
    if (!reduce) timer = setInterval(tick, AUTO_MS);

    root.querySelector('.phw-next').addEventListener('click', function () { go(active + 1, true); });
    root.querySelector('.phw-prev').addEventListener('click', function () { go(active - 1, true); });

    stage.addEventListener('click', function (e) {
      var c = e.target.closest ? e.target.closest('.phw-card') : null;
      if (!c) return;
      if (Date.now() - dragEnd < 150) { e.preventDefault(); return; }
      var i = Number(c.getAttribute('data-n'));
      if (i !== active) { e.preventDefault(); go(i, true); }
    });

    stage.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || (e.target.closest && e.target.closest('.phw-ar'))) return;
      drag = { x: e.clientX }; moved = false;
    });
    stage.addEventListener('pointermove', function (e) {
      if (drag && Math.abs(e.clientX - drag.x) > 10) moved = true;
    });
    function finish(e) {
      if (!drag) return;
      var dx = (typeof e.clientX === 'number' ? e.clientX : drag.x) - drag.x;
      drag = null;
      if (moved) {
        dragEnd = Date.now();
        if (dx < -35) go(active + 1, true);
        else if (dx > 35) go(active - 1, true);
      }
    }
    stage.addEventListener('pointerup', finish);
    stage.addEventListener('pointercancel', finish);
    stage.addEventListener('pointerleave', finish);

    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1, true); }
    });


    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: .15 }).observe(root);
    }

    var rt = 0;
    function onResize() { clearTimeout(rt); rt = setTimeout(layout, 120); }
    window.addEventListener('resize', onResize);

    layout();
  }

  function scan() {
    var roots = document.querySelectorAll('.phw[data-phw]:not([data-phw-ready])');
    for (var i = 0; i < roots.length; i++) {
      roots[i].setAttribute('data-phw-ready', '1');
      try { init(roots[i]); } catch (e) { log(e); }
    }
  }
  var app = document.getElementById('app');
  if (app && window.MutationObserver) new MutationObserver(scan).observe(app, { childList: true, subtree: true });
})();
