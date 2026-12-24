// The top bar and the footer, shared by the object pages and the darkroom page.
// base: path from the page to then-again/ (e.g. '../../' or '../').
export const OBJ=[['console','The box under the TV'],['camera','The date in the corner'],['tomorrow','Tomorrow, rebuilt'],['television','Already looking back'],['flying-car','The car that never came'],['record','The record that came back'],['instant','One button, one photo'],['flip-phone','The phone that snapped shut'],['walkman','Music you carry']];
const MUS='<svg viewBox="0 0 20 20"><path d="M8 15V5l8-2v10"/><circle cx="6" cy="15" r="2"/><circle cx="14" cy="13" r="2"/></svg>';

export function bar(base,{cta,here,dark,crumb}={}){
  const nav=[['objects','Objects',base+'#shelf'],['darkroom','Darkroom',base+'darkroom/'],['timeline','Timeline',base+'#timeline'],['about','About',base+'#sources']];
  return `<header class="topbar${dark?' dark':''}" id="bar"><div class="tb">
  <a class="brand" href="${base}#shelf" aria-label="Then, Again, all objects">Then,&nbsp;<b>Again</b></a>
  <span class="crumbt" id="crumbt">${crumb||''}</span>
  <nav class="bnav" aria-label="Site">${nav.map(n=>`<a href="${n[2]}"${n[0]===here?' aria-current="page"':''}>${n[1]}</a>`).join('')}</nav>
  <button class="bic" id="mus" type="button" aria-pressed="false" aria-label="Music: Rachmaninoff, Piano Concerto No. 2, second movement" title="Music">${MUS}</button>
  <a class="cta" href="${cta||base+'#machine'}"><span class="l">Open the darkroom</span><span class="s">Darkroom</span></a>
  </div><div class="prog" id="prog"></div>
</header>`;
}

export function foot(base){
  return `<footer class="site" id="site"><span>Copyright &copy; 2026 Haoyuan Luo. Design, code and text.</span><a href="${base}#sources">About</a></footer>`;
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
export function embedInit(base,title,onMusic,cta){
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
  const ready=()=>say({ta:'ready',title,cta}); if(document.readyState==='complete') ready(); else addEventListener('load',ready);
  return {music:on=>say({ta:'music',on})};
}

// the marbled ground of the home page, for any page: draws into a fixed canvas and redraws on resize
export function marble(c,seed=7){
  const draw=()=>{ const W=c.width=innerWidth, H=c.height=innerHeight, x=c.getContext('2d');
    const w=220,h=Math.max(60,Math.round(w*H/W)), o=document.createElement('canvas'); o.width=w;o.height=h;
    const ox=o.getContext('2d'), im=ox.createImageData(w,h);
    let s=seed; const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    const G=Array.from({length:4096},rnd), g=(i,j)=>G[((i*73)^(j*151))&4095], sm=t=>t*t*(3-2*t);
    const n2=(u,v)=>{const i=Math.floor(u),j=Math.floor(v),fu=sm(u-i),fv=sm(v-j); return (g(i,j)*(1-fu)+g(i+1,j)*fu)*(1-fv)+(g(i,j+1)*(1-fu)+g(i+1,j+1)*fu)*fv;};
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){ const u=i/26,v=j/26, q=n2(u,v)*2.2;
      const f=.5*n2(u+q,v+q)+.27*n2(u*2.3+q,v*2.3)+.15*n2(u*5,v*5)+.08*n2(u*11,v*11);
      let val=206+(f-.5)*90; const vein=Math.abs(f-.5); if(vein<.022) val-=70*(1-vein/.022); if(f<.36) val-=(0.36-f)*520;
      val=Math.max(70,Math.min(248,val)); const k=(j*w+i)*4; im.data[k]=val;im.data[k+1]=val+1;im.data[k+2]=val+4;im.data[k+3]=255; }
    ox.putImageData(im,0,0); x.imageSmoothingQuality='high'; x.drawImage(o,0,0,W,H);
    x.fillStyle='rgba(236,238,242,.68)'; x.fillRect(0,0,W,H); };
  draw(); let t=0; addEventListener('resize',()=>{ clearTimeout(t); t=setTimeout(draw,180); });
}

// Apple-style entrance: things rise and fade in once, as they come into view. sel: list of [selector, stagger ms].
export function reveal(groups){
  const off=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still\b/.test(location.search)||!('IntersectionObserver' in window);
  const els=[]; groups.forEach(([sel,stag])=>document.querySelectorAll(sel).forEach((el,i)=>{ el.classList.add('rv'); if(stag) el.style.transitionDelay=Math.min(i*stag,480)+'ms'; els.push(el); }));
  if(off){ els.forEach(e=>e.classList.add('in')); return; }
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{threshold:.01});
  els.forEach(e=>io.observe(e));
}

/* Before/after picture. No handle: you drag the picture itself. A drag only starts after a clear sideways move, so a tap or an up-down scroll over it changes nothing. Arrow keys still work through the hidden range input. */
export function compare(b){
  const inp=b.querySelector('input'); let pct=50, st=null;
  const set=v=>{ pct=Math.max(0,Math.min(100,v)); b.style.setProperty('--x',pct.toFixed(2)+'%'); if(inp) inp.value=Math.round(pct); b.classList.add('held'); };
  if(inp) inp.addEventListener('input',()=>set(+inp.value));
  const end=()=>{ st=null; b.classList.remove('drag'); };
  b.addEventListener('pointerdown',e=>{ if(e.button) return; const cur=parseFloat(b.style.getPropertyValue('--x')); if(!isNaN(cur)) pct=cur; st={x:e.clientX,y:e.clientY,p:pct,on:false,id:e.pointerId}; });
  b.addEventListener('pointermove',e=>{ if(!st||e.pointerId!==st.id) return; const dx=e.clientX-st.x, dy=e.clientY-st.y;
    if(!st.on){ if(Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){ st=null; return; } if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy)*1.5) return;
      st.on=true; st.x=e.clientX; try{ b.setPointerCapture(e.pointerId); }catch(_){} b.classList.add('drag'); }
    set(st.p+(e.clientX-st.x)/Math.max(1,b.clientWidth)*100); });
  b.addEventListener('pointerup',end); b.addEventListener('pointercancel',end); b.addEventListener('dragstart',e=>e.preventDefault());
}

export function dragScroll(el){   /* a row you can pull sideways with the mouse as well as a finger; a pull never counts as a click on what is under it */
  let st=null, moved=false;
  el.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'||e.button) return; st={x:e.clientX,l:el.scrollLeft,id:e.pointerId}; moved=false; });
  el.addEventListener('pointermove',e=>{ if(!st||e.pointerId!==st.id) return; const dx=e.clientX-st.x; if(!moved){ if(Math.abs(dx)<8) return; moved=true; el.classList.add('pull'); try{ el.setPointerCapture(e.pointerId); }catch(_){} } el.scrollLeft=st.l-dx; });
  const end=()=>{ if(!st) return; st=null; el.classList.remove('pull'); };
  el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end);
  el.addEventListener('click',e=>{ if(moved){ e.preventDefault(); e.stopPropagation(); moved=false; } },true);
  el.addEventListener('dragstart',e=>e.preventDefault());
}
