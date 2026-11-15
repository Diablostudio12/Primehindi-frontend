/* Prime Hindi home polish (loaded as /hero-desktop.js by server.js; replaces the old desktop-only hero).
   Smooth crossfade hero slider, clean home sections, "View all" pages, desktop header search + avatar,
   notifications docked in header, no bottom tabs on desktop, footer fit. Additive: index.html untouched. */
(function () {
  /* Prime Hindi hero slider: minimal controls and selected-anime details panel. */
  'use strict';
  if (window.__pnPolish || typeof V === 'undefined' || typeof A === 'undefined') return;
  window.__pnPolish = true;

  var css = [
    /* ---------- layout / chrome ---------- */
    '@media(min-width:800px){#primeHindiBottomNav{display:none!important}body{padding-bottom:0!important}}',
    '@media(min-width:1200px){main:has(.hs),main:has(.pn-all){max-width:1480px}}',
    /* header search (desktop) */
    '.pn-hs{display:none}',
    '@media(min-width:800px){.pn-hs{display:flex;align-items:center;gap:8px;flex:0 1 320px;min-width:170px;height:40px;padding:0 14px;background:var(--cd);border:1px solid var(--ln);border-radius:999px;color:var(--mu)}',
    '.pn-hs input{flex:1;min-width:0;height:100%;padding:0;background:none;border:0;border-radius:0;color:var(--tx);font:14px Inter,system-ui,sans-serif}.pn-hs input:focus{outline:0}',
    '.pn-hs:focus-within{border-color:var(--ac);box-shadow:0 0 0 3px rgba(47,107,255,.2)}.pn-hs svg{flex:0 0 auto}}',
    /* account avatar */
    '.signin-btn.account-signed-in{display:inline-flex;align-items:center;gap:8px;padding:4px 12px 4px 4px;border-radius:999px;background:var(--cd);border:1px solid var(--ln);color:var(--tx)}',
    /* Keep one full-size profile image; do not nest a second circular avatar inside the button. */
    '.account-avatar-only{padding:0!important;overflow:hidden!important;border-radius:50%!important}',
    '.account-avatar-only>.header-account-avatar{display:block!important;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover!important;border-radius:50%!important}',
    '@media(max-width:600px){header #headerAgeToggle{margin-left:auto!important}header #accountBtn{flex:0 0 38px!important;width:38px!important;height:38px!important;min-width:38px!important}}',
    '.pn-av{width:30px;height:30px;flex:0 0 auto;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:linear-gradient(135deg,#7c5cff,#2f6bff);color:#fff;font:700 14px Sora,Inter,sans-serif}.pn-av img{display:block;width:100%;height:100%;object-fit:cover;border-radius:inherit}',
    '.pn-an{max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}',
    '@media(max-width:699px){.pn-an{display:none}.signin-btn.account-signed-in{padding:4px;max-width:none!important}}',
    /* notifications docked in header */
    'header #pdiNotificationWidget{position:relative!important;right:auto!important;left:auto!important;bottom:auto!important;max-width:none!important;z-index:60!important;flex:0 0 auto}',
    'header #pdiNotificationWidget:empty{display:none}',
    'header #pdiNotifToggle{width:40px;height:40px;padding:0!important;font-size:0!important;border-radius:50%!important;display:grid;place-items:center;box-shadow:none!important}',
    'header #pdiNotifToggle:before{content:"\\1F514";font-size:18px;line-height:1}',
    'header #pdiNotifPanel{position:absolute;right:0;top:calc(100% + 12px);width:min(360px,calc(100vw - 24px))}',
    /* ---------- hero slider ---------- */
    '.hs{--hs-t:7s;position:relative;overflow:hidden;margin:0 -18px 8px;height:min(520px,78vh);min-height:430px;border-radius:0 0 22px 22px;background:var(--cd);touch-action:pan-y;isolation:isolate}',
    '.hs-sl{position:absolute;inset:0;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .8s ease,visibility 0s linear .8s}',
    '.hs-sl.on{opacity:1;visibility:visible;pointer-events:auto;z-index:1;transition:opacity .8s ease}',
    '.hs-bg{position:absolute;inset:0;background-size:cover;background-position:center 20%;transform:scale(1.1);will-change:transform}',
    '.hs-sl:not(.on) .hs-bg{transition:transform 0s linear .8s}.hs-sl.on .hs-bg{transform:scale(1);transition:transform 9s ease-out}',
    '.hs-sh{position:absolute;inset:0;background:linear-gradient(0deg,var(--bg) 6%,rgba(10,13,20,.78) 42%,rgba(10,13,20,.12) 100%)}',
    '.hs-in{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:space-between;gap:32px;max-width:1480px;margin:0 auto;padding:0 20px 54px}',
    '.hs-l{min-width:0;max-width:640px}',
    '.hs-l>*{opacity:0;transform:translateY(16px);transition:opacity .55s ease,transform .55s ease}',
    '.hs-sl.on .hs-l>*{opacity:1;transform:none}',
    '.hs-sl.on .hs-l>:nth-child(1){transition-delay:.15s}.hs-sl.on .hs-l>:nth-child(2){transition-delay:.25s}.hs-sl.on .hs-l>:nth-child(3){transition-delay:.35s}.hs-sl.on .hs-l>:nth-child(4){transition-delay:.45s}.hs-sl.on .hs-l>:nth-child(5){transition-delay:.55s}.hs-sl.on .hs-l>:nth-child(6){transition-delay:.65s}',
    '.hs-c{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.hs-c span{font:700 11px Inter,sans-serif;letter-spacing:.04em;padding:4px 10px;border-radius:999px;border:1px solid}',
    '.hs-c .a{color:#34d399;background:rgba(52,211,153,.14);border-color:rgba(52,211,153,.4)}.hs-c .b{color:#a78bfa;background:rgba(167,139,250,.14);border-color:rgba(167,139,250,.4)}.hs-c .c{color:#60a5fa;background:rgba(96,165,250,.14);border-color:rgba(96,165,250,.4)}.hs-c .d{color:#fbbf24;background:rgba(251,191,36,.14);border-color:rgba(251,191,36,.4)}',
    '.hs-t{font:800 clamp(28px,6vw,58px)/1.06 Sora,Inter,sans-serif;margin:0 0 12px;letter-spacing:-.01em;text-shadow:0 2px 24px rgba(0,0,0,.5);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}',
    '.hs-m{display:flex;flex-wrap:wrap;gap:6px 18px;color:var(--sv);font-size:13.5px;margin-bottom:12px}',
    '.hs-d{color:var(--sv);font-size:14.5px;line-height:1.6;max-width:560px;margin:0 0 14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.hs-g{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}.hs-g span{background:rgba(124,92,255,.16);border:1px solid rgba(124,92,255,.35);color:#c4b5fd;border-radius:999px;padding:4px 12px;font-size:12px}',
    '.hs-b{display:flex;gap:10px;flex-wrap:wrap}.hs-b a{display:inline-flex;align-items:center;gap:8px;padding:11px 22px;border-radius:999px;font:600 14px Inter,sans-serif;color:#fff;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:border-color .2s,transform .2s}',
    '.hs-b a:hover{border-color:#a78bfa;transform:translateY(-2px)}.hs-b a.p{background:linear-gradient(90deg,#8b5cf6,#d946ef);border:0;box-shadow:0 8px 28px rgba(139,92,246,.4)}',
    '.hs-p{display:none;flex:0 0 auto;width:230px;aspect-ratio:2/3;border-radius:16px;border:2px solid rgba(167,139,250,.55);box-shadow:0 18px 50px rgba(0,0,0,.6);background:var(--cd) center/cover no-repeat;opacity:0;transform:translateX(28px) scale(.96);transition:opacity .7s ease .3s,transform .7s ease .3s}',
    '.hs-sl.on .hs-p{opacity:1;transform:none}',
    '.hs-ar{display:none;position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(10,13,20,.6);color:#fff;font-size:24px;line-height:1;cursor:pointer;place-items:center;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:background .2s}',
    '.hs-ar:hover{background:#8b5cf6}.hs-ar.l{left:16px}.hs-ar.r{right:16px}',
    '.hs-dots{position:absolute;left:20px;bottom:18px;z-index:5;display:flex;gap:6px}',
    '.hs-dots button{width:28px;height:20px;padding:0;border:0;background:none;cursor:pointer;position:relative}.hs-dots button:after{content:"";position:absolute;left:0;right:0;top:8px;height:4px;border-radius:2px;background:rgba(255,255,255,.28);transition:background .3s}.hs-dots button.on:after{background:#fff}',
    '.hs-n{display:none;position:absolute;right:28px;bottom:18px;z-index:5;color:var(--mu);font-size:13px}.hs-n b{color:#fff}',
    '.hs-pr{position:absolute;left:0;right:0;bottom:0;height:3px;z-index:5;opacity:0;pointer-events:none;background:rgba(255,255,255,.1)}',
    '.hs-pr i{display:block;height:100%;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#8b5cf6,#d946ef);animation:hsPr var(--hs-t) linear forwards}',
    '.hs.is-paused .hs-pr i{animation-play-state:paused}@keyframes hsPr{to{transform:scaleX(1)}}',
    '@media(min-width:700px){.hs-ar{display:grid}.hs-n{display:block}.hs-in{padding:0 52px 56px}.hs-dots{left:52px}.hs-d{-webkit-line-clamp:3}}',
    '@media(min-width:900px){.hs{margin:0 0 8px;border-radius:22px;height:min(560px,72vh);min-height:480px}.hs-p{display:block}.hs-in{padding:0 96px 64px}.hs-dots{left:96px;bottom:24px}.hs-n{right:36px;bottom:24px}.hs-sh{background:linear-gradient(90deg,var(--bg) 2%,rgba(10,13,20,.78) 38%,rgba(10,13,20,.1) 78%),linear-gradient(0deg,var(--bg) 2%,transparent 40%)}.hs-d{font-size:15px}.hs-b a{padding:13px 28px;font-size:15px}}',
    /* Slider frame: use the full main container width instead of compensating with negative margins. */
    '@media(min-width:700px){main:has(.hs){width:100%;max-width:1480px;box-sizing:border-box}.hs{width:100%;margin-left:0;margin-right:0;border-radius:22px}}',
    '@media(prefers-reduced-motion:reduce){.hs-bg,.hs-l>*,.hs-p{transition:none!important;transform:none!important}.hs-sl{transition:opacity .2s!important}}',
    '.hs-sl{cursor:pointer}.hs-sl:focus-visible{outline:3px solid #a78bfa;outline-offset:-5px}',
    '.hs-b button{display:inline-flex;align-items:center;gap:8px;padding:11px 22px;border-radius:999px;font:600 14px Inter,sans-serif;color:#fff;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.hs-b button:hover{border-color:#a78bfa}',
    '.ph-hero-dialog{position:fixed;inset:0;z-index:10050;background:rgba(3,6,14,.82);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:16px}.ph-hero-dialog[hidden]{display:none}.ph-hero-dialog__panel{position:relative;width:min(920px,100%);max-height:min(92dvh,900px);overflow:auto;background:var(--bg);border:1px solid var(--ln);border-radius:20px;box-shadow:0 24px 90px #000a}.ph-hero-dialog__close{position:sticky;top:8px;float:right;z-index:5;margin:8px 8px -52px 0;width:40px;height:40px;border:1px solid var(--ln);border-radius:50%;background:rgba(17,22,34,.94);color:var(--tx);font-size:24px;cursor:pointer}.ph-hero-dialog__content{padding:0 16px 18px}.ph-hero-dialog__content .dx{margin:0!important}.ph-hero-dialog__content .dx-card{margin-left:0;margin-right:0}@media(max-width:600px){.ph-hero-dialog{padding:0;align-items:stretch}.ph-hero-dialog__panel{max-height:100dvh;border-radius:0;border-left:0;border-right:0}.ph-hero-dialog__content{padding:0 12px 20px}}',
    /* ---------- sections / cards ---------- */
    '.pn-sec{margin:30px 0 0}.pn-sh{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 14px}.pn-sh h2{font:700 20px Sora,Inter,sans-serif}.pn-sh a{color:var(--mu);font-size:13px;transition:color .2s}.pn-sh a:hover{color:#fff}',
    '.pn-g{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -18px;padding:2px 18px 10px}.pn-g::-webkit-scrollbar{display:none}',
    '.pn-g .cd{flex:0 0 138px!important;width:138px!important;min-width:138px!important;max-width:138px!important;scroll-snap-align:start;overflow:visible}',
    '.pn-g.w .cd{flex-basis:236px!important;width:236px!important;min-width:236px!important;max-width:236px!important}',
    '.pn-all{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:20px 14px}.pn-all.w{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}.pn-all .cd{width:100%!important;min-width:0!important;max-width:none!important;flex:none!important;overflow:visible}',
    '@media(min-width:800px){',
    '.pn-g{display:flex;gap:18px;overflow-x:auto;flex-wrap:nowrap;scroll-snap-type:x proximity;scrollbar-width:none;-ms-overflow-style:none;margin:0;padding:4px 0 14px}',
    '.pn-g::-webkit-scrollbar{display:none}',
    '.pn-g .cd{flex:0 0 170px!important;width:170px!important;min-width:170px!important;max-width:170px!important;scroll-snap-align:start;overflow:visible}',
    /* Keep each poster image clipped to its own 2:3 frame; never let a lazy/hover image bleed below the card. */
    '.pn-g .cd>.po{display:block;position:relative;width:100%;height:auto!important;aspect-ratio:2/3!important;overflow:hidden!important;contain:paint}',
    '.pn-g .cd>.po>img{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important}',
    '.pn-g .cd>p,.pn-g .cd>small{display:block;flex:none;min-height:0}',
    '.pn-g.w .cd{flex:0 0 260px!important;width:260px!important;min-width:260px!important;max-width:260px!important}',
    '.pn-all{grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:26px 20px}.pn-all.w{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}',
    '.cd p{font-size:15px}}',
    '.pn-ep small{display:block;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '@media(hover:hover){.gr .cd .po img,.rib .cd .po img,.pn-g .cd .po img,.pn-all .cd .po img{transition:transform .45s cubic-bezier(.2,.8,.2,1)}',
    '.gr .cd:hover .po img,.rib .cd:hover .po img,.pn-g .cd:hover .po img,.pn-all .cd:hover .po img{transform:scale(1.08)}',
    '.gr .cd .po:after,.rib .cd .po:after,.pn-g .cd .po:after,.pn-all .cd .po:after{content:"\\25B6";position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(124,92,255,.92);color:#fff;display:grid;place-items:center;font-size:18px;padding-left:3px;opacity:0;transform:scale(.7);transition:opacity .25s,transform .25s;box-shadow:0 8px 28px rgba(124,92,255,.5);pointer-events:none}',
    '.gr .cd:hover .po:after,.rib .cd:hover .po:after,.pn-g .cd:hover .po:after,.pn-all .cd:hover .po:after{opacity:1;transform:none}',
    '.pn-g .cd,.pn-all .cd,.gr .cd{transition:transform .25s}.pn-g .cd:hover,.pn-all .cd:hover,.gr .cd:hover{transform:translateY(-4px)}}',
    '.ph-badge{position:absolute;top:9px;right:8px;z-index:2;font:800 9px Inter;padding:4px 7px;border-radius:6px;letter-spacing:.04em;font-style:normal}.ph-badge.new{background:#ef4444;color:#fff}.ph-badge.dub{top:auto;bottom:9px;left:8px;right:auto;background:#6d28d9;color:#fff}.ph-badge.sub{top:auto;bottom:9px;right:8px;background:#0e7490;color:#fff}',
    '.ph-top10{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 0 12px;scrollbar-width:none}.ph-top10-card{display:flex;align-items:center;gap:4px;flex:0 0 180px;scroll-snap-align:start;min-width:0}.ph-top10-card>b{font:900 104px/.85 Sora;color:transparent;-webkit-text-stroke:2px #dce4f5;letter-spacing:-.1em}.ph-top10-card>.cd{flex:1;min-width:0;width:130px!important}.ph-top10-card .cd>p{font-size:12px}',
    '.ph-original-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ph-original{min-width:0;overflow:hidden;border:1px solid var(--ln);border-radius:16px;background:linear-gradient(135deg,rgba(47,107,255,.2),rgba(124,58,237,.18)),var(--cd);transition:transform .2s,box-shadow .2s}.ph-original-art{height:108px;display:grid;place-items:center;padding:12px;background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.12),transparent 70%)}.ph-original-art img{width:100%;height:100%;object-fit:contain}.ph-original-art b{font:700 18px Sora;text-align:center}.ph-original>div:last-child{padding:10px 12px}.ph-original strong,.ph-original small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ph-original small{margin-top:3px;color:var(--mu)}',
    '.ph-genre-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ph-genre-grid a{padding:18px 14px;border-radius:14px;background:linear-gradient(135deg,var(--genre),color-mix(in srgb,var(--genre),#111622 55%));font:700 14px Sora;box-shadow:inset 0 1px rgba(255,255,255,.2);transition:transform .2s,filter .2s}.ph-genre-grid a:active{transform:scale(.97);filter:brightness(1.15)}',
    '.ph-seasonal{display:none;margin:26px 0;padding:18px 20px;border-radius:16px;background:linear-gradient(110deg,#4f46e5,#9333ea,#db2777);color:#fff}.ph-seasonal strong,.ph-seasonal span{display:block}.ph-seasonal strong{font:700 18px Sora}.ph-seasonal span{opacity:.86;font-size:13px;margin-top:4px}',
    '.ph-genre-chips{display:none!important}',
    '@media(hover:hover){.po{transition:transform .25s,box-shadow .25s}.cd:hover .po{transform:translateY(-3px);box-shadow:0 12px 30px rgba(124,92,255,.24)}}',
    '@media(min-width:700px){.ph-genre-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.ph-original-art{height:150px}.ph-top10-card{flex-basis:210px}}',
    /* ---------- footer ---------- */
    '@media(min-width:800px){footer{min-height:0!important;padding:44px 28px 26px!important}',
    'footer .fi{max-width:1480px!important;grid-template-columns:1.6fr 1fr 1fr!important;padding-right:clamp(260px,26vw,420px)!important;min-height:300px;align-content:start}',
    'footer .fi>div{max-width:none!important}',
    'footer .fnp{right:max(24px,calc((100vw - 1480px)/2 + 24px))!important;bottom:0;height:min(calc(100% - 12px),420px)!important;width:auto;max-width:clamp(240px,24vw,380px)!important;object-fit:contain;object-position:bottom right}',
    'footer:before{right:max(0px,calc((100vw - 1480px)/2))!important}footer>p{max-width:1480px!important}}'
  ].join('');

  css +=
    '.pn-sh-actions{display:flex;align-items:center;gap:12px}.pn-carousel-controls{display:flex;gap:6px}' +
    '.pn-carousel-controls button{width:32px;height:32px;border:1px solid var(--ln);border-radius:50%;background:var(--cd);color:var(--sv);font-size:20px;line-height:1;cursor:pointer;transition:background .2s,border-color .2s,color .2s}' +
    '.pn-carousel-controls button:hover{background:var(--ac);border-color:var(--ac);color:#fff}' +
    '.pn-continue-rail{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;padding:2px 0 12px}' +
    '.pn-continue-rail::-webkit-scrollbar{display:none}' +
    '.pn-continue-card{display:block;flex:0 0 clamp(250px,29vw,340px);min-width:0;scroll-snap-align:start;border:1px solid var(--ln);border-radius:14px;overflow:hidden;background:var(--cd);transition:transform .22s,border-color .22s,box-shadow .22s}' +
    '.pn-continue-art{position:relative;aspect-ratio:16/9;overflow:hidden;background:linear-gradient(145deg,var(--cd),var(--bg))}' +
    '.pn-continue-art>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s}' +
    '.pn-continue-fallback{position:absolute;inset:0;display:grid;place-items:center;font:800 58px Sora;color:var(--sv)}' +
    '.pn-continue-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:rgba(47,107,255,.92);color:#fff;padding-left:3px;opacity:0;transition:opacity .2s}' +
    '.pn-continue-progress{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.28)}.pn-continue-progress i{display:block;height:100%;background:var(--ac)}' +
    '.pn-continue-copy{display:grid;gap:4px;padding:11px 13px 12px}.pn-continue-copy strong{font:600 14px Sora,Inter,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pn-continue-copy small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pn-continue-copy>span{display:flex;justify-content:space-between;gap:8px;color:var(--mu);font-size:11px;margin-top:3px}.pn-continue-copy>span b{color:var(--sv);font-weight:600}' +
    '@media(hover:hover){.pn-continue-card:hover{transform:translateY(-3px);border-color:var(--ac);box-shadow:0 10px 26px rgba(0,0,0,.22)}.pn-continue-card:hover .pn-continue-art>img{transform:scale(1.04)}.pn-continue-card:hover .pn-continue-play{opacity:1}}' +
    '.hs{height:min(590px,76vh);min-height:470px;margin-bottom:18px}' +
    '.hs-sh{background:linear-gradient(90deg,var(--bg) 0%,rgba(10,13,20,.82) 38%,rgba(10,13,20,.16) 82%),linear-gradient(0deg,var(--bg) 2%,transparent 48%)}' +
    '.hs-in{align-items:flex-end}.hs-l{max-width:690px}.hs-t{max-width:650px}' +
    '.hs-g span{background:rgba(47,107,255,.12);border-color:rgba(47,107,255,.3);color:#c5d7ff}' +
    '.hs-b a.p{background:var(--ac);box-shadow:0 8px 24px rgba(47,107,255,.24)}.hs-b a.p:hover{background:var(--ac);filter:brightness(1.08)}' +
    '.hs-b a.s{background:rgba(17,22,34,.82);border:1px solid var(--ln);box-shadow:none}.hs-b a.s:hover{border-color:var(--ac)}' +
    '.hs-b button{background:rgba(17,22,34,.82);border-color:var(--ln)}.hs-b button:hover{border-color:var(--ac)}' +
    '.pn-sec{margin-top:28px}.pn-sh{margin-bottom:12px}.pn-sh h2{font-size:clamp(17px,2vw,20px);letter-spacing:-.02em}' +
    '.pn-g .cd>.po{border-radius:12px}.pn-g .cd>p{font-size:13px;line-height:1.35;margin-top:8px}.pn-g .cd>small{display:block;line-height:1.35;margin-top:3px}' +
    '.pn-g .cd .po:after{background:rgba(47,107,255,.92);box-shadow:0 8px 22px rgba(47,107,255,.25)}' +
    '.ph-discovery-section{margin-top:28px}.ph-discovery-section .sh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}' +
    '.ph-discovery-section .sh h2{font:700 clamp(17px,2vw,20px) Sora,Inter,sans-serif}' +
    '.ph-discovery-section .ph-discovery-rib{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;padding:2px 0 12px}' +
    '.ph-discovery-section .ph-discovery-rib::-webkit-scrollbar{display:none}' +
    '.ph-discovery-section .ph-discovery-rib .cd{flex:0 0 150px;min-width:150px;scroll-snap-align:start}' +
    '.ph-discovery-section .ph-discovery-rib .po{border-radius:12px;overflow:hidden}' +
    '@media(min-width:800px){.ph-discovery-section .ph-discovery-rib .cd{flex-basis:176px;min-width:176px}}' +
    '@media(max-width:699px){.hs{height:auto;min-height:510px;max-height:none;border-radius:16px;margin:0 0 18px}.hs-in{padding:0 22px 58px;align-items:flex-end}.hs-l{max-width:100%}.hs-t{font-size:clamp(27px,8vw,39px);-webkit-line-clamp:3}.hs-d{-webkit-line-clamp:3;font-size:13px}.hs-p{display:none}.hs-b{gap:8px}.hs-b a,.hs-b button{padding:10px 14px;font-size:12px}.hs-dots{left:20px;bottom:17px}.pn-sh-actions{gap:8px}.pn-carousel-controls{display:none}.pn-continue-card{flex-basis:min(82vw,310px)}.pn-continue-rail{margin-right:-18px;padding-right:18px}.ph-discovery-section .ph-discovery-rib{margin-right:-18px;padding-right:18px}}' +
    '@media(prefers-reduced-motion:reduce){.pn-continue-card,.pn-continue-art>img,.pn-continue-play{transition:none!important}}';
  var style = document.createElement('style');
  style.id = 'pnPolishCss';
  style.textContent = css;
  document.head.appendChild(style);

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function url(u) { return esc(String(u).replace(/'/g, '%27')); }

  /* ---------- data helpers ---------- */
  var PLACEHOLDER = /can be updated from the admin portal/i;
  function syn(a) { var d = String(a.description || '').trim(); return !d || PLACEHOLDER.test(d) ? '' : d; }
  function good(a) { return !!(a.posterUrl || a.bannerUrl || a.n > 0); }
  function epNum(e) { return Number(e.episodeNumber != null ? e.episodeNumber : e.episode_number); }
  function episodes() {
    var out = [], idx = 0;
    A.forEach(function (a) {
      (a.episodes || []).forEach(function (e) {
        var n = epNum(e);
        idx++;
        if (!(n > 0) || (!e.video_url && !e.thumbnail_url)) return;
        out.push({ a: a, e: e, n: n, i: idx, t: Date.parse(e.created_at || e.createdAt || '') || 0, id: Number(e.id) || 0 });
      });
    });
    out.sort(function (x, y) { return (y.t - x.t) || (y.id - x.id) || (y.i - x.i); });
    var seenAnime = Object.create(null);
    return out.filter(function (x) { var k = String(x.a.i); if (seenAnime[k]) return false; seenAnime[k] = true; return true; });
  }
  function epCard(x) {
    var a = x.a, e = x.e, img = e.thumbnail_url || a.bannerUrl || a.posterUrl || '';
    var season = Number(e.seasonNumber != null ? e.seasonNumber : e.season_number) || 1;
    return '<a class="cd pn-ep" href="#/watch/' + a.i + '/' + x.n + '/' + season + '"><div class="po wd" ' + st(a) + '>' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0" onerror="this.remove()">' : '') +
      '<i>EP ' + x.n + '</i></div><p>' + esc(a.t) + '</p><small>' + esc(e.title || ('Episode ' + x.n)) + '</small></a>';
  }
  function ratingOf(a) { var r = parseFloat(a.r); return isNaN(r) ? -1 : r; }
  function lists(g) {
    return {
      trending: { t: 'Trending now', l: g },
      popular: { t: 'Popular this week', l: g.slice().sort(function (x, y) { return ratingOf(y) - ratingOf(x); }) },
      airing: { t: 'Top airing', l: g.filter(function (a) { return a.s === 'Airing'; }) },
      recent: { t: 'Recently added', l: g.slice().reverse() },
      episodes: { t: 'Latest episodes', eps: true }
    };
  }
  function key(l) { return l.slice(0, 14).map(function (a) { return a.i; }).sort().join(','); }

  function readWatchHistory() {
    try {
      var rows = JSON.parse(localStorage.getItem('primeHindiWatchHistory') || '[]');
      return Array.isArray(rows) ? rows : [];
    } catch (e) { return []; }
  }
  function continueHtml() {
    var rows = readWatchHistory().slice().sort(function (a, b) {
      return (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0);
    });
    var cards = [];
    rows.forEach(function (h) {
      var id = String(h.animeId || '');
      var a = A.find(function (item) { return String(item.i) === id || String(item.slug || '') === id; });
      if (!a || !good(a)) return;
      var episode = Math.max(1, Number(h.episode) || 1);
      var season = Math.max(1, Number(h.season) || 1);
      var ep = (a.episodes || []).find(function (item) {
        var n = Number(item.episodeNumber != null ? item.episodeNumber : item.episode_number) || 1;
        var s = Number(item.seasonNumber != null ? item.seasonNumber : item.season_number) || 1;
        return n === episode && s === season;
      });
      var position = Number(h.positionSeconds), duration = Number(h.durationSeconds);
      var hasProgress = h.positionSeconds != null && h.durationSeconds != null && isFinite(position) && isFinite(duration) && duration > 0;
      var percent = hasProgress ? Math.max(0, Math.min(100, position / duration * 100)) : 0;
      if (hasProgress && percent >= 95) return;
      var image = ep && (ep.thumbnail_url || ep.thumbnailUrl) || a.bannerUrl || a.posterUrl || '';
      var episodeTitle = ep && ep.title ? ep.title : 'Episode ' + episode;
      var meta = 'Season ' + season + ' · Episode ' + episode + ' · ' + episodeTitle;
      cards.push(
        '<a class="pn-continue-card" href="#/watch/' + encodeURIComponent(a.i) + '/' + episode + '/' + season + '">' +
          '<div class="pn-continue-art">' +
            (image ? '<img src="' + url(image) + '" alt="" loading="lazy" onerror="this.remove()">' : '<span class="pn-continue-fallback">' + esc((a.t || 'P').slice(0, 1)) + '</span>') +
            '<span class="pn-continue-play" aria-hidden="true">&#9654;</span>' +
            (hasProgress ? '<div class="pn-continue-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(percent) + '"><i style="width:' + percent.toFixed(1) + '%"></i></div>' : '') +
          '</div>' +
          '<div class="pn-continue-copy"><strong>' + esc(a.t) + '</strong><small>' + esc(meta) + '</small>' +
            '<span>' + (hasProgress ? Math.round(percent) + '% watched' : 'Ready to resume') + '<b>Resume &#8594;</b></span></div>' +
        '</a>'
      );
      if (cards.length >= 10) return;
    });
    return cards.length ? '<div class="pn-continue-rail">' + cards.join('') + '</div>' : '';
  }
  function bindProgressTracking() {
    document.querySelectorAll('[data-custom-player] video').forEach(function (video) {
      if (video.dataset.pnProgressBound) return;
      video.dataset.pnProgressBound = '1';
      var lastSaved = -5;
      function saveProgress(ended) {
        var match = location.hash.match(/^#\/watch\/([^/]+)\/(\d+)(?:\/(\d+))?/);
        if (!match || !isFinite(video.duration) || video.duration <= 0 || !isFinite(video.currentTime)) return;
        var animeId;
        try { animeId = decodeURIComponent(match[1]); } catch (e) { animeId = match[1]; }
        var episode = Number(match[2]) || 1, season = Number(match[3]) || 1;
        var rows = readWatchHistory();
        var index = rows.findIndex(function (row) {
          return String(row.animeId) === String(animeId);
        });
        var row = index >= 0 ? rows.splice(index, 1)[0] : {};
        var position = ended ? video.duration : video.currentTime;
        Object.assign(row, {
          animeId: animeId,
          episode: episode,
          season: season,
          positionSeconds: Math.floor(position),
          durationSeconds: Math.floor(video.duration),
          progress: Math.max(0, Math.min(100, Math.round(position / video.duration * 100))),
          updatedAt: new Date().toISOString()
        });
        rows.unshift(row);
        try { localStorage.setItem('primeHindiWatchHistory', JSON.stringify(rows.slice(0, 50))); } catch (e) {}
      }
      video.addEventListener('timeupdate', function () {
        if (video.currentTime - lastSaved < 5 && video.currentTime < video.duration - 2) return;
        lastSaved = video.currentTime;
        saveProgress(false);
      });
      video.addEventListener('pause', function () { saveProgress(false); });
      video.addEventListener('ended', function () { saveProgress(true); });
    });
  }

  /* ---------- hero ---------- */
  function slideHtml(a, k) {
    var bg = a.bannerUrl || a.posterUrl, poster = a.posterUrl || a.bannerUrl;
    var type = String(a.type || '').toLowerCase() === 'movie' ? 'MOVIE' : 'SERIES';
    var badges = ['<span class="c">' + type + '</span>'];
    if (a.s) badges.push('<span class="d">' + esc(a.s) + '</span>');
    if (a.hindiDub) badges.push('<span class="a">HINDI DUB</span>');
    else if (a.subtitles) badges.push('<span class="b">SUBTITLES</span>');
    var meta = [];
    if (Number(a.r) > 0) meta.push('<span>★ ' + esc(a.r) + '</span>');
    if (a.y) meta.push('<span>' + esc(a.y) + '</span>');
    if (Number(a.n) > 0) meta.push('<span>' + esc(a.n) + (type === 'MOVIE' ? ' episodes' : ' episodes') + '</span>');
    return '<article class="hs-sl' + (k === 0 ? ' on' : '') + '" data-anime-id="' + esc(a.i) + '" tabindex="0" role="button" aria-label="View details for ' + esc(a.t) + '" aria-haspopup="dialog" aria-hidden="' + (k === 0 ? 'false' : 'true') + '">' +
      '<div class="hs-bg" style="background-image:url(&quot;' + url(bg) + '&quot;)"></div><div class="hs-sh"></div>' +
      '<div class="hs-in"><div class="hs-l">' +
      '<div class="hs-c">' + badges.join('') + '</div>' +
      '<h1 class="hs-t">' + esc(a.t) + '</h1>' +
      '<div class="hs-m">' + meta.join('') + (a.hindiDub ? '<span>Hindi</span>' : (a.subtitles ? '<span>Subtitles</span>' : '')) + '</div>' +
      '<div class="hs-g">' + (a.genres || [a.g]).filter(Boolean).slice(0, 3).map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('') + '</div>' +
      '<p class="hs-d">' + esc(syn(a) || 'Discover this title on PrimeHindi.') + '</p>' +
      '<div class="hs-b"><a class="p" data-hero-watch href="#/watch/' + encodeURIComponent(a.i) + '/1">&#9654; Watch Now</a>' +
      '<a class="s" href="#/anime/' + encodeURIComponent(a.i) + '">More Info</a>' +
      '<button type="button" data-wl data-anime-id="' + esc(a.i) + '">＋ Add to watchlist</button></div>' +
      '</div>' + (poster ? '<div class="hs-p" style="background-image:url(&quot;' + url(poster) + '&quot;)"></div>' : '') + '</div></article>';
  }
  function heroHtml(g) {
    var L = g.filter(function (a) { return a.bannerUrl || a.posterUrl; }).slice(0, 6), n = L.length;
    if (!n) return '';
    var many = n > 1;
    return '<div class="hs" role="region" aria-roledescription="carousel" aria-label="Featured anime">' +
      L.map(slideHtml).join('') +
      (many ? '<button class="hs-ar l" type="button" aria-label="Previous slide">&#8249;</button><button class="hs-ar r" type="button" aria-label="Next slide">&#8250;</button>' +
        '<div class="hs-dots">' + L.map(function (_, i) { return '<button type="button" aria-label="Slide ' + (i + 1) + '"' + (i === 0 ? ' class="on"' : '') + '></button>'; }).join('') + '</div>' +
        '<div class="hs-n"><b>1</b> / ' + n + '</div><div class="hs-pr"><i></i></div>' : '') +
      '</div>';
  }
  function initHero(root) {
    if (root.dataset.on) return;
    root.dataset.on = '1';
    var sl = [].slice.call(root.querySelectorAll('.hs-sl')), n = sl.length;
    if (n < 2) return;
    var dots = [].slice.call(root.querySelectorAll('.hs-dots button')), bar = root.querySelector('.hs-pr i'), cnt = root.querySelector('.hs-n b'), cur = 0;
    function restart() { if (!bar) return; bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    function show(i) {
      cur = (i + n) % n;
      sl.forEach(function (s, k) { s.classList.toggle('on', k === cur); s.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); });
      if (cnt) cnt.textContent = cur + 1;
      restart();
    }
    bar.addEventListener('animationend', function (e) { if (e.animationName === 'hsPr') show(cur + 1); });
    root.querySelector('.hs-ar.l').onclick = function () { show(cur - 1); };
    root.querySelector('.hs-ar.r').onclick = function () { show(cur + 1); };
    dots.forEach(function (d, k) { d.onclick = function () { show(k); }; });
    var pause = function (on) { root.classList.toggle('is-paused', on); };
    if (window.matchMedia && matchMedia('(hover:hover)').matches) {
      root.addEventListener('mouseenter', function () { pause(true); });
      root.addEventListener('mouseleave', function () { pause(false); });
    }
    root.addEventListener('focusin', function () { pause(true); });
    root.addEventListener('focusout', function () { pause(false); });
    var x0 = null, y0 = 0;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; pause(true); }, { passive: true });
    root.addEventListener('touchend', function (e) {
      pause(false);
      if (x0 == null) return;
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    root.addEventListener('touchcancel', function () { x0 = null; pause(false); }, { passive: true });
    var vis = function () {
      if (!document.body.contains(root)) { document.removeEventListener('visibilitychange', vis); return; }
      pause(document.hidden);
    };
    document.addEventListener('visibilitychange', vis);
  }

  /* ---------- home + "View all" ---------- */
  function sec(title, href, inner) {
    var hasRail = /class="(?:pn-g|ph-top10|pn-continue-rail)/.test(inner);
    var controls = hasRail
      ? '<div class="pn-carousel-controls"><button type="button" data-pn-scroll="-1" aria-label="Scroll left">&#8249;</button><button type="button" data-pn-scroll="1" aria-label="Scroll right">&#8250;</button></div>'
      : '';
    return '<section class="pn-sec"><div class="pn-sh"><h2>' + title + '</h2><div class="pn-sh-actions">' + controls + '<a href="' + href + '">View all &rsaquo;</a></div></div>' + inner + '</section>';
  }
  var origHome = V.home;
  V.home = function () {
    var base = '';
    try { base = origHome.apply(this, arguments) || ''; } catch (e) { base = ''; }
    var si = base.indexOf('<section><div class="sh"><h2>Studios</h2>'), studios = '';
    if (si >= 0) { var sj = base.indexOf('</section>', si); if (sj > si) studios = base.slice(si, sj + 10); }
    var g = A.filter(good), L = lists(g), out = heroHtml(g);
    var continueMarkup = continueHtml();
    if (continueMarkup) out += sec('Continue Watching', '#/watchlist', continueMarkup);
    var seen = key(g);
    var studioRows = Array.isArray(window.__primeHindiStudios) ? window.__primeHindiStudios : [];
    var originalStudios = studioRows.filter(function(s){return /chitravaaah|primordial dubbers india/i.test(s.name||'');});
    if (originalStudios.length) out += sec('Only on PrimeHindi · Hindi Dub Originals', '#/studio/'+encodeURIComponent(originalStudios[0].slug), '<div class="ph-original-grid">' + originalStudios.map(function(s){var titles=g.filter(function(a){return String(a.studioName||'').toLowerCase()===String(s.name||'').toLowerCase();});return '<a class="ph-original" href="#/studio/'+encodeURIComponent(s.slug)+'"><div class="ph-original-art">'+(s.logo_url?'<img src="'+url(s.logo_url)+'" alt="'+esc(s.name)+'" loading="lazy">':'<b>'+esc(s.name)+'</b>')+'</div><div><strong>'+esc(s.name)+'</strong><small>'+titles.length+' Hindi dub '+(titles.length===1?'title':'titles')+'</small></div></a>';}).join('')+'</div>');
    var top10 = g.slice(0,10);
    if(top10.length) out += sec('Top 10 on PrimeHindi', '#/list/trending', '<div class="ph-top10">'+top10.map(function(a,i){return '<div class="ph-top10-card"><b>'+(i+1)+'</b>'+catalogCard(a)+'</div>';}).join('')+'</div>');
    var binge = g.filter(function(a){return /completed|complete|finished/i.test(a.s||'') && (Number(a.n)===12 || Number(a.n)===13);});
    if(binge.length) out += sec('Binge-ready', '#/list/recent', '<div class="pn-g">'+binge.slice(0,10).map(cd).join('')+'</div>');
    var genres = []; g.forEach(function(a){(a.genres||[a.g]).forEach(function(v){if(v&&genres.indexOf(v)<0)genres.push(v);});});
    var palette=['#7c3aed','#db2777','#2563eb','#059669','#d97706','#0891b2','#be123c','#4f46e5','#65a30d','#9333ea','#0f766e','#c2410c'];
    if(genres.length) out += sec('Explore by Genre', '#/categories', '<div class="ph-genre-grid">'+genres.slice(0,16).map(function(v,i){return '<a href="#/search" data-ph-genre="'+esc(v)+'" style="--genre:'+palette[i%palette.length]+'">'+esc(v)+'</a>';}).join('')+'</div>');
    var seasonal = window.PH_SEASONAL_BANNER;
    if(seasonal && seasonal.enabled && seasonal.title) out += '<a class="ph-seasonal" style="display:block" href="'+(seasonal.href||'#/browse')+'"><strong>'+esc(seasonal.title)+'</strong><span>'+esc(seasonal.subtitle||'Explore featured anime')+'</span></a>';
    if (g.length) out += sec(L.trending.t, '#/list/trending', '<div class="pn-g">' + g.slice(0, 7).map(catalogCard).join('') + '</div>');
    var ev = episodes().slice(0, 5);
    if (ev.length) out += sec(L.episodes.t, '#/list/episodes', '<div class="pn-g w">' + ev.map(epCard).join('') + '</div>');
    ['popular', 'airing', 'recent'].forEach(function (k) {
      var l = L[k].l;
      if (!l.length || key(l) === seen) return;
      out += sec(L[k].t, '#/list/' + k, '<div class="pn-g">' + l.slice(0, 7).map(catalogCard).join('') + '</div>');
    });
    return out || base;
  };
  function catalogCard(a) {
    var meta = [];
    if (a.g) meta.push(a.g);
    if (a.y) meta.push(String(a.y));
    if (String(a.type || '').toLowerCase() === 'movie') meta.push('Movie');
    else if (Number(a.n) > 0) meta.push(Number(a.n) + ' eps');
    return cd(a).replace(/<small>[\s\S]*?<\/small>/, '<small>' + esc(meta.join(' · ')) + '</small>');
  }
  V.list = function (kind) {
    var all = A.filter(good), d = null;
    if (kind === 'movies') d = { t: 'Anime Movies', l: all.filter(function (a) { return String(a.type || '').toLowerCase() === 'movie'; }) };
    else if (kind === 'top-rated') d = { t: 'Top Rated', l: all.filter(function (a) { return ratingOf(a) >= 0; }).sort(function (a, b) { return ratingOf(b) - ratingOf(a); }) };
    else if (kind === 'recommended') {
      var ids = [];
      try { ids = JSON.parse(localStorage.getItem('primeHindiWatchlist') || '[]').map(function (x) { return String(typeof x === 'object' ? (x.id || x.animeId || x.i || x.slug) : x); }); } catch (e) {}
      var seed = all.find(function (a) { return ids.indexOf(String(a.i)) >= 0 || ids.indexOf(String(a.slug || '')) >= 0; });
      var genres = seed && (seed.genres || []).length ? seed.genres : [];
      d = { t: 'Recommended For You', l: all.filter(function (a) {
        return (!seed || String(a.i) !== String(seed.i)) && (!genres.length || (a.genres || []).some(function (g) { return genres.indexOf(g) >= 0; }));
      }) };
    } else d = lists(all)[kind];
    if (!d) return '<a class="chip" href="#/">&#8592; Home</a><h1 class="ph">Not found</h1>';
    var items = d.eps ? episodes().map(epCard) : d.l.map(catalogCard);
    return '<a class="chip" href="#/">&#8592; Home</a><h1 class="ph">' + d.t + '</h1>' +
      (items.length ? '<div class="pn-all' + (d.eps ? ' w' : '') + '">' + items.join('') + '</div>' : '<p class="mu">Nothing here yet.</p>');
  };
  /* old slider re-rendered the whole hero every 5.5s; make it a no-op */
  window.startHeroSlider = function () { try { if (typeof heroTimer !== 'undefined' && heroTimer) clearInterval(heroTimer); } catch (e) {} };

  /* ---------- header: search, avatar, notifications ---------- */
  function addSearch() {
    var h = document.querySelector('header'), acc = document.getElementById('accountBtn');
    if (!h || !acc || h.querySelector('.pn-hs')) return;
    var f = document.createElement('form');
    f.className = 'pn-hs';
    f.setAttribute('role', 'search');
    f.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Search anime, studios, voices" aria-label="Search anime" autocomplete="off">';
    f.onsubmit = function (e) {
      e.preventDefault();
      var q = f.querySelector('input').value.trim();
      if (location.hash.indexOf('#/search') !== 0) location.hash = '#/search';
      setTimeout(function () { var i = document.getElementById('q'); if (i) { i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); } }, 80);
    };
    h.insertBefore(f, acc);
  }
  function decorateAccount() {
    var b = document.getElementById('accountBtn');
    if (!b || !b.classList.contains('account-signed-in')) return;
    var name = 'My Profile', avatar = '';
    try {
      var u = JSON.parse(localStorage.getItem('pdi_stream_user') || '{}');
      name = u.display_name || u.displayName || u.username || name;
      avatar = u.avatarUrl || u.avatar_url || u.profile_photo_url || u.pendingAvatar || u.photoURL || u.picture || '';
    } catch (e) {}
    var initial = esc(String(name).trim().charAt(0).toUpperCase() || 'P');
    if (avatar) {
      b.innerHTML = '<img class="header-account-avatar" src="' + esc(avatar) + '" alt="" referrerpolicy="no-referrer" data-initial="' + initial + '" onerror="this.outerHTML=\'<span class=&quot;header-account-initial&quot;>\'+this.dataset.initial+\'</span>\'">';
    } else {
      b.innerHTML = '<span class="header-account-initial">' + initial + '</span>';
    }
    b.title = name;
    b.setAttribute('aria-label', 'Your profile');
  }
  if (typeof window.syncAccountButton === 'function') {
    var oSync = window.syncAccountButton;
    window.syncAccountButton = function () { var r = oSync.apply(this, arguments); decorateAccount(); return r; };
  }
  function dockNotif() {
    var box = document.getElementById('pdiNotificationWidget');
    var h = document.querySelector('header');
    var acc = document.getElementById('accountBtn');
    var bell = document.getElementById('headerNotifications');
    if (!box || !h || !acc) return;
    if (box.parentNode !== h) h.insertBefore(box, acc);
    var legacyToggle = box.querySelector('#pdiNotifToggle');
    if (legacyToggle) {
      // Keep the notification panel, but let the one static header bell open it.
      legacyToggle.style.setProperty('display', 'none', 'important');
      legacyToggle.setAttribute('aria-hidden', 'true');
      legacyToggle.tabIndex = -1;
      if (bell && !bell.dataset.pnNotifBound) {
        bell.dataset.pnNotifBound = '1';
        bell.addEventListener('click', function () {
          // mountNotifications rebuilds its internal button on route changes; resolve it at click time.
          var currentToggle = document.getElementById('pdiNotifToggle');
          if (currentToggle) currentToggle.click();
        });
      }
    }
  }

  function ensureHeroDialog() {
    var dialog = document.getElementById('phHeroInfoDialog');
    if (dialog) return dialog;
    dialog = document.createElement('div');
    dialog.id = 'phHeroInfoDialog';
    dialog.className = 'ph-hero-dialog';
    dialog.hidden = true;
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', 'Anime information');
    dialog.innerHTML = '<div class="ph-hero-dialog__panel"><button type="button" class="ph-hero-dialog__close" aria-label="Close anime information">&#215;</button><div class="ph-hero-dialog__content"></div></div>';
    document.body.appendChild(dialog);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || (e.target.closest && e.target.closest('.ph-hero-dialog__close'))) closeHeroDialog();
    });
    dialog.querySelector('.ph-hero-dialog__panel').addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a[href^="#/watch/"]')) closeHeroDialog();
    });
    return dialog;
  }
  function closeHeroDialog() {
    var dialog = document.getElementById('phHeroInfoDialog');
    if (!dialog) return;
    dialog.hidden = true;
    document.body.style.overflow = '';
  }
  function openHeroDialog(id) {
    var a = A.find(function (item) { return String(item.i) === String(id); });
    if (!a || !V || typeof V.anime !== 'function') return;
    var dialog = ensureHeroDialog(), content = dialog.querySelector('.ph-hero-dialog__content');
    content.innerHTML = '';
    try {
      content.innerHTML = V.anime(a.i);
      dialog.hidden = false;
      document.body.style.overflow = 'hidden';
      if (typeof wire === 'function') wire();
      if (typeof wireComments === 'function') wireComments();
      var close = dialog.querySelector('.ph-hero-dialog__close');
      if (close) close.focus({ preventScroll: true });
    } catch (e) {
      console.warn('Could not open anime information panel', e);
      content.innerHTML = '<p class="mu" style="padding:24px">Anime details could not be loaded. Please try again.</p>';
      dialog.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  }
  document.addEventListener('click', function (e) {
    var root = e.target.closest && e.target.closest('.hs');
    if (!root) return;
    var control = e.target.closest('a,button,input,select,textarea,.hs-ar,.hs-dots');
    if (control) {
      if (control.matches('[data-wl]')) e.stopPropagation();
      return;
    }
    var slide = e.target.closest('.hs-sl[data-anime-id]');
    if (slide) openHeroDialog(slide.dataset.animeId);
  });
  document.addEventListener('keydown', function (e) {
    var slide = e.target.closest && e.target.closest('.hs-sl[data-anime-id]');
    if (slide && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('a,button')) {
      e.preventDefault();
      openHeroDialog(slide.dataset.animeId);
    }
    if (e.key === 'Escape') closeHeroDialog();
  });

  document.addEventListener('click', function (e) {
    var button = e.target.closest && e.target.closest('[data-pn-scroll]');
    if (!button) return;
    var section = button.closest('.pn-sec,.ph-discovery-section');
    var rail = section && section.querySelector('.pn-g,.ph-top10,.pn-continue-rail,.ph-discovery-rib');
    if (!rail) return;
    rail.scrollBy({ left: Number(button.dataset.pnScroll || 1) * Math.max(240, rail.clientWidth * 0.78), behavior: 'smooth' });
  });
  function scan() {
    var r = document.querySelector('.hs');
    if (r) initHero(r);
    bindProgressTracking();
    dockNotif();
  }
  var app = document.getElementById('app');
  if (app) new MutationObserver(scan).observe(app, { childList: true });
  new MutationObserver(dockNotif).observe(document.body, { childList: true });
  addSearch();
  decorateAccount();
  scan();
})();
