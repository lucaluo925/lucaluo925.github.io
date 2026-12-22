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

// music that carries on from page to page; extra(on) lets a page add its own sound
export function music(track,extra){
  let playing=false; const btn=document.getElementById('mus'), MK='ta-music';
  const set=on=>{ playing=on; btn.setAttribute('aria-pressed',on); if(on) track.play().catch(()=>{}); else track.pause(); extra&&extra(on); };
  btn.onclick=()=>set(!playing);
  const save=()=>{ try{ sessionStorage.setItem(MK,JSON.stringify({on:!track.paused,t:track.currentTime||0})); }catch(e){} };
  addEventListener('pagehide',save); track.addEventListener('play',save); track.addEventListener('pause',save);
  let st=null; try{ st=JSON.parse(sessionStorage.getItem(MK)||'null'); }catch(e){}
  if(st&&st.on){ track.preload='auto'; const seek=()=>{ try{ track.currentTime=st.t||0; }catch(e){} }; if(track.readyState>=1) seek(); else track.addEventListener('loadedmetadata',seek,{once:true});
    track.play().then(()=>{ track.pause(); set(true); }).catch(()=>{ btn.classList.add('wait');
      const go=()=>{ btn.classList.remove('wait'); if(!playing) set(true); ['pointerdown','keydown','touchstart'].forEach(e=>removeEventListener(e,go,true)); };
      ['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,go,true)); }); }
  return {set,get on(){ return playing; }};
}
