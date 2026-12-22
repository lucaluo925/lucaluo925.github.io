// The top bar and the footer, shared by the object pages and the darkroom page.
// base: path from the page to then-again/ (e.g. '../../' or '../').
export const OBJ=[['console','The box under the TV'],['camera','The date in the corner'],['tomorrow','Tomorrow, rebuilt'],['television','Already looking back'],['flying-car','The car that never came'],['record','The record that came back'],['instant','One button, one photo'],['flip-phone','The phone that snapped shut'],['walkman','Music you carry']];
const MUS='<svg viewBox="0 0 20 20"><path d="M8 15V5l8-2v10"/><circle cx="6" cy="15" r="2"/><circle cx="14" cy="13" r="2"/></svg>';

export function bar(base,{cta,here,dark}={}){
  const nav=[['objects','Objects',base+'#shelf'],['darkroom','Darkroom',base+'darkroom/'],['timeline','Timeline',base+'#timeline'],['credits','Credits',base+'#sources']];
  return `<header class="topbar${dark?' dark':''}" id="bar">
  <a class="brand" href="${base}#shelf" aria-label="Then, Again, all objects">Then,&nbsp;<b>Again</b></a>
  <nav class="bnav" aria-label="Site">${nav.map(n=>`<a href="${n[2]}"${n[0]===here?' aria-current="page"':''}>${n[1]}</a>`).join('')}</nav>
  <div class="bact">
    <button class="bic" id="mus" type="button" aria-pressed="false" aria-label="Music: Rachmaninoff, Piano Concerto No. 2, second movement" title="Music">${MUS}</button>
    <a class="cta" href="${cta||base+'#machine'}"><i aria-hidden="true"></i><span class="l">Open the darkroom</span><span class="s">Darkroom</span></a>
  </div>
  <div class="prog" id="prog"></div>
</header>`;
}

export function foot(base){
  return `<footer class="site" id="site">
  <div class="ft-top">
    <div><a class="ft-brand" href="${base}#shelf">Then,&nbsp;<b>Again</b></a>
      <p>Nine objects that were sold twice, and a darkroom that puts your own photos through their years.</p></div>
    <a class="cta big" href="${base}#machine"><i aria-hidden="true"></i>Open the darkroom</a>
  </div>
  <div class="ft-cols">
    <div><h4>Objects</h4><ul>${OBJ.map(o=>`<li><a href="${base}o/${o[0]}/">${o[1]}</a></li>`).join('')}</ul></div>
    <div><h4>Darkroom</h4><ul><li><a href="${base}#machine">Open the darkroom</a></li><li><a href="${base}darkroom/#looks">All seven looks</a></li><li><a href="${base}darkroom/#how">How it works</a></li></ul></div>
    <div><h4>Site</h4><ul><li><a href="${base}#timeline">Timeline</a></li><li><a href="${base}#sources">Credits</a></li><li><a href="${base}../then-again.html">About this project</a></li></ul></div>
  </div>
  <div class="ft-bot"><span>&copy; 2026 Haoyuan Luo. Design, code and text.</span><span>Product and company names belong to their owners. This site is not affiliated with or endorsed by any company named.</span></div>
</footer>`;
}

// music that carries on from page to page; extra(on) lets a page add its own sound.
// It never starts from the top and jumps: the position is set first, then it plays, then it fades in.
export const VOL=.75;
export function fade(track,to,ms){ const from=track.volume, t0=performance.now(); clearInterval(track._f);
  track._f=setInterval(()=>{ const k=Math.min(1,(performance.now()-t0)/ms); track.volume=from+(to-from)*k; if(k>=1) clearInterval(track._f); },16); }
export function music(track,extra){
  let playing=false; const btn=document.getElementById('mus'), MK='ta-music';
  const start=()=>{ track.volume=0; return track.play().then(()=>{ playing=true; btn.setAttribute('aria-pressed','true'); extra&&extra(true); fade(track,VOL,450); }); };
  const set=on=>{ if(on){ start().catch(()=>{}); } else { playing=false; btn.setAttribute('aria-pressed','false'); track.pause(); extra&&extra(false); } };
  btn.onclick=()=>set(!playing);
  const save=()=>{ try{ sessionStorage.setItem(MK,JSON.stringify({on:playing,t:track.currentTime||0,ts:Date.now()})); }catch(e){} };
  addEventListener('pagehide',save); track.addEventListener('play',save); track.addEventListener('pause',save);
  // leaving for another page of the site: let the sound dip instead of cutting
  addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[href]'); if(!a||!playing||a.target==='_blank'||a.origin!==location.origin||(a.pathname===location.pathname&&a.hash)) return; fade(track,0,140); },true);
  addEventListener('pageshow',e=>{ if(e.persisted&&playing) fade(track,VOL,300); });
  let st=null; try{ st=JSON.parse(sessionStorage.getItem(MK)||'null'); }catch(e){}
  if(st&&st.on){ track.preload='auto'; const gap=st.ts?Math.min(4,Math.max(0,(Date.now()-st.ts)/1000)):0;
    const ready=()=>{ try{ const d=track.duration||0, t=(st.t||0)+gap; track.currentTime=d?t%d:t; }catch(e){}
      start().catch(()=>{ btn.classList.add('wait');
        const go=()=>{ btn.classList.remove('wait'); if(!playing) set(true); ['pointerdown','keydown','touchstart'].forEach(e=>removeEventListener(e,go,true)); };
        ['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,go,true)); }); };
    if(track.readyState>=1) ready(); else { track.addEventListener('loadedmetadata',ready,{once:true}); track.load(); } }
  return {set,get on(){ return playing; }};
}

// Inside the main page's frame: no own bar or music, and links are handed to the main page so nothing reloads.
export const embed=/[?&]embed\b/.test(location.search)&&parent!==window;
export function embedInit(base,title,onMusic){
  document.documentElement.classList.add('embed');
  const root=new URL(base,location.href).pathname, say=m=>parent.postMessage(m,location.origin);
  addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[href]'); if(!a||e.metaKey||e.ctrlKey||e.defaultPrevented) return; const u=new URL(a.href,location.href);
    if(u.origin!==location.origin){ a.target='_blank'; a.rel='noopener'; return; }
    if(u.pathname===location.pathname&&u.hash) return;                       // an anchor on this page
    e.preventDefault(); if(!u.pathname.startsWith(root)){ top.location.href=u.href; return; }
    const rest=u.pathname.slice(root.length), m=/^o\/([\w-]+)\/?(index\.html)?$/.exec(rest); let hash;
    if(m) hash='o/'+m[1]; else if(/^darkroom\/?(index\.html)?$/.test(rest)) hash='darkroom'+(u.hash?'/'+u.hash.slice(1):''); else if(rest===''||rest==='index.html') hash=u.hash.slice(1)||'shelf'; else { top.location.href=u.href; return; }
    say({ta:'go',hash}); },true);
  addEventListener('message',e=>{ if(e.origin!==location.origin||e.source!==parent) return; const d=e.data||{}; if(d.ta==='musicState'&&onMusic) onMusic(!!d.on); });
  const ready=()=>say({ta:'ready',title}); if(document.readyState==='complete') ready(); else addEventListener('load',ready);
  return {music:on=>say({ta:'music',on})};
}
