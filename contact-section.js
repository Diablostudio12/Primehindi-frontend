(() => {
'use strict';
const whatsappUrl='https://wa.me/917523021226?text=Hi%20Prime%20Hindi%20team%2C%20mujhe%20ek%20help%20chahiye.';
const instagramUrl='https://instagram.com/primordial_dubbers_india';
const card=`
<section class="ph-contact-panel" aria-labelledby="phContactTitle">
<div class="ph-contact-orbit" aria-hidden="true"></div>
<div class="ph-contact-topline"><span class="ph-contact-pulse"></span> PRIME HINDI SUPPORT</div>
<div class="ph-contact-heading"><div><h2 id="phContactTitle">Need help? Reach out to us</h2><p>Questions, feedback or a playback issue? Send our team a message.</p></div><span class="ph-contact-mark" aria-hidden="true">↗</span></div>
<div class="ph-contact-actions">
<a class="ph-contact-action ph-contact-whatsapp" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.1L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.3Z"/><path d="M8.2 7.8c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.6-.5.4-1.1.6-1.8.4-1.1-.3-2.4-.9-3.7-2.2-1.3-1.2-2-2.5-2.2-3.5-.2-.8.1-1.5.6-2.1Z"/></svg><span>Chat on WhatsApp</span><b aria-hidden="true">↗</b></a>
<a class="ph-contact-action ph-contact-instagram" href="${instagramUrl}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.7" r=".8" fill="currentColor" stroke="none"/></svg><span>Follow on Instagram</span><b aria-hidden="true">↗</b></a>
</div><div class="ph-contact-foot"><span>OPEN TO EVERYONE</span><span>No account required</span></div>
</section>`;
const style=document.createElement('style');style.id='primeHindiContactStyles';style.textContent=`
.ph-contact-panel{position:relative;isolation:isolate;overflow:hidden;max-width:900px;margin:22px auto 34px;padding:22px;background:linear-gradient(132deg,rgba(17,28,49,.98),rgba(12,17,29,.98) 58%,rgba(27,18,48,.96));border:1px solid rgba(100,139,255,.27);border-radius:22px;box-shadow:0 18px 48px rgba(0,0,0,.22),inset 0 1px rgba(255,255,255,.04)}
.ph-contact-orbit{position:absolute;z-index:-1;right:-70px;top:-105px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(47,107,255,.24),rgba(126,74,255,.12) 42%,transparent 70%);filter:blur(4px);pointer-events:none}
.ph-contact-topline{display:flex;align-items:center;gap:8px;color:#8fb0ff;font:700 9px/1.3 Sora,Inter,sans-serif;letter-spacing:.17em}
.ph-contact-pulse{width:7px;height:7px;border-radius:50%;background:#5de2c0;box-shadow:0 0 12px rgba(93,226,192,.8)}
.ph-contact-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin:14px 0 20px}
.ph-contact-heading h2{font:700 clamp(18px,4vw,23px)/1.2 Sora,Inter,sans-serif;letter-spacing:-.025em;color:#f5f7ff}
.ph-contact-heading p{margin-top:7px;max-width:470px;color:#a8b5cb;font-size:12px;line-height:1.6}
.ph-contact-mark{display:grid;place-items:center;flex:none;width:34px;height:34px;border:1px solid rgba(125,155,255,.24);border-radius:11px;color:#a8c0ff;background:rgba(85,119,255,.1);font-size:17px}
.ph-contact-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ph-contact-action{min-width:0;min-height:54px;display:flex;align-items:center;gap:10px;padding:11px 13px;border-radius:14px;text-decoration:none;font:600 12px/1.3 Inter,system-ui,sans-serif;transition:transform .18s,border-color .18s,box-shadow .18s}
.ph-contact-action:hover{transform:translateY(-2px)}
.ph-contact-action svg{width:21px;height:21px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.ph-contact-action span{flex:1;min-width:0}.ph-contact-action b{font-size:15px;font-weight:500;opacity:.75}
.ph-contact-whatsapp{color:#e8fff6;background:linear-gradient(110deg,rgba(22,163,111,.2),rgba(17,38,43,.88));border:1px solid rgba(72,211,157,.38);box-shadow:inset 0 1px rgba(255,255,255,.04)}
.ph-contact-whatsapp svg{color:#5ee0ae}.ph-contact-whatsapp:hover{border-color:rgba(72,211,157,.75);box-shadow:0 8px 24px rgba(18,163,113,.13)}
.ph-contact-instagram{color:#f8efff;background:linear-gradient(110deg,rgba(135,69,185,.2),rgba(43,27,57,.88));border:1px solid rgba(190,119,231,.34);box-shadow:inset 0 1px rgba(255,255,255,.04)}
.ph-contact-instagram svg{color:#d6a1ff}.ph-contact-instagram:hover{border-color:rgba(210,145,255,.72);box-shadow:0 8px 24px rgba(169,80,218,.13)}
.ph-contact-foot{display:flex;justify-content:space-between;gap:10px;margin-top:17px;color:#7f8ca5;font-size:10px}
.ph-contact-foot span:first-child{font:700 8px Sora,Inter,sans-serif;letter-spacing:.13em;color:#8fa5d1}
.ph-footer-social{display:grid;gap:8px;margin-top:15px}.ph-footer-social>span{font:700 10px Sora,Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#a8b5cb}
.ph-footer-social-links{display:flex;align-items:center;gap:9px}
.ph-footer-social-links a{display:grid;place-items:center;width:34px;height:34px;padding:0;border:1px solid #34415b;border-radius:11px;background:rgba(255,255,255,.035);color:#a9c1ff;transition:background .18s,border-color .18s,transform .18s}
.ph-footer-social-links a:hover{transform:translateY(-2px);background:rgba(47,107,255,.12);border-color:#527bda}
.ph-footer-social-links svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
footer{padding-bottom:calc(104px + env(safe-area-inset-bottom,0px))}
@media(max-width:600px){.ph-contact-panel{margin:18px 0 28px;padding:17px;border-radius:18px}.ph-contact-heading{margin:12px 0 16px}.ph-contact-actions{grid-template-columns:1fr;gap:8px}.ph-contact-action{min-height:52px;padding:11px 12px}.ph-contact-foot{margin-top:14px;font-size:9px}footer{padding-bottom:calc(112px + env(safe-area-inset-bottom,0px))}footer .fi>div{max-width:100%}}
@media(max-width:390px){.ph-contact-panel{padding:15px}.ph-contact-heading h2{font-size:18px}.ph-contact-action{font-size:11px}.ph-footer-social-links a{width:32px;height:32px}}
@media(prefers-reduced-motion:reduce){.ph-contact-action,.ph-footer-social-links a{transition:none!important}}
`;document.head.appendChild(style);
if(typeof V!=='undefined'&&typeof V.profile==='function'){const prior=V.profile;V.profile=(...args)=>prior(...args)+card;}
})();