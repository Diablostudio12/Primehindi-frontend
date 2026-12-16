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
    '@media(max-width:600px){.hs{height:min(490px,82vh);min-height:380px}.hs-in{padding:0 16px 42px}.hs-bg{background-position:center center;background-size:cover}.hs-t{font-size:clamp(22px,5.8vw,32px);line-height:1.12;margin-bottom:8px;-webkit-line-clamp:2}.hs-d{font-size:13px;line-height:1.45;margin-bottom:10px;-webkit-line-clamp:3}.hs-c{margin-bottom:8px;gap:6px}.hs-b{gap:8px}.hs-b a{padding:9px 18px;font-size:13px}}',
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
  css += [
    '.ph-carousel-wrap{position:relative;min-width:0}',
    '.ph-carousel-wrap:before,.ph-carousel-wrap:after{content:"";position:absolute;top:0;bottom:8px;width:22px;z-index:2;pointer-events:none}',
    '.ph-carousel-wrap:before{display:none}.ph-carousel-wrap:after{right:0;background:linear-gradient(270deg,var(--bg),transparent)}.ph-carousel-wrap .pn-g,.ph-top10{scroll-padding-inline:18px!important}',
    '.ph-carousel-wrap .pn-g,.ph-top10{display:flex!important;flex-wrap:nowrap!important;gap:14px!important;overflow-x:auto!important;overflow-y:hidden!important;scroll-snap-type:x mandatory!important;scroll-behavior:smooth;-webkit-overflow-scrolling:touch!important;scrollbar-width:none!important;-ms-overflow-style:none!important;margin:0 -18px!important;padding:5px 18px 14px!important;overscroll-behavior-x:contain}',
    '.ph-carousel-wrap .pn-g::-webkit-scrollbar,.ph-top10::-webkit-scrollbar{display:none!important}',
    '.ph-carousel-wrap .pn-g .cd{flex:0 0 150px!important;width:150px!important;min-width:150px!important;max-width:150px!important;scroll-snap-align:start!important;overflow:hidden!important}',
    '.ph-carousel-wrap .pn-g.w .cd{flex-basis:240px!important;width:240px!important;min-width:240px!important;max-width:240px!important}',
    '.ph-carousel-wrap .pn-g .cd>.po{width:100%!important;height:auto!important;aspect-ratio:2/3!important;position:relative!important;overflow:hidden!important}',
    '.ph-carousel-wrap .pn-g.w .cd>.po{aspect-ratio:16/9!important}',
    '.ph-carousel-wrap .pn-g .cd>.po>img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important}',
    '.ph-carousel-wrap .pn-g .cd>p,.ph-carousel-wrap .pn-g .cd>small{display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '.ph-carousel-wrap .pn-g .cd .ph-badge:not(:first-of-type){display:none!important}',
    '.ph-carousel-wrap .pn-g .cd,.ph-top10-card .cd{transition:transform .2s ease,box-shadow .2s ease!important}',
    '.ph-carousel-wrap .pn-g .cd:active,.ph-top10-card .cd:active{transform:scale(.985)}',
    '.pn-ep>.po>i{top:9px!important;left:9px!important;right:auto!important;bottom:auto!important;padding:5px 8px!important;border-radius:8px!important;background:rgba(7,10,18,.82)!important;color:#fff!important;font-size:11px!important;font-style:normal!important}',
    '.pn-ep-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.85);width:42px;height:42px;border-radius:50%;display:grid;place-items:center;padding-left:3px;background:rgba(124,92,255,.92);color:#fff;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none}',
    '.ph-top10{gap:8px!important;padding-left:22px!important;padding-right:22px!important}',
    '.ph-top10-card{position:relative;display:block!important;flex:0 0 190px!important;width:190px!important;min-width:190px!important;max-width:190px!important;scroll-snap-align:start!important;padding:0!important;overflow:visible!important}',
    '.ph-top10-card>b{position:absolute!important;left:0!important;top:17px!important;z-index:0!important;width:62px!important;font:900 88px/.9 Sora,Inter,sans-serif!important;color:transparent!important;-webkit-text-stroke:2px #dce4f5!important;letter-spacing:-.08em!important;pointer-events:none!important;white-space:nowrap!important}',
    '.ph-top10-card>.cd{position:relative!important;z-index:1!important;display:block!important;flex:0 0 150px!important;width:150px!important;min-width:150px!important;max-width:150px!important;margin-left:40px!important;overflow:visible!important}',
    '.ph-top10-card>.cd>.po{width:150px!important;aspect-ratio:2/3!important;overflow:hidden!important;border-radius:14px!important}',
    '.ph-top10-card>.cd>p,.ph-top10-card>.cd>small{display:block!important;max-width:150px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '.ph-top10-card .ph-badge:nth-of-type(n+2){display:none!important}',
    '.ph-scroll{display:none;position:absolute;top:42%;z-index:4;width:38px;height:38px;border:1px solid #ffffff30;border-radius:50%;background:#101522e8;color:#fff;font-size:25px;line-height:1;place-items:center;cursor:pointer;box-shadow:0 5px 20px #0007}',
    '.ph-scroll-left{left:2px}.ph-scroll-right{right:2px}',
    'footer{position:relative!important;overflow:hidden!important}',
    'footer .fnp{position:relative!important;display:block!important;float:right!important;right:auto!important;bottom:auto!important;width:clamp(110px,24vw,190px)!important;max-width:40vw!important;height:auto!important;max-height:170px!important;object-fit:contain!important;object-position:right bottom!important;margin:0 0 10px 14px!important;z-index:0!important}',
    'footer .fi{clear:both!important;position:relative!important;z-index:2!important;padding-right:0!important;min-height:0!important}',
    'footer .fi>div{max-width:100%!important}',
    'footer>p{clear:both!important;position:relative!important;z-index:2!important;max-width:100%!important;margin-top:18px!important}',
    '@media(min-width:800px){.ph-carousel-wrap .pn-g .cd{flex-basis:190px!important;width:190px!important;min-width:190px!important;max-width:190px!important}.ph-carousel-wrap .pn-g.w .cd{flex-basis:300px!important;width:300px!important;min-width:300px!important;max-width:300px!important}.ph-top10-card{flex-basis:230px!important;width:230px!important;min-width:230px!important;max-width:230px!important}.ph-top10-card>.cd,.ph-top10-card>.cd>.po{width:190px!important;min-width:190px!important;max-width:190px!important}.ph-top10-card>.cd{flex-basis:190px!important}.ph-top10-card>.cd>p,.ph-top10-card>.cd>small{max-width:190px!important}.ph-scroll{display:grid}.ph-carousel-wrap .pn-g{margin:0!important;padding-left:28px!important;padding-right:28px!important}.ph-top10{margin:0!important;padding-left:28px!important;padding-right:28px!important}}',
    '@media(hover:hover){.ph-carousel-wrap .pn-g .cd:hover,.ph-top10-card>.cd:hover{transform:translateY(-4px);box-shadow:0 10px 26px #0006}.ph-carousel-wrap .pn-ep:hover .pn-ep-play{opacity:1;transform:translate(-50%,-50%) scale(1)}}',
    '@media(hover:none){.ph-carousel-wrap .pn-ep:active .pn-ep-play{opacity:1;transform:translate(-50%,-50%) scale(1)}}',
    '@media(max-width:600px){.ph-carousel-wrap .pn-g .cd .ph-badge:nth-of-type(n+2){display:none!important}.ph-scroll{display:none!important}footer .fnp{width:clamp(100px,34vw,145px)!important;max-height:135px!important;margin-bottom:8px!important}}',
    '@media(prefers-reduced-motion:reduce){.ph-carousel-wrap .pn-g,.ph-top10{scroll-behavior:auto!important}.ph-carousel-wrap .pn-g .cd,.ph-top10-card>.cd,.pn-ep-play{transition:none!important}.ph-carousel-wrap .pn-g .cd:hover,.ph-top10-card>.cd:hover{transform:none!important}}',
    '.ph-trend-wheel{margin:28px 0 8px;position:relative;isolation:isolate}',
    '.ph-trend-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}.ph-trend-head h2{font:800 clamp(20px,5vw,28px) Sora,Inter,sans-serif;margin:0}.ph-trend-head a{color:var(--mu);font-size:13px}',
    '.ph-trend-sub{color:var(--mu);font-size:14px;line-height:1.55;margin:0 0 10px}',
    '.ph-tw-count{font:600 13px Sora;color:var(--mu);margin:12px 0 0;text-align:center}.ph-tw-count b{color:var(--tx)}',
    '.ph-tw-stage{height:clamp(340px,105vw,430px);position:relative;perspective:1100px;overflow:hidden;touch-action:pan-y;isolation:isolate}',
    '.ph-tw-card{position:absolute;top:12px;left:50%;width:clamp(220px,68vw,290px);height:calc(100% - 26px);margin-left:clamp(-145px,-34vw,-110px);border:2px solid rgba(255,255,255,.72);border-radius:27px;overflow:hidden;background:#111722;box-shadow:0 20px 55px #0009;transition:transform .55s cubic-bezier(.2,.75,.2,1),opacity .45s,filter .45s;backface-visibility:hidden;will-change:transform}',
    '.ph-tw-card img{width:100%;height:100%;object-fit:cover;display:block}.ph-tw-card:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(4,7,14,.82),transparent 38%,rgba(4,7,14,.15));pointer-events:none}',
    '.ph-tw-card .ph-tw-poster-title{position:absolute;left:12px;right:12px;bottom:18px;z-index:2;color:#fff;font:800 clamp(18px,5vw,28px) Sora,Inter,sans-serif;text-align:center;text-shadow:0 3px 12px #000;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ph-tw-badge{position:absolute;top:12px;left:12px;z-index:3;border-radius:10px;background:#2563eb;color:#fff;padding:7px 11px;font:800 12px Inter,sans-serif;letter-spacing:.05em}.ph-tw-featured{position:absolute;top:12px;right:10px;z-index:3;border-radius:999px;background:#080b12d9;color:#ffc044;padding:7px 10px;font:800 11px Inter,sans-serif}',
    '.ph-tw-info{position:relative;z-index:5;margin:-1px 0 0;padding:22px 20px 20px;border:1px solid var(--ln);border-radius:25px;background:linear-gradient(145deg,#10131bfa,#0c0e14fa);box-shadow:0 20px 50px #0005}',
    '.ph-tw-tags{display:flex;align-items:center;gap:8px;color:#ffc044;font:800 13px Inter,sans-serif}.ph-tw-tags span{background:#14254a;color:#67c7ff;border-radius:7px;padding:5px 10px;font-size:11px;letter-spacing:.06em}',
    '.ph-tw-info h3{font:800 27px Sora,Inter,sans-serif;letter-spacing:-.04em;margin:12px 0}.ph-tw-info p{color:var(--mu);font-size:14px;line-height:1.65;margin:0 0 18px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.ph-tw-actions{display:flex;align-items:center;gap:10px}.ph-tw-watch{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:0 25px;border-radius:17px;background:#e92332;color:#fff;font:800 17px Inter,sans-serif;box-shadow:0 12px 30px #e9233233}.ph-tw-arrows{display:flex;justify-content:center;gap:12px;margin-top:12px}.ph-tw-arrows button{width:44px;height:44px;border:1px solid var(--ln);border-radius:50%;background:#080b12e8;color:#fff;font-size:25px;display:grid;place-items:center;cursor:pointer}',
    '@media(min-width:700px){.ph-tw-stage{height:440px}.ph-tw-card{width:290px;margin-left:-145px}.ph-tw-info{max-width:700px;margin:0 auto;padding:24px 30px}.ph-tw-info h3{font-size:30px}}',
    '@media(prefers-reduced-motion:reduce){.ph-tw-card{transition:none!important}}'
  ].join('');
  var style = document.createElement('style');
  style.id = 'pnPolishCss';
  style.textContent = css;
  document.head.appendChild(style);

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function url(u) { return esc(String(u).replace(/'/g, '%27')); }

  /* ---------- data helpers ---------- */
  var PLACEHOLDER=/can be updated from the admin portal/i;
  function syn(a){var d=String(a.description||'').trim();return !d||PLACEHOLDER.test(d)?'':d}
  function good(a){return !!(a.posterUrl||a.bannerUrl||a.n>0)}
  function epNum(e){return Number(e.episodeNumber!=null?e.episodeNumber:e.episode_number)}
  function seasonNum(e){var n=Number(e.seasonNumber!=null?e.seasonNumber:e.season_number);return n>0?n:1}
  function seasonCount(a){var s={};(a.episodes||[]).forEach(function(e){s[seasonNum(e)]=1});return Object.keys(s).length}
  function episodeCount(a){return Number(a.n)||(a.episodes||[]).length}
  function validRating(a){return a.r!=null&&String(a.r).trim()!==''&&String(a.r)!=='—'&&isFinite(parseFloat(a.r))}
  function ratingOf(a){return validRating(a)?parseFloat(a.r):-1}
  function dateOf(v){var n=Date.parse(v||'');return isFinite(n)?n:0}
  function latestEpisode(a){var l=(a.episodes||[]).slice();l.sort(function(x,y){return(dateOf(y.created_at||y.createdAt)-dateOf(x.created_at||x.createdAt))||((Number(y.id)||0)-(Number(x.id)||0))});return l[0]||null}
  function activityTime(a){var e=latestEpisode(a);return(e&&dateOf(e.created_at||e.createdAt))||dateOf(a.createdAt)}
  function byRecentActivity(a,b){return(activityTime(b)-activityTime(a))||(Number(b.i)-Number(a.i))}
  function top10Titles(l){return l.filter(validRating).slice().sort(function(a,b){return(ratingOf(b)-ratingOf(a))||(episodeCount(b)-episodeCount(a))||(Number(a.i)-Number(b.i))}).slice(0,10)}
  function trendingTitles(l){return l.slice().sort(byRecentActivity)}
  function latestEpisodes(l){var out=[];l.forEach(function(a){var e=latestEpisode(a),n=e?epNum(e):0;if(!(n>0))return;var t=dateOf(e.created_at||e.createdAt);out.push({a:a,e:e,n:n,s:seasonNum(e),t:t,id:Number(e.id)||0,sort:t||(Number(e.id)||0)})});out.sort(function(a,b){return(b.sort-a.sort)||(b.id-a.id)});return out}
  function canAddToSection(a,u){return(u[String(a.i)]||0)<2}
  function markSection(l,u){l.forEach(function(a){var k=String(a.i);u[k]=(u[k]||0)+1})}
  function pickUnderCap(l,u,n){return l.filter(function(a){return canAddToSection(a,u)}).slice(0,n)}
  function diverseRecommendations(l,topIds,u,n){var p=l.filter(function(a){return!topIds[String(a.i)]&&canAddToSection(a,u)}).slice().sort(function(a,b){return(ratingOf(b)-ratingOf(a))||(episodeCount(b)-episodeCount(a))}),out=[],ids={},gs=[];p.forEach(function(a){(a.genres&&a.genres.length?a.genres:[a.g||'Anime']).forEach(function(g){if(g&&gs.indexOf(g)<0)gs.push(g)})});gs.forEach(function(g){if(out.length>=n)return;var a=p.find(function(x){return!ids[String(x.i)]&&(x.genres&&x.genres.length?x.genres:[x.g||'Anime']).indexOf(g)>=0});if(a){out.push(a);ids[String(a.i)]=1}});p.forEach(function(a){if(out.length<n&&!ids[String(a.i)]){out.push(a);ids[String(a.i)]=1}});return out}
  function episodes(){return latestEpisodes(A)}
  function epCard(x){var a=x.a,e=x.e,img=e.thumbnail_url||a.bannerUrl||a.posterUrl||'',label=seasonCount(a)>1?'S'+x.s+' &#8226; E'+x.n:'EP '+x.n;return'<a class="cd pn-ep" href="#/watch/'+encodeURIComponent(a.i)+'/'+x.n+'/'+x.s+'"><div class="po wd" '+st(a)+'>'+(img?'<img src="'+esc(img)+'" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0" onerror="this.remove()">':'')+'<i>'+label+'</i><span class="pn-ep-play" aria-hidden="true">&#9654;</span></div><p>'+esc(a.t)+'</p><small>'+esc(e.title||('Episode '+x.n))+'</small></a>'}
  function lists(g){var binge=g.filter(function(a){var n=episodeCount(a);return n>0&&(String(a.s||'').toLowerCase()==='completed'||n<=26)}),top=top10Titles(g),ids={};top.forEach(function(a){ids[String(a.i)]=1});return{top10:{t:'Top 10 on PrimeHindi',l:top},trending:{t:'Trending now',l:trendingTitles(g)},popular:{t:'Popular this week',l:g.slice().sort(function(a,b){return(episodeCount(b)-episodeCount(a))||(ratingOf(b)-ratingOf(a))})},airing:{t:'Top airing',l:g.filter(function(a){return a.s==='Airing'})},recent:{t:'Recently added',l:g.slice().sort(function(a,b){return dateOf(b.createdAt)-dateOf(a.createdAt)})},movies:{t:'Anime Movies',l:g.filter(function(a){return String(a.type||'').toLowerCase()==='movie'})},binge:{t:'Binge-ready',l:binge},recommended:{t:'Recommended For You',l:g.filter(function(a){return!ids[String(a.i)]})},episodes:{t:'Latest episodes',eps:true}}}
  function carousel(l,wide,render){if(!l.length)return'';return'<div class="ph-carousel-wrap"><button class="ph-scroll ph-scroll-left" type="button" data-ph-scroll="-1" aria-label="Scroll left">&#8249;</button><div class="pn-g'+(wide?' w':'')+'" tabindex="0">'+l.map(render||cd).join('')+'</div><button class="ph-scroll ph-scroll-right" type="button" data-ph-scroll="1" aria-label="Scroll right">&#8250;</button></div>'}
  function top10Carousel(l){if(!l.length)return'';return'<div class="ph-carousel-wrap ph-top10-wrap"><button class="ph-scroll ph-scroll-left" type="button" data-ph-scroll="-1" aria-label="Scroll left">&#8249;</button><div class="ph-top10" tabindex="0">'+l.map(function(a,i){return'<div class="ph-top10-card"><b aria-hidden="true">'+(i+1)+'</b>'+cd(a)+'</div>'}).join('')+'</div><button class="ph-scroll ph-scroll-right" type="button" data-ph-scroll="1" aria-label="Scroll right">&#8250;</button></div>'}
  function sec(t,h,x){return'<section class="pn-sec"><div class="pn-sh"><h2>'+t+'</h2><a href="'+h+'">View all &rsaquo;</a></div>'+x+'</section>'}
  function sectionCards(t,h,l,w,r){return l.length?sec(t,h,carousel(l,w,r)):''}
  function trendWheelCards(list,index){var n=list.length;if(!n)return'';var active=list[index],cards='';for(var k=0;k<n;k++){var p=k-index;if(p>n/2)p-=n;if(p< -n/2)p+=n;if(Math.abs(p)>2)continue;var a=list[k],img=a.posterUrl||a.bannerUrl||'',scale=p===0?1:(Math.abs(p)===1?.78:.58),z=p===0?90:(Math.abs(p)===1?0:-90),rot=p*24,opacity=Math.abs(p)>1?.48:.9;cards+='<a class="ph-tw-card" data-trend-wheel-card href="#/anime/'+encodeURIComponent(a.i)+'" aria-label="View '+esc(a.t)+'" style="z-index:'+(10-Math.abs(p))+';opacity:'+opacity+';filter:brightness('+(p===0?1:.62)+');transform:translateX('+(p*clampTrendOffset())+'px) translateZ('+z+'px) rotateY('+rot+'deg) scale('+scale+')">'+(img?'<img src="'+url(img)+'" alt="'+esc(a.t)+'" loading="lazy" onerror="this.remove()">':'')+'<span class="ph-tw-badge">HD</span><span class="ph-tw-featured">★ FEATURED</span><span class="ph-tw-poster-title">'+esc(a.t)+'</span></a>'}
    return '<div class="ph-tw-stage" data-trend-wheel-stage>'+cards+'</div><div class="ph-tw-count"><b>'+String(index+1).padStart(2,'0')+'</b> / '+String(n).padStart(2,'0')+'</div><div class="ph-tw-info"><div class="ph-tw-tags">★ FEATURED <span>' + (String(active.type || '').toLowerCase() === 'movie' ? 'MOVIE' : 'SERIES') + '</span></div><h3>'+esc(active.t)+'</h3><p>'+esc(syn(active)||'Discover this title on PrimeHindi.')+'</p><div class="ph-tw-actions"><a class="ph-tw-watch" href="#/watch/'+encodeURIComponent(active.i)+'/1">&#9654; Watch Now</a></div></div><div class="ph-tw-arrows"><button type="button" data-trend-step="-1" aria-label="Previous trending title">&#8249;</button><button type="button" data-trend-step="1" aria-label="Next trending title">&#8250;</button></div>'}
  function clampTrendOffset(){return window.innerWidth<480?105:160}
  function trendingWheel(list){if(!list.length)return'';var id='ph-trend-wheel';window.__phTrendWheelList=list;window.__phTrendWheelIndex=window.__phTrendWheelIndex||0;window.__phTrendWheelIndex%=list.length;return '<section class="ph-trend-wheel" id="'+id+'" aria-label="Trending anime spotlight"><div class="ph-trend-head"><h2>Trending now</h2><a href="#/list/trending">View all &rsaquo;</a></div><p class="ph-trend-sub">Popular titles on Prime Hindi, rotating in the spotlight.</p>'+trendWheelCards(list,window.__phTrendWheelIndex)+'</section>'}
  if(!window.__phTrendWheelEvents){window.__phTrendWheelEvents=true;document.addEventListener('click',function(e){var b=e.target.closest('[data-trend-step]');if(!b)return;var root=document.getElementById('ph-trend-wheel'),l=window.__phTrendWheelList||[];if(!root||!l.length)return;e.preventDefault();window.__phTrendWheelIndex=(window.__phTrendWheelIndex+Number(b.getAttribute('data-trend-step'))+l.length)%l.length;root.innerHTML='<div class="ph-trend-head"><h2>Trending now</h2><a href="#/list/trending">View all &rsaquo;</a></div><p class="ph-trend-sub">Popular titles on Prime Hindi, rotating in the spotlight.</p>'+trendWheelCards(l,window.__phTrendWheelIndex)});window.setInterval(function(){var root=document.getElementById('ph-trend-wheel'),l=window.__phTrendWheelList||[];if(!root||!l.length||document.hidden||root.querySelector(':focus'))return;window.__phTrendWheelIndex=(window.__phTrendWheelIndex+1)%l.length;root.innerHTML='<div class="ph-trend-head"><h2>Trending now</h2><a href="#/list/trending">View all &rsaquo;</a></div><p class="ph-trend-sub">Popular titles on Prime Hindi, rotating in the spotlight.</p>'+trendWheelCards(l,window.__phTrendWheelIndex)},5200)}
  function studiosSection(rows,catalog){if(!Array.isArray(rows)||!rows.length)return'';var matches=rows.filter(function(s){return/chitravaaah|primordial|primodial/i.test(String(s.name||'')+' '+String(s.slug||''))}),show=matches.length?matches:rows;var html=show.map(function(s){var slug=String(s.slug||''),name=/chitravaaah/i.test(slug)?'Chitravaaah Studios':(/primodial|primordial/i.test(slug+' '+s.name)?'Primordial Dubbers India':(s.name||'Studio')),count=Number(s.anime_count);if(!isFinite(count))count=catalog.filter(function(a){return String(a.studioName||'').toLowerCase()===String(s.name||'').toLowerCase()}).length;return'<a class="ph-original" href="#/studio/'+encodeURIComponent(slug)+'"><div class="ph-original-art">'+(s.logo_url?'<img src="'+url(s.logo_url)+'" alt="'+esc(name)+'" loading="lazy">':'<b>'+esc(name)+'</b>')+'</div><div><strong>'+esc(name)+'</strong><small>'+count+' Hindi dub '+(count===1?'title':'titles')+'</small></div></a>'}).join('');return sec('Prime Hindi Exclusive','#/studio/'+encodeURIComponent(show[0].slug||''),'<div class="ph-original-grid">'+html+'</div>')}
  window.__phHomeSelection={top10:top10Titles,trending:trendingTitles,latestEpisodes:latestEpisodes,recommendations:diverseRecommendations,canAddToSection:canAddToSection};

  /* ---------- hero ---------- */
  function slideHtml(a, k) {
    var bg = a.bannerUrl || a.posterUrl, poster = a.posterUrl || a.bannerUrl;
    return '<article class="hs-sl' + (k === 0 ? ' on' : '') + '" data-anime-id="' + esc(a.i) + '" tabindex="0" role="button" aria-label="View details for ' + esc(a.t) + '" aria-haspopup="dialog" aria-hidden="' + (k === 0 ? 'false' : 'true') + '">' +
      '<div class="hs-bg" style="background-image:url(&quot;' + url(bg) + '&quot;)"></div><div class="hs-sh"></div>' +
      '<div class="hs-in"><div class="hs-l">' +
      '<div class="hs-t">' + esc(a.t) + '</div>' +
      '<div class="hs-g">' + (a.genres || [a.g]).slice(0,3).map(function(g){return '<span>' + esc(g) + '</span>';}).join('') + '</div>' +
      '<div class="hs-m">' + (Number(a.r)>0?'<span>★ ' + esc(a.r) + '</span>':'') + (String(a.type||'').toLowerCase()==='movie'?'':(Number(a.n)>0?'<span>' + esc(a.n) + ' episodes</span>':'')) + '<span>' + (a.hindiDub?'Hindi Dub':(a.subtitles?'Subtitles':'')) + '</span></div>' +
      '<p class="hs-d">' + esc(syn(a) || 'Discover this anime on PrimeHindi.') + '</p>' +
      '<div class="hs-b"><a class="p" data-hero-watch href="#/watch/' + encodeURIComponent(a.i) + '/1">&#9654; Watch Now</a><button type="button" data-wl data-anime-id="' + esc(a.i) + '">＋ Add to watchlist</button></div>' +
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
  var origHome=V.home;
  V.home=function(){
    var base='';try{base=origHome.apply(this,arguments)||''}catch(e){}
    var all=A.slice(),usage={},top10=top10Titles(all),topIds={};top10.forEach(function(a){topIds[String(a.i)]=true});
    var heroPool=all.filter(function(a){return!topIds[String(a.i)]&&(a.bannerUrl||a.posterUrl)}).slice().sort(function(a,b){return dateOf(b.createdAt)-dateOf(a.createdAt)}).slice(0,6);
    var out=heroHtml(heroPool);markSection(heroPool,usage);markSection(top10,usage);
    try{if(window.__phStudiosRow)out+=window.__phStudiosRow()||''}catch(e){}
    if(top10.length)out+=sec('Top 10 on PrimeHindi','#/list/top10',top10Carousel(top10));
    var trending=pickUnderCap(trendingTitles(all).filter(function(a){return!topIds[String(a.i)]}),usage,8);markSection(trending,usage);if(trending.length)out+=sec('Trending now','#/list/trending',carousel(trending,false,cd));
    var latest=latestEpisodes(all).filter(function(x){return canAddToSection(x.a,usage)}).slice(0,8);markSection(latest.map(function(x){return x.a}),usage);if(latest.length)out+=sec('Latest episodes','#/list/episodes',carousel(latest,true,epCard));
    out+=studiosSection(Array.isArray(window.__primeHindiStudios)?window.__primeHindiStudios:[],all);
    var popular=pickUnderCap(all.slice().sort(function(a,b){return(episodeCount(b)-episodeCount(a))||(ratingOf(b)-ratingOf(a))||(dateOf(b.createdAt)-dateOf(a.createdAt))}),usage,8);markSection(popular,usage);out+=sectionCards('Popular this week','#/list/popular',popular,false);
    var bp=all.filter(function(a){var n=episodeCount(a);return n>0&&(String(a.s||'').toLowerCase()==='completed'||n<=26)}).sort(function(a,b){return(episodeCount(a)-episodeCount(b))||(ratingOf(b)-ratingOf(a))}),binge=pickUnderCap(bp,usage,8);
    if(binge.length>=3){markSection(binge,usage);out+=sectionCards('Binge-ready','#/list/binge',binge,false)}
    var recent=pickUnderCap(all.slice().sort(function(a,b){return dateOf(b.createdAt)-dateOf(a.createdAt)}),usage,8);markSection(recent,usage);out+=sectionCards('Recently added','#/list/recent',recent,false);
    var genres=[];all.forEach(function(a){(a.genres&&a.genres.length?a.genres:[a.g]).forEach(function(g){if(g&&genres.indexOf(g)<0)genres.push(g)})});
    var colors=['#7c3aed','#db2777','#2563eb','#059669','#d97706','#0891b2','#be123c','#4f46e5','#65a30d','#9333ea','#0f766e','#c2410c'];
    if(genres.length)out+=sec('Explore by Genre','#/categories','<div class="ph-genre-grid">'+genres.slice(0,16).map(function(g,i){return'<a href="#/search" data-ph-genre="'+esc(g)+'" style="--genre-a:'+colors[i%colors.length]+';--genre-b:'+colors[(i+3)%colors.length]+'"><span class="ph-genre-name">'+esc(g)+'</span><span class="ph-genre-bottom"><small>Explore titles</small><b>&rarr;</b></span></a>'}).join('')+'</div>');
    var movies=pickUnderCap(all.filter(function(a){return String(a.type||'').toLowerCase()==='movie'}).sort(function(a,b){return dateOf(b.createdAt)-dateOf(a.createdAt)}),usage,8);markSection(movies,usage);out+=sectionCards('Anime Movies','#/list/movies',movies,false);
    var rec=diverseRecommendations(all,topIds,usage,8);markSection(rec,usage);out+=sectionCards('Recommended For You','#/list/recommended',rec,false);
    return out||base;
  };

  V.list=function(kind){var d=lists(A.filter(good))[kind];if(!d)return'<a class="chip" href="#/">&#8592; Home</a><h1 class="ph">Not found</h1>';var items=d.eps?episodes():d.l;return'<a class="chip" href="#/">&#8592; Home</a><h1 class="ph">'+d.t+'</h1>'+(items.length?carousel(items,!!d.eps,d.eps?epCard:cd):'<p class="mu">Nothing here yet.</p>')};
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

  document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('[data-ph-scroll]'):null;if(!b)return;var w=b.closest('.ph-carousel-wrap'),t=w&&w.querySelector('.pn-g,.ph-top10');if(!t)return;var d=Number(b.getAttribute('data-ph-scroll'))||1,r=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;t.scrollBy({left:d*Math.max(180,t.clientWidth*.82),behavior:r?'auto':'smooth'})});
  function scan() {
    var r = document.querySelector('.hs');
    if (r) initHero(r);
    dockNotif();
  }
  var app = document.getElementById('app');
  if (app) new MutationObserver(scan).observe(app, { childList: true });
  new MutationObserver(dockNotif).observe(document.body, { childList: true });
  addSearch();
  decorateAccount();
  scan();
})();
