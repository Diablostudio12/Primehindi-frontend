/* Admin portal + editor panel: "Download" (Allowed / Not allowed) select in the anime form. Additive. */
(function () {
  'use strict';
  if (window.__pdiAdminDownload) return;
  window.__pdiAdminDownload = true;
  var origFetch = window.fetch.bind(window);
  var SEL = 'pdiDownloadSelect';
  var $ = function (id) { return document.getElementById(id); };
  function token() { return sessionStorage.getItem('ps_admin_token') || ''; }

  function loadList() {
    return origFetch('/api/admin/anime', { headers: { Authorization: 'Bearer ' + token() }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('list'); return r.json(); })
      .then(function (rows) { return Array.isArray(rows) ? rows : []; });
  }

  function sync(form, sel) {
    var id = form.elements.animeId && form.elements.animeId.value;
    var slug = form.elements.slug && form.elements.slug.value;
    if (!id && !slug) { sel.value = '0'; sel.dataset.ready = '1'; return; }
    sel.dataset.ready = '0';
    loadList().then(function (list) {
      var cur = list.filter(function (a) {
        return id ? String(a.id) === String(id) : a.slug === slug;
      })[0];
      sel.value = cur && cur.allow_download === true ? '1' : '0';
      sel.dataset.ready = '1';
    }).catch(function () { /* stays not ready: backend keeps the saved value */ });
  }

  function decorate(form) {
    var poster = form.elements.posterUrl && form.elements.posterUrl.closest('.field');
    if (!poster) return;
    var wrap = document.createElement('div');
    wrap.className = 'field wide full';
    wrap.innerHTML = '<label>DOWNLOAD</label><select id="' + SEL + '"><option value="0" selected>Not allowed</option><option value="1">Allowed (show Download button)</option></select><div class="uploadHint">Allowed anime get a Download button on the watch page.</div>';
    poster.parentNode.insertBefore(wrap, poster);
    var sel = wrap.querySelector('select');
    sel.dataset.ready = '0';
    sync(form, sel);
    // Editor panel reuses one static form: re-read the saved value whenever Edit is clicked.
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-edit-anime]')) setTimeout(function () { sync(form, sel); }, 60);
    });
    form.addEventListener('reset', function () { sel.dataset.ready = '1'; });
  }

  function check() {
    var f = $('animeForm');
    if (f && !$(SEL)) decorate(f);
  }
  new MutationObserver(check).observe(document.documentElement, { childList: true, subtree: true });
  check();

  // Add allowDownload to the anime save request (POST create / PUT update).
  var prevFetch = window.fetch;
  window.fetch = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      var sel = $(SEL);
      if (sel && sel.dataset.ready === '1' && (method === 'POST' || method === 'PUT') &&
          /\/api\/admin\/anime(\/\d+)?(\?|$)/.test(url) && init && typeof init.body === 'string') {
        var b = JSON.parse(init.body);
        b.allowDownload = sel.value === '1';
        init = Object.assign({}, init, { body: JSON.stringify(b) });
      }
    } catch (e) { /* send original request */ }
    return prevFetch.call(window, input, init);
  };
})();

/* Admin: search bar above the anime picker in "Add episode" and "Bulk episode uploader". Additive; the original <select> stays the source of truth. */
(function () {
  'use strict';
  if (window.__phAnimePickerSearch) return;
  window.__phAnimePickerSearch = true;

  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ''); }

  function enhance(sel) {
    if (!sel || sel.dataset.phSearch === '1') return;
    sel.dataset.phSearch = '1';
    var all = Array.prototype.map.call(sel.options, function (o) { return { value: o.value, text: o.textContent }; });

    var box = document.createElement('div');
    box.style.cssText = 'margin:0 0 8px';
    var input = document.createElement('input');
    input.type = 'search';
    input.className = 'search';
    input.placeholder = 'Search anime by name or ID…';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('aria-label', 'Search anime');
    input.style.cssText = 'width:100%;box-sizing:border-box;min-height:44px';
    var info = document.createElement('div');
    info.style.cssText = 'font-size:12px;color:#9eacc5;margin-top:4px;min-height:14px';
    box.appendChild(input);
    box.appendChild(info);
    sel.parentNode.insertBefore(box, sel);

    function render(list, keep) {
      sel.innerHTML = '';
      if (!list.length) {
        var none = document.createElement('option');
        none.value = '';
        none.textContent = 'No anime found';
        none.disabled = true;
        none.selected = true;
        sel.appendChild(none);
        return;
      }
      list.forEach(function (it) {
        var o = document.createElement('option');
        o.value = it.value;
        o.textContent = it.text;
        sel.appendChild(o);
      });
      var has = list.some(function (it) { return it.value === keep; });
      sel.value = has ? keep : list[0].value;
    }

    function run() {
      var q = norm(input.value);
      var raw = input.value.trim();
      var keep = sel.value;
      var list = !q ? all : all.filter(function (it) {
        return norm(it.text).indexOf(q) !== -1 || it.value === raw;
      });
      render(list, keep);
      if (q) {
        info.textContent = list.length + ' of ' + all.length + ' matches';
        if (list.length > 1) sel.size = Math.min(6, list.length); else sel.removeAttribute('size');
      } else {
        info.textContent = '';
        sel.removeAttribute('size');
      }
      if (sel.value !== keep) sel.dispatchEvent(new Event('change', { bubbles: true }));
    }

    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
    });
    sel.addEventListener('change', function () { if (sel.size > 1) sel.removeAttribute('size'); });
  }

  function check() {
    enhance(document.getElementById('bulkAnime'));
    enhance(document.querySelector('#episodeForm select[name="animeId"]'));
  }
  new MutationObserver(check).observe(document.documentElement, { childList: true, subtree: true });
  check();
})();
