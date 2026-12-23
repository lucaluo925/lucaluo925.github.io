// The darkroom's own page: what it does, the seven looks, how it works. The tool itself lives at ../#machine.
import { bar, foot, music, OBJ, embed, embedInit, marble, reveal, compare, dragScroll } from '../o/chrome.js?v=46';

const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=x=>document.getElementById(x);
const T=Object.fromEntries(OBJ);
// [look id in the darkroom, year shown, name, note, objects that hand over this look]
const LOOKS=[
 ['1955','1955','Newspaper','A press could only print dots of one ink: 65 dots to the inch, set at 45 degrees.',['tomorrow','flying-car']],
 ['1968','1974','Slide night','Kodachrome 64 slide film in a cardboard mount, the kind families projected on the living room wall.',['television']],
 ['1972','1972','Black and white','Kodak Tri-X 400, the film of news photographers, printed on Ilford Multigrade paper.',['record']],
 ['1977','1977','Instant print','A white frame with a wide bottom edge, and colours from a table measured for Polaroid 669 film.',['instant','walkman']],
 ['1985','1985','VHS tape','A VHS tape kept about 250 lines of detail across the picture and far less for colour, so colours smear sideways.',['console']],
 ['1998','1998','Disposable camera','Kodak Gold 200 printed on Ektacolor Edge paper, with the dark corners of a 30mm plastic lens and an orange date.',['camera']],
 ['2004','2004','Camera phone','A 2004 camera phone saved a picture 640 dots wide as a tightly squeezed JPEG.',['flip-phone']]
];
const SHORT={'1955': 'Dots of one ink.', '1968': 'Kodachrome on the living room wall.', '1972': 'Tri-X, the news photographer\u2019s film.', '1977': 'A white frame with a wide bottom edge.', '1985': 'Colours that smear sideways.', '1998': 'Dark corners and an orange date.', '2004': 'A picture 640 dots wide.'};
const NOTES=[
 ['spektrafilm by Andrea Volpato. Film and paper profiles published under CC BY-SA 4.0','https://github.com/andreavolpato/spektrafilm'],
 ['SpektraLab, which traced the black and white films and Multigrade paper from the makers’ data sheets','https://github.com/JamesQiu2005/SpektraLab'],
 ['RawTherapee Film Simulation Collection by Pat David, Pavlov Dmitry and Michael Ezra, from the hald-clut repository','https://github.com/cedeber/hald-clut'],
 ['ntsc-rs by valadaptive, for the tape bandwidths and noise levels','https://github.com/valadaptive/ntsc-rs'],
 ['LibRaw, run in the page through the LibRaw-Wasm build by Youssef Bouane','https://github.com/ybouane/LibRaw-Wasm'],
 ['ITU-T T.81 (the JPEG standard), Annex K example tables','https://www.w3.org/Graphics/JPEG/itu-t81.pdf']
];
const sup=n=>`<sup><a href="#n${n}" aria-label="Note ${n}">${n}</a></sup>`;
const ba=(k,label,cls='')=>`<div class="ba ${cls}" style="--x:50%"><img src="img/${k}-after.webp" alt="The Moonliner rocket with the ${esc(label)} look"><img class="b" src="img/${k}-before.webp" alt="The same photo before">
  <span class="tg t">Before</span><span class="tg n">${esc(label)}</span><div class="bar"><b>&harr;</b></div><input type="range" min="0" max="100" value="50" aria-label="Compare the photo before and after the ${esc(label)} look"></div>`;

document.body.insertAdjacentHTML('afterbegin',`
<canvas id="bg" aria-hidden="true"></canvas>
${bar('../',{here:'darkroom'})}
<main>
<nav class="lnav" aria-label="On this page"><b>Darkroom</b><a href="#looks">The looks</a><a href="#src">Sources</a><a class="lbuy" href="../#machine">Open the darkroom</a></nav>
<section class="hero">
  ${ba('hero','1998','hero-ba')}
  <div class="ht">
    <div class="pname">The darkroom</div>
    <h1>Seven years. One photo.</h1>
  </div>
  <div class="hero-buy"><span>Free, in your browser</span><a class="cta big" href="../#machine">Open the darkroom</a></div>
</section>

<section class="looks" id="looks" aria-labelledby="hLooks">
  <div class="kh"><h2 id="hLooks">Pick a year.</h2></div>
  <div class="krow" id="krow">${LOOKS.map(l=>`<article class="kcard" id="look-${l[0]}"><small>${l[1]}</small><b>${esc(l[2])}</b><span>${esc(SHORT[l[0]])}</span>
    <img src="img/${l[0]}-after.webp" alt="The Moonliner rocket with the ${l[1]} ${esc(l[2])} look" loading="lazy">
    <div class="kmore" id="km${l[0]}"><p>${esc(l[3])}</p><p class="sub">Seen on ${l[4].map(o=>`<a href="../o/${o}/">${esc(T[o])}</a>`).join(' and ')}</p><a href="../#machine/${l[0]}">Open this look ›</a></div>
    <button type="button" class="kplus" aria-expanded="false" aria-controls="km${l[0]}" aria-label="More about ${esc(l[2])}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg></button></article>`).join('')}
    <a class="kcard own" href="../#machine"><small>You</small><b>Your own photo</b><span>Drop in a photo or a RAW file and try every year on it.</span><span class="big" aria-hidden="true">+</span></a></div>
  <div class="kpad"><button type="button" id="kPrev" aria-label="Previous">&#8249;</button><button type="button" id="kNext" aria-label="Next">&#8250;</button></div>
  <p class="lnote">The same photo in every card. Each look starts from published numbers for the film, tape or press of its time.${sup(1)}</p>
</section>

<details id="src"><summary>Sources and picture credits</summary>
  <h3>Notes</h3><ol>${NOTES.map((n,k)=>`<li id="n${k+1}"><a href="${esc(n[1])}">${esc(n[0])}</a></li>`).join('')}</ol>
  <p>The VHS look uses figures from ntsc-rs.${sup(4)} The instant prints use colour tables from the RawTherapee collection.${sup(3)} The camera phone look uses the JPEG example tables.${sup(6)} Our calculation is a simplified version written for this site, so results are close to the projects named here but not identical.</p>
  <h3>Pictures</h3><ul><li>Moonliner. HarshLight, <a href="https://commons.wikimedia.org/wiki/File:Moonliner_(7492778336).jpg">CC BY 2.0</a>. Shown before and after each look, which this site applied.</li></ul>
  <p>Film, paper and product names belong to their owners and describe what each look is based on. This site is not affiliated with or endorsed by any company named.</p>
</details>
</main>
${foot('../')}
<audio id="track" src="../rach2-adagio.mp3" loop preload="none"></audio>`);

if(embed) embedInit('../',document.title); else music($('track'));   /* tell the shell we are ready before the heavier drawing below */
marble($('bg'),11);
document.querySelectorAll('.ba').forEach(compare);
{ const kr=$('krow'); dragScroll(kr); const st=()=>Math.min(kr.clientWidth*.8,392*2); $('kPrev').onclick=()=>kr.scrollBy({left:-st()}); $('kNext').onclick=()=>kr.scrollBy({left:st()});
  kr.addEventListener('click',e=>{ const b=e.target.closest('.kplus'); if(!b) return; const on=b.parentNode.classList.toggle('open'); b.setAttribute('aria-expanded',on); }); }

// the hero slider sweeps once by itself, unless the reader moves it first
const hb=document.querySelector('.hero-ba');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/[?&]still\b/.test(location.search)){
  const t0=performance.now()+600; const step=now=>{ if(hb.classList.contains('held')) return; const t=(now-t0)/2600; if(t<0){ requestAnimationFrame(step); return; }
    const x=t>=1?50:50+Math.sin(t*Math.PI*2)*38; hb.style.setProperty('--x',x+'%'); hb.querySelector('input').value=x; if(t<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const prog=$('prog'); addEventListener('scroll',()=>{ const H=document.documentElement.scrollHeight-innerHeight; prog.style.transform='scaleX('+(scrollY/Math.max(1,H)).toFixed(4)+')'; },{passive:true});
reveal([['.hero .ht>*',80],['.hero-ba'],['.looks .kh'],['.kcard',70]]);
