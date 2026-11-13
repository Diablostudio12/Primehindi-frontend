/* Watch page: tabbed Episodes / Comments / Reviews / Related panel under the player.
   Season-aware: season selector, season-scoped episode list, playback, prev/next and watch history.
   Season-aware URL: #/watch/<animeId>/<episodeNumber>/<seasonNumber>  (legacy #/watch/<animeId>/<episodeNumber> still works). */
(function(){
var css='.wpn{margin-top:22px}.wtabs{display:flex;gap:10px;overflow-x:auto;padding-bottom:14px;border-bottom:1px solid var(--ln,#232540);margin-bottom:22px;scrollbar-width:none}.wtabs::-webkit-scrollbar{display:none}.wtabs button{flex:none;padding:12px 20px;border-radius:999px;border:1px solid var(--ln,#232540);background:var(--cd,#141629);color:#c9cce0;font-weight:600;font-size:15px;cursor:pointer}.wtabs button.on{background:linear-gradient(90deg,#8b5cf6,#ec4899);color:#fff;border-color:transparent}.wtool input{width:100%;max-width:420px;padding:14px 18px;border-radius:14px;background:var(--cd,#141629);border:1px solid var(--ln,#232540);color:#fff;font-size:16px;box-sizing:border-box}.wtool2{display:flex;justify-content:space-between;align-items:center;margin:20px 0}.wlang,.wview{display:flex;gap:8px}.wlang button{padding:10px 20px;border-radius:999px;border:1px solid var(--ln,#232540);background:var(--cd,#141629);color:#c9cce0;font-weight:600;cursor:pointer}.wlang button.on{background:linear-gradient(90deg,#8b5cf6,#ec4899);color:#fff;border-color:transparent}.wview button{width:50px;height:50px;border-radius:50%;border:1px solid var(--ln,#232540);background:var(--cd,#141629);color:#fff;font-size:20px;cursor:pointer}.wview button.on{border-color:#8b5cf6}.wgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.wep{display:block;background:var(--cd,#141629);border:1px solid var(--ln,#232540);border-radius:16px;overflow:hidden;color:inherit;text-decoration:none}.wep.on,.wep:hover{border-color:#8b5cf6}.wth{position:relative;aspect-ratio:16/9;background:#0e1020;display:flex;align-items:center;justify-content:center}.wth img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.wni{font-size:26px;font-weight:700;color:#7c4dff}.wb1,.wb2{position:absolute;bottom:8px;padding:5px 12px;border-radius:999px;font-size:13px}.wb1{left:8px;background:#000c;color:#fff}.wb2{right:8px;background:#3b2a78cc;color:#a78bfa}.wtx{padding:12px 14px}.wtx strong{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wtx small{color:#7d819f;font-size:14px}.wgrid.list{grid-template-columns:1fr}.wgrid.list .wep{display:flex}.wgrid.list .wth{width:160px;flex:none;aspect-ratio:16/10}.wgrid.list .wtx{align-self:center;min-width:0}.wsub{display:flex;gap:8px;margin-bottom:16px}.wsub button{padding:9px 16px;border-radius:999px;border:1px solid var(--ln,#232540);background:var(--cd,#141629);color:#c9cce0;font-weight:600;cursor:pointer}.wsub button.on{border-color:#8b5cf6;color:#fff}.wform textarea{width:100%;min-height:90px;padding:12px;background:var(--cd,#141629);border:1px solid var(--ln,#232540);border-radius:12px;color:#fff;font-size:15px;box-sizing:border-box;font-family:inherit}.wform .wsend{margin-top:10px;padding:12px 22px;border:0;border-radius:12px;background:linear-gradient(90deg,#8b5cf6,#ec4899);color:#fff;font-weight:700;cursor:pointer}.wform .wsend:disabled{opacity:.6}.wmsg{margin-left:10px;color:#a9adc8;font-size:14px}.wlist{margin-top:18px;display:grid;gap:12px}.wc{background:var(--cd,#141629);border:1px solid var(--ln,#232540);border-radius:14px;padding:14px}.wc b{display:block;margin-bottom:4px}.wc p{margin:0;white-space:pre-wrap;word-break:break-word;color:#d8dbef}.wc small{display:block;margin-top:6px;color:#7d819f}.wstars{display:flex;gap:6px;margin-bottom:12px}.wstars button{background:none;border:0;font-size:34px;line-height:1;color:#4a4e6d;cursor:pointer;padding:0}.wstars button.on{color:#fbbf24}.wsum{font-size:18px;margin-bottom:14px}.wsum b{color:#fbbf24}.wst{color:#fbbf24;letter-spacing:2px}@media(min-width:800px){.wgrid{grid-template-columns:repeat(4,1fr)}.wgrid.list{grid-template-columns:1fr 1fr}}';
css+='.wseasons{display:flex;gap:9px;overflow-x:auto;margin:0 0 18px;padding:2px 0 8px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.wseasons::-webkit-scrollbar{display:none}.wseasons button{flex:none;padding:10px 18px;border-radius:999px;border:1px solid var(--ln,#232540);background:var(--cd,#141629);color:#c9cce0;font-weight:700;cursor:pointer}.wseasons button.on{background:linear-gradient(90deg,#8b5cf6,#ec4899);color:#fff;border-color:transparent}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fd(v){if(!v)return '';var d=new Date(v);return isNaN(d)?'':d.toLocaleDateString('en',{month:'short',day:'numeric'})}

/* ---------- season helpers ---------- */
function sNum(x){var n=Number(x.seasonNumber!=null?x.seasonNumber:x.season_number);return n>0?n:1}
function eNum(x){var n=Number(x.episodeNumber!=null?x.episodeNumber:x.episode_number);return isNaN(n)?1:n}
function seasonsOf(list){var s=[];(list||[]).forEach(function(x){var n=sNum(x);if(s.indexOf(n)<0)s.push(n)});return s.sort(function(a,b){return a-b})}
function findAnime(id,loose){var a=null;try{a=A.find(function(x){return String(x.i)===String(id)});if(!a&&loose)a=A[+id||0]}catch(e){}return a||null}
function escRe(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
var HK='primeHindiWatchHistory';
function histRows(){try{var r=JSON.parse(localStorage.getItem(HK)||'[]');return Array.isArray(r)?r:[]}catch(e){return []}}
function histFor(a){var id=String(a.i),r=histRows();for(var i=0;i<r.length;i++){if(String(r[i].animeId)===id)return r[i]}return null}
/* Keeps older history entries; adds season + episodeId to the entry of this anime. */
function saveHistory(a,episode,season,episodeId){
 try{
  var rows=histRows(),id=String(a.i),old=null,rest=[];
  rows.forEach(function(r){if(String(r.animeId)===id){if(!old)old=r}else rest.push(r)});
  var e=Object.assign({},old||{},{animeId:old?old.animeId:id,episode:episode,season:season,episodeId:episodeId||null,updatedAt:new Date().toISOString()});
  rest.unshift(e);
  localStorage.setItem(HK,JSON.stringify(rest.slice(0,50)));
 }catch(e){}
}
/* Which season does an episode number belong to?
   explicit season in URL wins; otherwise unique match; otherwise (optionally) saved history; otherwise ambiguous. */
function resolveSeason(a,ep,raw,useHist){
 var list=a.episodes||[],seasons=seasonsOf(list),s=Number(raw);
 if(s>0)return {season:s,explicit:true};
 var cand=seasons.filter(function(sn){return list.some(function(x){return sNum(x)===sn&&eNum(x)===ep})});
 if(cand.length===1)return {season:cand[0]};
 if(!cand.length)return {season:seasons[0]||1,missing:true};
 if(useHist){var h=histFor(a);if(h&&Number(h.episode)===ep&&cand.indexOf(Number(h.season))>-1)return {season:Number(h.season),fromHistory:true}}
 return {ambiguous:true,candidates:cand};
}
function chooser(a,e,cands){
 return '<h1 class="ph">'+esc(a.t)+' \u2014 Episode '+e+'</h1><p class="mu" style="margin:8px 0 14px">Episode '+e+' exists in more than one season. Choose a season:</p><div class="row">'+cands.map(function(s){return '<a class="btn" href="#/watch/'+a.i+'/'+e+'/'+s+'">Season '+s+'</a>'}).join(' ')+'</div>';
}
function seasonBar(seasons,cur){
 return seasons.length>1?'<div class="wseasons" role="group" aria-label="Choose season">'+seasons.map(function(sn){return '<button type="button" data-season="'+sn+'" class="'+(sn===cur?'on':'')+'">Season '+sn+'</button>'}).join('')+'</div>':'';
}
function cardHtml(a,x,cur,curSeason){
 var n=eNum(x),sn=sNum(x);
 var dur=x.duration?(/^[\d.]+$/.test(String(x.duration))?x.duration+'min':x.duration):'';
 var meta=[dur,fd(x.release_date||x.air_date||x.created_at)].filter(Boolean).join(' \u2022 ');
 var lang=String(x.audio||x.language||'').toLowerCase();
 var img=x.thumbnail_url||'';
 return '<a href="#/watch/'+a.i+'/'+n+'/'+sn+'" class="wep'+(n==cur&&sn==curSeason?' on':'')+'" data-n="'+n+'" data-season="'+sn+'" data-lang="'+esc(lang)+'" data-t="'+esc(String(x.title||'').toLowerCase())+'"><div class="wth">'+(img?'<img src="'+esc(img)+'" alt="" loading="lazy">':'<span class="wni">No Image</span>')+'<b class="wb1">EP '+n+'</b><b class="wb2">HD</b></div><div class="wtx"><strong>'+esc(x.title||'Episode '+n)+'</strong><small>'+esc(meta)+'</small></div></a>';
}

/* ---------- watch panel ---------- */
function build(a,cur,curSeason){
 var list=Array.isArray(a.episodes)?a.episodes:[];
 var seasons=seasonsOf(list);if(!seasons.length)seasons=[1];
 var cards=list.length?list.map(function(x){return cardHtml(a,x,cur,curSeason)}).join(''):'<p class="mu">No episodes added yet.</p>';
 var total=list.filter(function(x){return sNum(x)===curSeason}).length;
 var rel='';try{rel=rib(A.filter(function(x){return x.i!=a.i}).slice(0,8))}catch(e){rel='<p class="mu">No related titles.</p>'}
 return '<div class="wpn"><div class="wtabs"><button class="on" data-wt="e">Episodes ('+total+')</button><button data-wt="c">Comments</button><button data-wt="r">Reviews</button><button data-wt="l">Related</button></div>'+
 '<div data-wp="e">'+seasonBar(seasons,curSeason)+'<div class="wtool"><input id="wsq" placeholder="Search episode..." aria-label="Search episode"></div><div class="wtool2"><div class="wlang"><button class="on" data-wl="">All</button><button data-wl="sub">Sub</button><button data-wl="dub">Dub</button></div><div class="wview"><button class="on" data-wv="grid" aria-label="Grid view">&#9638;</button><button data-wv="list" aria-label="List view">&#9776;</button></div></div><div class="wgrid" id="wgrid">'+cards+'</div><p class="mu" id="wnone" hidden>No episodes found.</p></div>'+
 '<div data-wp="c" hidden><div class="wsub"><button class="on" data-cs="ep">This episode</button><button data-cs="an">Whole anime</button></div><div class="wform"><textarea id="wct" maxlength="2000" placeholder="Write a comment (up to 2000 characters)"></textarea><button class="wsend" id="wcs" type="button">Submit for approval</button><span class="wmsg" id="wcm"></span></div><p class="mu" style="margin-top:8px">Comments appear after admin approval.</p><div class="wlist" id="wcl"></div></div><div data-wp="r" hidden><div class="wsum" id="wrs"></div><div class="wform"><div class="wstars" id="wst"><button type="button" data-s="1">&#9733;</button><button type="button" data-s="2">&#9733;</button><button type="button" data-s="3">&#9733;</button><button type="button" data-s="4">&#9733;</button><button type="button" data-s="5">&#9733;</button></div><textarea id="wrt" maxlength="2000" placeholder="Write your review (optional)"></textarea><button class="wsend" id="wrb" type="button">Post review</button><span class="wmsg" id="wrm"></span></div><div class="wlist" id="wrl"></div></div><div data-wp="l" hidden>'+rel+'</div></div>';
}

function tok(){try{return localStorage.getItem('pdi_stream_token')}catch(e){return null}}
function api(path,opt){opt=opt||{};opt.headers=Object.assign({'Content-Type':'application/json'},opt.headers||{});var t=tok();if(t)opt.headers.Authorization='Bearer '+t;return fetch(path,opt).then(function(r){return r.json().catch(function(){return {}}).then(function(d){if(!r.ok)throw new Error(d.error||'Something went wrong');return d})})}
function ago(v){var d=new Date(v);return isNaN(d)?'':d.toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'})}
function stars(n){return '&#9733;'.repeat(n)+'<span style="color:#4a4e6d">'+'&#9733;'.repeat(5-n)+'</span>'}
function engage(root,a,epId,epNo){
 var scope='ep',rating=0,loaded={};
 var cl=root.querySelector('#wcl'),cm=root.querySelector('#wcm'),ct=root.querySelector('#wct');
 function loadComments(){cl.innerHTML='<p class="mu">Loading...</p>';var q='/api/engage/comments?animeId='+a.i+(scope==='ep'&&epId?'&episodeId='+epId:'');api(q).then(function(rows){cl.innerHTML=rows.length?rows.map(function(c){return '<div class="wc"><b>'+esc(c.display_name)+'</b><p>'+esc(c.content)+'</p><small>'+esc(ago(c.created_at))+'</small></div>'}).join(''):'<p class="mu">No comments yet. Be the first!</p>'}).catch(function(){cl.innerHTML='<p class="mu">Comments could not be loaded.</p>'})}
 root.querySelectorAll('[data-cs]').forEach(function(b){b.onclick=function(){root.querySelectorAll('[data-cs]').forEach(function(x){x.classList.remove('on')});b.classList.add('on');scope=b.dataset.cs;loadComments()}});
 if(!epId){var eb=root.querySelector('[data-cs="ep"]');eb.style.display='none';root.querySelector('[data-cs="an"]').click()}
 else root.querySelector('[data-cs="ep"]').textContent='Episode '+epNo;
 root.querySelector('#wcs').onclick=function(){var btn=this,text=(ct.value||'').trim();if(!tok()){cm.textContent='Please sign in to comment.';location.hash='#/signin';return}if(!text){cm.textContent='Write something first.';return}btn.disabled=true;cm.textContent='';api('/api/engage/comments',{method:'POST',body:JSON.stringify({animeId:a.i,episodeId:scope==='ep'?epId:null,content:text})}).then(function(d){ct.value='';cm.textContent=d.message||'Submitted for approval.'}).catch(function(e){cm.textContent=e.message}).then(function(){btn.disabled=false})};
 var rs=root.querySelector('#wrs'),rl=root.querySelector('#wrl'),rm=root.querySelector('#wrm'),rt=root.querySelector('#wrt');
 function paintStars(){root.querySelectorAll('#wst button').forEach(function(b){b.classList.toggle('on',+b.dataset.s<=rating)})}
 root.querySelectorAll('#wst button').forEach(function(b){b.onclick=function(){rating=+b.dataset.s;paintStars()}});
 function loadReviews(){rl.innerHTML='<p class="mu">Loading...</p>';api('/api/engage/reviews?animeId='+a.i).then(function(d){rs.innerHTML=d.count?'<b>&#9733; '+d.average+'</b> / 5 &middot; '+d.count+' review'+(d.count>1?'s':''):'<span class="mu">No reviews yet.</span>';rl.innerHTML=d.items.length?d.items.map(function(r){return '<div class="wc"><b>'+esc(r.display_name)+' <span class="wst">'+stars(r.rating)+'</span></b>'+(r.content?'<p>'+esc(r.content)+'</p>':'')+'<small>'+esc(ago(r.updated_at||r.created_at))+'</small></div>'}).join(''):''}).catch(function(){rl.innerHTML='<p class="mu">Reviews could not be loaded.</p>'})}
 root.querySelector('#wrb').onclick=function(){var btn=this;if(!tok()){rm.textContent='Please sign in to review.';location.hash='#/signin';return}if(!rating){rm.textContent='Choose a star rating.';return}btn.disabled=true;rm.textContent='';api('/api/engage/reviews',{method:'POST',body:JSON.stringify({animeId:a.i,rating:rating,content:rt.value})}).then(function(d){rm.textContent=d.message||'Saved.';loadReviews()}).catch(function(e){rm.textContent=e.message}).then(function(){btn.disabled=false})};
 root.querySelectorAll('.wtabs button').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.wt==='c'&&!loaded.c){loaded.c=1;loadComments()}if(b.dataset.wt==='r'&&!loaded.r){loaded.r=1;loadReviews()}})});
}
function wire(root,curSeason){
 var q=root.querySelector('#wsq'),g=root.querySelector('#wgrid'),none=root.querySelector('#wnone'),lang='',cs=Number(curSeason)||1;
 var tabE=root.querySelector('.wtabs [data-wt="e"]');
 function apply(){
  var t=(q.value||'').toLowerCase().trim(),c=0,sc=0;
  g.querySelectorAll('.wep').forEach(function(e){
   var inSeason=Number(e.dataset.season||1)===cs;if(inSeason)sc++;
   var ok=inSeason&&(!t||e.dataset.t.indexOf(t)>-1||('ep '+e.dataset.n).indexOf(t)>-1)&&(!lang||!e.dataset.lang||e.dataset.lang.indexOf(lang)>-1);
   e.style.display=ok?'':'none';if(ok)c++;
  });
  none.hidden=c>0||!g.querySelector('.wep');
  if(tabE)tabE.textContent='Episodes ('+sc+')';
 }
 root.querySelectorAll('.wseasons button').forEach(function(b){b.onclick=function(){cs=Number(b.dataset.season)||1;root.querySelectorAll('.wseasons button').forEach(function(x){x.classList.toggle('on',x===b)});apply()}});
 q.addEventListener('input',apply);
 root.querySelectorAll('.wlang button').forEach(function(b){b.onclick=function(){root.querySelectorAll('.wlang button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');lang=b.dataset.wl;apply()}});
 root.querySelectorAll('.wview button').forEach(function(b){b.onclick=function(){root.querySelectorAll('.wview button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');g.classList.toggle('list',b.dataset.wv==='list')}});
 root.querySelectorAll('.wtabs button').forEach(function(b){b.onclick=function(){root.querySelectorAll('.wtabs button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');root.querySelectorAll('[data-wp]').forEach(function(p){p.hidden=p.dataset.wp!==b.dataset.wt})}});
 apply(); /* apply season filter immediately on first load */
}
function run(){
 var m=location.hash.match(/^#\/watch\/([^\/]+)\/?(\d+)?(?:\/(\d+))?/);if(!m)return;
 var wt=document.querySelector('.wt');if(!wt||wt.dataset.wp==='1')return;
 var aid=m[1];try{aid=decodeURIComponent(aid)}catch(e){}
 var a=findAnime(aid,true);
 if(!a)return;
 wt.dataset.wp='1';
 var en=+m[2]||1,seasons=seasonsOf(a.episodes);if(!seasons.length)seasons=[1];
 var season=resolveSeason(a,en,m[3],true).season||seasons[0];
 if(seasons.indexOf(season)<0)season=seasons[0];
 var side=wt.querySelector('.eps');side=side&&side.parentNode;
 if(side&&side.parentNode===wt)side.remove();
 wt.style.gridTemplateColumns='1fr';
 var box=document.createElement('div');box.innerHTML=build(a,en,season);
 var p=box.firstChild;wt.insertAdjacentElement('afterend',p);wire(p,season);
 var ee=(a.episodes||[]).find(function(x){return eNum(x)===en&&sNum(x)===season});
 engage(p,a,ee&&ee.id?Number(ee.id):null,en);
 if(ee)saveHistory(a,en,season,ee.id);
}

/* ---------- season-aware playback: wraps the SPA's watch view ---------- */
var patched=false;
function seasonFromHash(){var m=location.hash.match(/^#\/watch\/[^\/]+\/\d+\/(\d+)/);return m?Number(m[1]):0}
function tryPatch(){
 if(patched)return true;
 try{
  if(typeof V==='undefined'||!V||typeof V.watch!=='function')return false;
  var orig=V.watch;
  if(orig.__phSeason){patched=true;return true}
  var w=function(p,q,sn){
   var a=null;try{a=findAnime(p,true)}catch(e){}
   if(!a||!Array.isArray(a.episodes)||seasonsOf(a.episodes).length<2)return orig.apply(this,arguments);
   var e=+q||1,r=resolveSeason(a,e,sn!=null&&sn!==''?sn:seasonFromHash(),false);
   if(r.ambiguous)return chooser(a,e,r.candidates);
   var season=r.season,full=a.episodes,html;
   a.episodes=full.filter(function(x){return sNum(x)===season}); /* player, prev/next use only the selected season */
   try{html=orig.call(this,p,q,String(season))}finally{a.episodes=full}
   html=String(html);
   html=html.replace(new RegExp('href="#/watch/'+escRe(a.i)+'/(\\d+)"','g'),'href="#/watch/'+a.i+'/$1/'+season+'"');
   html=html.replace(/, Episode (\d+)<\/h2>/,' \u2014 Season '+season+', Episode $1</h2>');
   if(!r.explicit&&!r.missing){try{var mm=location.hash.match(/^#\/watch\/([^\/]+)\/(\d+)\/?$/);if(mm)history.replaceState(null,'','#/watch/'+mm[1]+'/'+mm[2]+'/'+season)}catch(x){}}
   return html;
  };
  w.__phSeason=true;V.watch=w;patched=true;return true;
 }catch(e){return false}
}
/* If the SPA already rendered the watch page before this script patched it, render it again once. */
function afterPatch(){if(/^#\/watch\//.test(location.hash)&&document.querySelector('.wt')&&typeof route==='function'){try{route()}catch(e){}}}
if(tryPatch())afterPatch();
else{var tries=0,iv=setInterval(function(){tries++;if(tryPatch()){clearInterval(iv);afterPatch()}else if(tries>100)clearInterval(iv)},100)}

/* ---------- anime detail page + other season-less links ---------- */
function wireSeasonOnly(root,start){
 var cs=start,btns=root.querySelectorAll('.wseasons button'),cards=root.querySelectorAll('.wep');
 function apply(){cards.forEach(function(e){e.style.display=Number(e.dataset.season||1)===cs?'':'none'})}
 btns.forEach(function(b){b.onclick=function(){cs=Number(b.dataset.season)||1;btns.forEach(function(x){x.classList.toggle('on',x===b)});apply()}});
 apply();
}
function fixDetail(){
 var m=location.hash.match(/^#\/anime\/([^\/?]+)/);if(!m)return;
 var a;try{a=findAnime(decodeURIComponent(m[1]),true)}catch(e){return}
 if(!a)return;
 var seasons=seasonsOf(a.episodes);if(seasons.length<2)return;
 var hero=document.querySelector('#app .hero');
 if(hero){var s0=seasons[0],e0=Infinity;(a.episodes||[]).forEach(function(x){if(sNum(x)===s0&&eNum(x)<e0)e0=eNum(x)});if(e0!==Infinity){hero.querySelectorAll('a[href^="#/watch/"]').forEach(function(l){l.setAttribute('href','#/watch/'+a.i+'/'+e0+'/'+s0)})}}
 var box=document.querySelector('#app .eps');if(!box||box.dataset.phs==='1')return;
 box.dataset.phs='1';
 var wrap=document.createElement('div');wrap.className='wpn';wrap.style.marginTop='0';
 wrap.innerHTML=seasonBar(seasons,seasons[0])+'<div class="wgrid">'+(a.episodes||[]).map(function(x){return cardHtml(a,x,0,0)}).join('')+'</div>';
 box.style.display='none';box.insertAdjacentElement('afterend',wrap);wireSeasonOnly(wrap,seasons[0]);
}
/* season-less links (Continue Watching, favourites, home cards, old bookmarks inside the app) get a season when it is certain */
function fixLinks(){
 document.querySelectorAll('a[href^="#/watch/"]').forEach(function(l){
  var m=/^#\/watch\/([^\/]+)\/(\d+)\/?$/.exec(l.getAttribute('href')||'');if(!m)return;
  var a;try{a=findAnime(decodeURIComponent(m[1]),false)}catch(e){return}
  if(!a||seasonsOf(a.episodes).length<2)return;
  var r=resolveSeason(a,+m[2],0,true);
  if(r.season&&!r.missing)l.setAttribute('href','#/watch/'+m[1]+'/'+m[2]+'/'+r.season);
 });
}
var tm=0;
function sched(){if(tm)return;tm=setTimeout(function(){tm=0;try{fixDetail();fixLinks()}catch(e){}},80)}

new MutationObserver(function(){run();sched()}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('hashchange',function(){setTimeout(function(){run();sched()},50)});
run();sched();
})();
