// The darkroom's own page: what it does, the seven looks, how it works. The tool itself lives at ../#machine.
import { bar, foot, music, OBJ, embed, embedInit, marble, reveal } from '../o/chrome.js?v=15';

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
<section class="hero">
  <div class="ht">
    <div class="eyebrow">Then, Again &middot; The darkroom</div>
    <h1>Seven years.<br>One photo.</h1>
    <p>Put any photo through the film, tape or print of the year it came from.</p>
    <div class="row"><a class="cta big" href="../#machine"><i aria-hidden="true"></i>Open the darkroom</a><a class="btn ghost" href="#looks">See the looks</a></div>
    <p class="fine">Free. Runs in your browser. Your photo never leaves your device.</p>
  </div>
  ${ba('hero','1998','hero-ba')}
</section>

<section class="looks" id="looks" aria-labelledby="hLooks">
  <div class="sh"><div class="eyebrow">The looks</div><h2 id="hLooks">Pick a year</h2><p>The same photo in every card. Each look starts from published numbers for the film, tape or press of its time.${sup(1)}</p></div>
  <div class="grid">${LOOKS.map(l=>`<article class="look" id="look-${l[0]}">
    <div class="pic"><img class="a" src="img/${l[0]}-after.webp" alt="The Moonliner rocket with the ${l[1]} ${esc(l[2])} look" loading="lazy"><img class="b" src="img/${l[0]}-before.webp" alt="" loading="lazy">
      <button type="button" class="peek" aria-pressed="false">Before</button></div>
    <div class="lt"><span class="yr">${l[1]}</span><h3>${esc(l[2])}</h3><p>${esc(l[3])}</p>
      <p class="seen">Seen on ${l[4].map(o=>`<a href="../o/${o}/">${esc(T[o])}</a>`).join(' and ')}</p>
      <a class="go" href="../#machine/${l[0]}">Open this look</a></div>
  </article>`).join('')}
    <a class="look own" href="../#machine"><span class="plus" aria-hidden="true">+</span><span class="lt"><span class="yr">You</span><h3>Your own photo</h3><p>Open the darkroom, drop in a photo or a RAW file, and try every year on it.</p><span class="go">Open the darkroom</span></span></a></div>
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

marble($('bg'),11);
if(embed) embedInit('../',document.title); else music($('track'));
document.querySelectorAll('.ba').forEach(b=>{ const i=b.querySelector('input'); i.addEventListener('input',()=>{ b.style.setProperty('--x',i.value+'%'); b.classList.add('held'); }); });
document.querySelectorAll('.peek').forEach(p=>p.addEventListener('click',()=>{ const on=p.getAttribute('aria-pressed')!=='true'; p.setAttribute('aria-pressed',on); p.closest('.look').classList.toggle('before',on); }));

// the hero slider sweeps once by itself, unless the reader moves it first
const hb=document.querySelector('.hero-ba');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/[?&]still\b/.test(location.search)){
  const t0=performance.now()+600; const step=now=>{ if(hb.classList.contains('held')) return; const t=(now-t0)/2600; if(t<0){ requestAnimationFrame(step); return; }
    const x=t>=1?50:50+Math.sin(t*Math.PI*2)*38; hb.style.setProperty('--x',x+'%'); hb.querySelector('input').value=x; if(t<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const prog=$('prog'); addEventListener('scroll',()=>{ const H=document.documentElement.scrollHeight-innerHeight; prog.style.transform='scaleX('+(scrollY/Math.max(1,H)).toFixed(4)+')'; },{passive:true});
reveal([['.hero .ht>*',80],['.hero-ba'],['.looks .sh>*',80],['.look',70]]);
