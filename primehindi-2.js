
(function(){
  if(window.__PRIME_HINDI_2__) return;
  window.__PRIME_HINDI_2__ = true;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const list = () => Array.isArray(A) ? A.filter(x => x && x.i) : [];
  const image = (a,wide=false) => wide ? (a.bannerUrl || a.posterUrl || '') : (a.posterUrl || a.bannerUrl || '');
  const meta = a => [a.y, a.s, a.n ? a.n + ' episodes' : ''].filter(Boolean).join(' · ');
  const card = a => {
    const src=image(a);
    return '<a class="ph2-card" href="#/anime/'+encodeURIComponent(a.i)+'"><div class="ph2-poster">'+(src?'<img loading="lazy" decoding="async" src="'+safe(src)+'" alt="'+safe(a.t)+' poster" onerror="this.remove()">':'<div class="ph2-poster-fallback">'+safe((a.t||'A').slice(0,1).toUpperCase())+'</div>')+'</div><div class="ph2-card-title">'+safe(a.t)+'</div><div class="ph2-card-meta">'+safe(meta(a)||a.g||'Anime')+'</div></a>';
  };
  const empty = message => '<div class="ph2-empty">'+safe(message)+'</div>';
  const section = (title,description,content,href) => '<section class="ph2-section"><div class="ph2-section-head"><div><h2>'+safe(title)+'</h2>'+(description?'<p>'+safe(description)+'</p>':'')+'</div>'+(href?'<a class="ph2-section-link" href="'+href+'">View all</a>':'')+'</div>'+content+'</section>';
  const episodeRows = a => (a.episodes||[]).slice().sort((x,y)=>(Number(x.seasonNumber||x.season_number||1)-Number(y.seasonNumber||y.season_number||1))||(Number(x.episodeNumber||x.episode_number||1)-Number(y.episodeNumber||y.episode_number||1)));
  const latestEpisodes = () => {
    const rows=list().flatMap(a=>episodeRows(a).map(e=>({a,e}))).filter(x=>x.e.created_at);
    rows.sort((x,y)=>new Date(y.e.created_at)-new Date(x.e.created_at));
    return rows.slice(0,8).map(({a,e})=>{
      const n=Number(e.episodeNumber||e.episode_number||1),s=Number(e.seasonNumber||e.season_number||1);
      const thumb=e.thumbnail_url||a.posterUrl||a.bannerUrl||'';
      const lang=e.language||e.audio_language||(a.hindiDub?'Hindi':'');
      return '<a class="ph2-episode-card" href="#/watch/'+a.i+'/'+n+'/'+s+'"><div class="ph2-episode-thumb">'+(thumb?'<img loading="lazy" src="'+safe(thumb)+'" alt="">':'')+'</div><div><h3>'+safe(a.t)+'</h3><p>Season '+s+' · Episode '+n+(lang?' · '+safe(lang):'')+'</p></div></a>';
    }).join('');
  };
  function home(){
    const all=list();
    if(!all.length) return '<div class="ph2-page"><section class="ph2-hero"><div class="ph2-hero-copy"><span class="ph2-eyebrow">PRIME HINDI · STREAMING</span><h1 class="ph2-hero-title">Your next anime starts here.</h1><p class="ph2-hero-desc">The library is currently empty. Titles and episodes will appear here when they are published by the team.</p><div class="ph2-actions"><a class="btn" href="#/search">Explore library</a></div></div></section>'+empty('No published anime is available right now.')+'</div>';
    const featured=all.filter(a=>a.isFeatured).sort((x,y)=>(x.featuredOrder||9999)-(y.featuredOrder||9999));
    const lead=featured[0]||all.slice().sort((x,y)=>new Date(y.createdAt||0)-new Date(x.createdAt||0))[0];
    const banner=image(lead,true);
    const hero='<section class="ph2-hero">'+(banner?'<img class="ph2-hero-art" src="'+safe(banner)+'" alt="" fetchpriority="high">':'')+'<div class="ph2-hero-copy"><span class="ph2-eyebrow">'+(lead.isFeatured?'PRIME HINDI FEATURED':'DISCOVER PRIME HINDI')+'</span><h1 class="ph2-hero-title">'+safe(lead.t)+'</h1><p class="ph2-hero-desc">'+safe(lead.description||'Explore the title, available episodes and supported audio options.')+'</p><div class="ph2-meta">'+[lead.y,lead.s,lead.g,lead.hindiDub?'Hindi Dub':'',lead.subtitles?'Subtitles':''].filter(Boolean).map(x=>'<span>'+safe(x)+'</span>').join('')+'</div><div class="ph2-actions"><a class="btn" href="#/anime/'+lead.i+'">View details</a>'+(lead.episodes&&lead.episodes.length?'<a class="btn g" href="#/watch/'+lead.i+'/'+Number(lead.episodes[0].episodeNumber||1)+'/'+Number(lead.episodes[0].seasonNumber||1)+'">Watch episode</a>':'')+'</div></div></section>';
    const wheel=featured.length?'<div class="ph2-wheel-wrap"><div class="ph2-wheel" id="ph2TrendingWheel">'+featured.slice(0,12).map(card).join('')+'</div><div class="ph2-wheel-actions"><button type="button" data-ph2-scroll="left" aria-label="Scroll trending left">←</button><button type="button" data-ph2-scroll="right" aria-label="Scroll trending right">→</button></div></div>':empty('No titles have been marked as featured yet. The trending wheel will populate from the real featured catalogue.');
    const exclusive=all.filter(a=>a.isExclusive);
    const exclusiveHtml=exclusive.length?'<div class="ph2-exclusive">'+exclusive.map(a=>'<a class="ph2-exclusive-card" href="#/anime/'+a.i+'">'+(image(a)?'<img loading="lazy" src="'+safe(image(a))+'" alt="">':'<div class="ph2-poster-fallback">PH</div>')+'<div><span class="ph2-eyebrow">PRIME HINDI EXCLUSIVE</span><h3>'+safe(a.t)+'</h3><p>'+safe((a.description||'').slice(0,110))+'</p><div class="ph2-card-meta">'+safe(meta(a))+'</div></div></a>').join('')+'</div>':empty('No anime is currently marked as a Prime Hindi Exclusive.');
    const recent=all.slice().sort((x,y)=>new Date(y.createdAt||0)-new Date(x.createdAt||0)).slice(0,8);
    const latest=latestEpisodes();
    const topRated=all.filter(a=>Number.isFinite(Number(a.r))&&a.r!=='—').sort((x,y)=>Number(y.r)-Number(x.r)).slice(0,8);
    const updated=all.filter(a=>episodeRows(a).some(e=>e.created_at)).sort((x,y)=>{const lx=Math.max(0,...episodeRows(x).map(e=>new Date(e.created_at||0).getTime())),ly=Math.max(0,...episodeRows(y).map(e=>new Date(e.created_at||0).getTime()));return ly-lx}).slice(0,8);
    const genres=[...new Set((Array.isArray(G)?G:[]).filter(Boolean))];
    const languages=[...new Set(all.flatMap(a=>(a.languages||[]).filter(Boolean)))];
    if(all.some(a=>a.hindiDub)) languages.unshift('Hindi Dub');
    if(all.some(a=>a.subtitles)) languages.push('Subtitles');
    const langCards=[...new Set(languages)].map((l,i)=>'<button class="ph2-language-card" type="button" data-ph2-language="'+safe(l)+'"><b>'+safe(l)+'</b><small>Browse titles with this availability</small></button>').join('');
    return '<div class="ph2-page">'+hero+
      section('Trending Anime','Database-driven featured titles',wheel,'#/search')+
      section('Prime Hindi Exclusive','Titles explicitly marked exclusive in the catalogue',exclusiveHtml,'#/search')+
      section('Recently Added','Newest published anime',recent.length?'<div class="ph2-card-grid">'+recent.map(card).join('')+'</div>':empty('No recently added anime.'),'#/search')+
      section('Latest Episodes','Sorted by actual episode publication date',latest?'<div class="ph2-episode-grid">'+latest+'</div>':empty('No published episode timestamps are available yet.'),'#/search')+
      section('Popular Anime','Verified popularity ranking',empty('A verified popularity metric is not exposed by the current API. This section will not invent rankings.'),null)+
      section('Top Rated','Sorted using catalogue ratings',topRated.length?'<div class="ph2-card-grid">'+topRated.map(card).join('')+'</div>':empty('No ratings are available yet.'),'#/search')+
      section('Genre Discovery','Explore genres present in the live catalogue',genres.length?'<div class="ph2-pills">'+genres.map(g=>'<a class="ph2-pill" href="#/search/'+encodeURIComponent(g)+'">'+safe(g)+'</a>').join('')+'</div>':empty('Genres will appear when catalogue metadata is added.'),'#/genres')+
      section('Language Discovery','Only languages reported by the catalogue',langCards?'<div class="ph2-language-grid">'+langCards+'</div>':empty('No language availability has been recorded yet.'),'#/languages')+
      section('Recently Updated','Titles with the newest episode updates',updated.length?'<div class="ph2-card-grid">'+updated.map(card).join('')+'</div>':empty('No episode update timestamps are available yet.'),'#/search')+
      '</div>';
  }
  function animePage(id){
    const a=list().find(x=>String(x.i)===String(id)||String(x.slug)===String(id));
    if(!a)return '<div class="ph2-page">'+empty('Anime not found in the published catalogue.')+'<p><a href="#/">Return home</a></p></div>';
    const eps=episodeRows(a),seasons=[...new Set(eps.map(e=>Number(e.seasonNumber||e.season_number||1)))].sort((x,y)=>x-y);
    const related=list().filter(x=>x.i!==a.i&&(x.genres||[]).some(g=>(a.genres||[]).includes(g))).slice(0,6);
    const langs=[...(a.languages||[])];if(a.hindiDub)langs.unshift('Hindi Dub');if(a.subtitles)langs.push('Subtitles');
    const poster=image(a),banner=image(a,true);
    const rows=eps.map(e=>{const n=Number(e.episodeNumber||e.episode_number||1),s=Number(e.seasonNumber||e.season_number||1),thumb=e.thumbnail_url||poster;return '<a class="ph2-episode-row" data-ph2-season="'+s+'" href="#/watch/'+a.i+'/'+n+'/'+s+'">'+(thumb?'<img loading="lazy" src="'+safe(thumb)+'" alt="">':'<div></div>')+'<div><h3>'+safe(e.title||('Episode '+n))+'</h3><small>Season '+s+' · Episode '+n+'</small></div><span class="ph2-episode-action btn g">Watch</span></a>'}).join('');
    return '<div class="ph2-detail ph2-page"><section class="ph2-detail-hero">'+(banner?'<img class="ph2-detail-banner" src="'+safe(banner)+'" alt="">':'')+'<div class="ph2-detail-shade"></div><div class="ph2-detail-poster">'+(poster?'<img src="'+safe(poster)+'" alt="'+safe(a.t)+' poster">':'')+'</div><div class="ph2-detail-copy"><span class="ph2-eyebrow">'+safe(a.type||'Anime')+'</span><h1>'+safe(a.t)+'</h1><div class="ph2-meta">'+[a.y,a.s,a.r&&a.r!=='—'?'★ '+a.r:'',a.n?a.n+' episodes':'',...(a.genres||[])].filter(Boolean).map(x=>'<span>'+safe(x)+'</span>').join('')+'</div><p>'+safe(a.description||'No description has been added yet.')+'</p><div class="ph2-meta">'+langs.map(x=>'<span>'+safe(x)+'</span>').join('')+'</div><div class="ph2-actions">'+(eps.length?'<a class="btn" href="#/watch/'+a.i+'/'+Number(eps[0].episodeNumber||1)+'/'+Number(eps[0].seasonNumber||1)+'">Watch now</a>':'<span class="ph2-pill">Episodes not available</span>')+'<button class="btn g" type="button" data-wl data-anime-id="'+a.i+'">Add to watchlist</button></div></div></section>'+
      '<div class="ph2-detail-content"><section><div class="ph2-section-head"><div><h2>Episodes</h2><p>'+eps.length+' published episodes</p></div>'+(seasons.length>1?'<select id="ph2-season"><option value="all">All seasons</option>'+seasons.map(s=>'<option value="'+s+'">Season '+s+'</option>').join('')+'</select>':'')+'</div><div class="ph2-episode-list" id="ph2-episode-list">'+(rows||empty('No episodes have been published for this anime yet.'))+'</div></section><aside class="ph2-side-panel"><h3>Anime information</h3><div class="ph2-card-meta">Status: '+safe(a.s||'Not set')+'</div><div class="ph2-card-meta">Year: '+safe(a.y||'Not set')+'</div><div class="ph2-card-meta">Type: '+safe(a.type||'Anime')+'</div><div class="ph2-card-meta">Languages: '+safe(langs.join(', ')||'Not listed')+'</div></aside></div>'+
      section('Related Anime','More titles sharing catalogue genres',related.length?'<div class="ph2-card-grid">'+related.map(card).join('')+'</div>':empty('No related titles are available yet.'),'#/search')+'</div>';
  }
  function watchPage(id,episode,season){
    const a=list().find(x=>String(x.i)===String(id)||String(x.slug)===String(id));
    if(!a)return '<div class="ph2-page">'+empty('Anime not found.')+'</div>';
    const routeParts=String(location.hash||'').replace(/^#\/?/,'').split('/');
    const eps=episodeRows(a),seasons=[...new Set(eps.map(x=>Number(x.seasonNumber||x.season_number||1)))].sort((x,y)=>x-y),n=Math.max(1,Number(episode)||1),s=Math.max(1,Number(season)||Number(routeParts[3])||1);
    const ep=eps.find(x=>Number(x.episodeNumber||x.episode_number||1)===n&&Number(x.seasonNumber||x.season_number||1)===s)||eps.find(x=>Number(x.episodeNumber||x.episode_number||1)===n);
    const video=ep&&String(ep.video_url||'').replace(/^__PDI_(?:PROVIDER|CUSTOM)__:/,'');
    const provider=ep&&String(ep.video_url||'').startsWith('__PDI_PROVIDER__:');
    const player=video?'<div class="ph2-player pl '+(provider?'provider-mode':'')+'">'+streamMarkup(video,provider?'provider':'custom')+'</div>':'<div class="ph2-player pl"><div class="ph2-player-empty mu"><div><b>'+(ep?'Loading episode…':'Episode unavailable')+'</b><p>'+(ep?'Checking your account and preparing the player.':'This episode is not available in the published catalogue.')+'</p></div></div></div>';
    const prev=eps.filter(x=>Number(x.seasonNumber||1)<s||(Number(x.seasonNumber||1)===s&&Number(x.episodeNumber||1)<n)).slice(-1)[0];
    const next=eps.find(x=>Number(x.seasonNumber||1)>s||(Number(x.seasonNumber||1)===s&&Number(x.episodeNumber||1)>n));
    const episodeList=eps.map(x=>{const en=Number(x.episodeNumber||1),sn=Number(x.seasonNumber||1);return '<a class="ph2-episode-row" data-ph2-season="'+sn+'" href="#/watch/'+a.i+'/'+en+'/'+sn+'">'+(x.thumbnail_url?'<img loading="lazy" src="'+safe(x.thumbnail_url)+'" alt="">':'<div></div>')+'<div><h3>'+safe(x.title||('Episode '+en))+'</h3><small>Season '+sn+' · Episode '+en+'</small></div><span class="ph2-episode-action">'+(en===n&&sn===s?'Playing':'Open')+'</span></a>'}).join('');
    return '<div class="ph2-watch ph2-page wt"><div class="ph2-watch-grid"><section>'+player+'<h1 class="ph2-player-title">'+safe(a.t)+' · Season '+s+' Episode '+n+'</h1><p class="ph2-player-subtitle">'+safe(ep&&ep.title||'Episode '+n)+'</p><div class="ph2-actions" style="margin-top:14px">'+(prev?'<a class="btn g" href="#/watch/'+a.i+'/'+Number(prev.episodeNumber||1)+'/'+Number(prev.seasonNumber||1)+'">Previous</a>':'')+(next?'<a class="btn" href="#/watch/'+a.i+'/'+Number(next.episodeNumber||1)+'/'+Number(next.seasonNumber||1)+'">Next episode</a>':'')+'<a class="btn g" href="#/anime/'+a.i+'">Anime details</a>'+(ep?'<button class="btn g" type="button" data-report-video data-anime-id="'+a.i+'" data-episode-id="'+safe(ep.id||'')+'">Report issue</button>':'')+'</div><div class="ph2-meta">'+(a.hindiDub?'<span>Hindi Dub</span>':'')+(a.subtitles?'<span>Subtitles</span>':'')+'</div></section><aside class="ph2-side-panel"><h3>Episode list</h3>'+(seasons.length>1?'<select id="ph2-watch-season" style="width:100%;margin-bottom:10px"><option value="all">All seasons</option>'+seasons.map(sn=>'<option value="'+sn+'">Season '+sn+'</option>').join('')+'</select>':'')+'<div class="ph2-episode-list" id="ph2-watch-list">'+(episodeList||empty('No episodes are available.'))+'</div></aside></div></div>';
  }
  function searchPage(genre){
    return '<div class="ph2-page"><span class="ph2-eyebrow">DISCOVER</span><h1 style="font-size:32px;margin:8px 0">Search anime</h1><p class="ph2-card-meta">Find titles using the live catalogue and available metadata.</p><div class="ph2-search-tools"><input id="q" type="search" placeholder="Search titles..." aria-label="Search anime"><select id="gs"><option value="">All genres</option>'+(G||[]).map(g=>'<option value="'+safe(g)+'" '+(g===genre?'selected':'')+'>'+safe(g)+'</option>').join('')+'</select><select id="ss"><option value="">Any status</option><option>Airing</option><option>Completed</option><option>Upcoming</option></select><select id="ys"><option value="">Any year</option>'+[...new Set(list().map(a=>String(a.y||'')).filter(Boolean))].sort((a,b)=>b.localeCompare(a)).map(y=>'<option>'+safe(y)+'</option>').join('')+'</select><select id="ls"><option value="">Any language</option><option>Hindi Dub</option><option>Subtitles</option>'+[...new Set(list().flatMap(a=>a.languages||[]))].map(l=>'<option>'+safe(l)+'</option>').join('')+'</select><select id="ph2-sort"><option value="recent">Recently added</option><option value="title">Title A–Z</option><option value="rating">Rating</option></select></div><div class="ph2-suggestions" id="ph2-suggestions"></div><div id="res" class="ph2-card-grid"></div></div>';
  }
  function genresPage(){
    const genres=[...new Set((G||[]).filter(Boolean))];
    return '<div class="ph2-page"><span class="ph2-eyebrow">DISCOVER</span><h1 style="font-size:32px;margin:8px 0">Explore by genre</h1><p class="ph2-card-meta">Categories are generated from published anime metadata.</p><div class="ph2-language-grid">'+genres.map(g=>'<a class="ph2-language-card" href="#/search/'+encodeURIComponent(g)+'"><b>'+safe(g)+'</b><small>'+list().filter(a=>(a.genres||[]).includes(g)).length+' titles</small></a>').join('')+'</div></div>';
  }
  function languagesPage(){
    const all=list(),langs=[...new Set(all.flatMap(a=>(a.languages||[]).filter(Boolean)))];
    if(all.some(a=>a.hindiDub))langs.unshift('Hindi Dub');
    if(all.some(a=>a.subtitles))langs.push('Subtitles');
    const unique=[...new Set(langs)];
    return '<div class="ph2-page"><span class="ph2-eyebrow">DISCOVER</span><h1 style="font-size:32px;margin:8px 0">Browse languages</h1><p class="ph2-card-meta">Only audio and subtitle availability recorded in the catalogue is shown.</p><div class="ph2-language-grid">'+(unique.length?unique.map(l=>'<button class="ph2-language-card" type="button" data-ph2-language="'+safe(l)+'"><b>'+safe(l)+'</b><small>Browse available titles</small></button>').join(''):empty('No language metadata has been added yet.'))+'</div></div>';
  }
  V.home=home;
  V.anime=animePage;
  V.watch=watchPage;
  V.search=searchPage;
  V.genres=genresPage;
  V.categories=genresPage;
  V.languages=languagesPage;
  function renderSearch(){
    const q=document.getElementById('q'),g=document.getElementById('gs'),s=document.getElementById('ss'),y=document.getElementById('ys'),l=document.getElementById('ls'),sort=document.getElementById('ph2-sort'),res=document.getElementById('res'),suggest=document.getElementById('ph2-suggestions');
    if(!res)return;
    const term=(q&&q.value||'').trim().toLowerCase(),genre=g&&g.value||'',status=s&&s.value||'',year=y&&y.value||'',lang=l&&l.value||'';
    let rows=list().filter(a=>(!term||(a.t+' '+(a.altTitle||'')+' '+(a.description||'')).toLowerCase().includes(term))&&(!genre||(a.genres||[]).includes(genre))&&(!status||a.s===status)&&(!year||String(a.y)===year)&&(!lang||(lang==='Hindi Dub'?a.hindiDub:lang==='Subtitles'?a.subtitles:(a.languages||[]).includes(lang))));
    if(sort&&sort.value==='title')rows.sort((a,b)=>a.t.localeCompare(b.t));
    else if(sort&&sort.value==='rating')rows.sort((a,b)=>(Number(b.r)||0)-(Number(a.r)||0));
    else rows.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
    res.innerHTML=rows.length?rows.map(card).join(''):empty('No titles match these filters. Try a different search.');
    if(suggest)suggest.innerHTML=term?list().filter(a=>a.t.toLowerCase().includes(term)).slice(0,5).map(a=>'<button class="ph2-pill" type="button" data-ph2-suggest="'+safe(a.t)+'">'+safe(a.t)+'</button>').join(''):'';
  }
  function wireV2(){
    const q=document.getElementById('q');
    if(q){q.oninput=renderSearch;['gs','ss','ys','ls','ph2-sort'].forEach(id=>{const el=document.getElementById(id);if(el)el.onchange=renderSearch});renderSearch()}
    const season=document.getElementById('ph2-season');
    if(season)season.onchange=()=>{document.querySelectorAll('[data-ph2-season]').forEach(row=>row.hidden=season.value!=='all'&&row.dataset.ph2Season!==season.value)};
  }
  const baseWire=window.wire;
  if(typeof baseWire==='function')window.wire=function(){baseWire();wireV2()};
  else document.addEventListener('DOMContentLoaded',wireV2);
  document.addEventListener('click',event=>{
    const scroll=event.target.closest('[data-ph2-scroll]');
    if(scroll){const el=document.getElementById('ph2TrendingWheel');if(el)el.scrollBy({left:scroll.dataset.ph2Scroll==='right'?340:-340,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
    const lang=event.target.closest('[data-ph2-language]');
    if(lang){location.hash='#/search';const target=lang.dataset.ph2Language;requestAnimationFrame(()=>{const select=document.getElementById('ls');if(select){select.value=target;renderSearch()}});return}
    const suggestion=event.target.closest('[data-ph2-suggest]');
    if(suggestion){const input=document.getElementById('q');if(input){input.value=suggestion.dataset.ph2Suggest;renderSearch()}}
  });
  document.addEventListener('input',event=>{if(event.target&&event.target.id==='q')renderSearch()});
  document.addEventListener('change',event=>{
    if(event.target&&event.target.id==='ph2-season'){document.querySelectorAll('#ph2-episode-list [data-ph2-season]').forEach(row=>row.hidden=event.target.value!=='all'&&row.dataset.ph2Season!==event.target.value)}
    if(event.target&&event.target.id==='ph2-watch-season'){document.querySelectorAll('#ph2-watch-list [data-ph2-season]').forEach(row=>row.hidden=event.target.value!=='all'&&row.dataset.ph2Season!==event.target.value)}
    if(event.target&&['gs','ss','ys','ls','ph2-sort'].includes(event.target.id))renderSearch();
  });
  if(typeof window.route==='function'){const baseRoute=window.route;window.route=function(){baseRoute();wireV2()};}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(typeof window.route==='function')window.route();wireV2()});
  else {if(typeof window.route==='function')window.route();wireV2()}
})();
