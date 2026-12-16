/* Home visual fixes (additive CSS only). Loaded last by server.js. */
(function () {
  'use strict';
  if (document.getElementById('ph-home-fixes')) return;
  var css = [
    '.ph-carousel-wrap:after,.ph-carousel-wrap:before{display:none!important}',
    '.ph-genre-grid a{background:var(--cd,#111622)!important;border:1px solid var(--ln,#1E2536)!important;border-radius:16px!important;box-shadow:none!important;padding:16px 14px!important;min-height:74px!important;height:auto!important;display:flex!important;flex-direction:column!important;justify-content:space-between!important;gap:12px!important;overflow:visible!important}',
    '.ph-genre-grid a>*:first-child{font-weight:800!important;font-size:18px!important;color:var(--tx,#F2F5FA)!important}',
    '.ph-genre-grid a>*:last-child{display:flex!important;align-items:center!important;justify-content:space-between!important;color:var(--mu,#8A94A8)!important;font-size:14px!important}',
    '.phw-desc,.phw-ghost{display:none!important}',
    '.phw-cta{background:#e8202f!important;color:#fff!important;box-shadow:none!important}',
    '@media(max-width:799px){',
    '.hs-d{display:none!important}',
    'footer{position:relative!important;overflow:hidden!important}',
    'footer .fnp{position:absolute!important;right:-8px!important;bottom:0!important;float:none!important;margin:0!important;width:min(62vw,300px)!important;max-width:none!important;max-height:none!important;height:auto!important;z-index:1!important}',
    'footer .fi{position:relative!important;z-index:2!important}',
    '}'
  ].join('');
  var s = document.createElement('style');
  s.id = 'ph-home-fixes';
  s.textContent = css;
  (document.head || document.documentElement).appendChild(s);
})();
