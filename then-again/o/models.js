// Objects drawn in code for the object pages. None of them copies a real product's branding.
// Each builder returns { group, pose(p), tick(dt, playing), view } where p is the hero's scroll progress (0..1).
import * as THREE from '../lib/three/three.module.min.js';

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const ramp=(p,a,b)=>clamp((p-a)/(b-a));
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function rrPath(path,w,h,r,cx=0,cy=0){ const x=cx-w/2,y=cy-h/2;
  path.moveTo(x+r,y); path.lineTo(x+w-r,y); path.quadraticCurveTo(x+w,y,x+w,y+r); path.lineTo(x+w,y+h-r); path.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  path.lineTo(x+r,y+h); path.quadraticCurveTo(x,y+h,x,y+h-r); path.lineTo(x,y+r); path.quadraticCurveTo(x,y,x+r,y); return path; }
export function hole(w,h,r,cx=0,cy=0){ return rrPath(new THREE.Path(),w,h,r,cx,cy); }
export function rbox(w,h,d,r=.08,bev=.04,holes){
  const s=rrPath(new THREE.Shape(),w-bev*2,h-bev*2,Math.max(.01,r-bev)); if(holes) (Array.isArray(holes)?holes:[holes]).forEach(h=>s.holes.push(h));
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-bev*2),bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:5,curveSegments:14});
  g.translate(0,0,-(d-bev*2)/2); g.computeVertexNormals(); return g; }
export function tex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; t.userData.ctx=x; t.userData.canvas=c; return t; }
export function envFor(renderer){
  const sc=new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.BoxGeometry(20,20,20),new THREE.MeshBasicMaterial({color:0x8a8f99,side:THREE.BackSide})));
  const panel=(x,y,z,w,h,c)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c})); m.position.set(x,y,z); m.lookAt(0,0,0); sc.add(m); };
  panel(0,9,0,12,6,0xffffff); panel(-9,2,4,5,9,0xf2f4ff); panel(9,1,-3,4,8,0xd8e0ff); panel(0,-2,9.5,10,3,0xf4f6fa);
  const pm=new THREE.PMREMGenerator(renderer); const rt=pm.fromScene(sc,.03); pm.dispose(); return rt.texture; }

const M={
  blue:()=>new THREE.MeshPhysicalMaterial({color:0x1d44c9,roughness:.42,metalness:.05,clearcoat:.8,clearcoatRoughness:.25}),
  silver:()=>new THREE.MeshStandardMaterial({color:0xc9ced6,roughness:.28,metalness:.9}),
  dark:()=>new THREE.MeshStandardMaterial({color:0x14171c,roughness:.6,metalness:.2}),
  black:()=>new THREE.MeshPhysicalMaterial({color:0x0c0d10,roughness:.3,clearcoat:.7}),
  orange:()=>new THREE.MeshPhysicalMaterial({color:0xff5b14,roughness:.35,clearcoat:.6}),
  cream:()=>new THREE.MeshPhysicalMaterial({color:0xefeadf,roughness:.5,clearcoat:.3}),
};

/* ---------- cassette player ---------- */
function walkman(){
  const g=new THREE.Group(), blue=M.blue(), silver=M.silver(), dark=M.dark();
  const well=hole(2.5,4.02,.06,-.32,-.06);
  g.add(new THREE.Mesh(rbox(3.5,5,1.05,.16,.06,well),blue));
  const back=new THREE.Mesh(rbox(3.3,4.8,.12,.12,.03),blue); back.position.z=-.46; g.add(back);
  const side=new THREE.Mesh(rbox(.78,5.04,1.09,.1,.04),silver); side.position.x=1.38; g.add(side);
  const keys=['stop','rew','ff','play'].map((n,i)=>{ const k=new THREE.Mesh(rbox(.24,.32,.62,.05,.02),silver); k.position.set(.95+i*.21,2.62,0); g.add(k); return k; });
  const talk=new THREE.Mesh(rbox(.36,.18,.32,.06,.03),M.orange()); talk.position.set(-.55,2.56,.08); g.add(talk);
  [-1.35,-1.0].forEach(x=>{ const j=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.08,20),silver); j.position.set(x,2.54,.05); g.add(j);
    const h=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.09,16),dark); h.position.set(x,2.56,.05); g.add(h); });
  [.6,-.1].forEach(y=>{ const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.12,36),new THREE.MeshStandardMaterial({color:0x7c838f,roughness:.4,metalness:.85,flatShading:true})); w.rotation.z=Math.PI/2; w.position.set(1.8,y,0); g.add(w); });
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(2.6,4.1),new THREE.MeshStandardMaterial({color:0x0b0d12,roughness:.9})); floor.position.set(-.32,-.06,-.2); g.add(floor);
  const hinge=new THREE.Group(); hinge.position.set(-1.66,-.06,.56); g.add(hinge);
  const lid=new THREE.Mesh(rbox(2.68,4.3,.12,.1,.03,hole(.95,2.35,.12,0,.05)),blue); lid.position.x=1.34; hinge.add(lid);
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(.98,2.38),new THREE.MeshPhysicalMaterial({color:0x223344,roughness:.05,transparent:true,opacity:.22,clearcoat:1})); glass.position.set(1.34,.05,0); hinge.add(glass);
  const decal=new THREE.Mesh(new THREE.PlaneGeometry(2.4,4.1),new THREE.MeshStandardMaterial({transparent:true,roughness:.5,map:tex(512,876,(x,w,h)=>{
    x.fillStyle='#e9edf5'; x.font='800 54px Syne, Arial Black, sans-serif'; x.textAlign='center'; x.fillText('STEREO',w/2,110);
    x.strokeStyle='#e9edf5'; x.lineWidth=6; x.beginPath(); x.moveTo(w*.79,h*.62); x.lineTo(w*.79,h*.46); x.moveTo(w*.74,h*.51); x.lineTo(w*.79,h*.46); x.lineTo(w*.84,h*.51); x.stroke();
    x.font='500 26px "IBM Plex Mono", monospace'; x.fillText('CASSETTE PLAYER  ·  1979',w/2,h-60); })}));
  decal.position.set(1.34,0,.065); hinge.add(decal);
  const bezel=new THREE.Mesh(rbox(1.17,2.57,.07,.16,.025,hole(.93,2.33,.11)),silver); bezel.position.set(1.34,.05,.06); hinge.add(bezel);
  [[-1.16,1.96],[1.16,1.96],[-1.16,-1.96],[1.16,-1.96]].forEach(([x,y])=>{ const sc=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.03,20),silver); sc.rotation.x=Math.PI/2; sc.position.set(1.34+x,y,.065); hinge.add(sc);
    const sl=new THREE.Mesh(new THREE.BoxGeometry(.085,.014,.012),dark); sl.position.set(1.34+x,y,.082); sl.rotation.z=.6+x; hinge.add(sl); });
  const seam=new THREE.Mesh(new THREE.BoxGeometry(.025,4.92,1.075),dark); seam.position.x=.985; g.add(seam);
  for(let i=0;i<7;i++){ const gr=new THREE.Mesh(rbox(.5,.05,.03,.02,.008),dark); gr.position.set(1.4,-1.95+i*.13,.545); g.add(gr); }
  const play=new THREE.Mesh(rbox(.5,.5,.05,.25,.015),silver); play.position.set(1.4,1.55,.55); g.add(play);
  const tri=new THREE.Shape(); tri.moveTo(-.07,-.1); tri.lineTo(.11,0); tri.lineTo(-.07,.1); tri.closePath();
  const pt2=new THREE.Mesh(new THREE.ShapeGeometry(tri),dark); pt2.position.set(1.4,1.55,.578); g.add(pt2);
  const tape=new THREE.Group(); g.add(tape);
  tape.add(new THREE.Mesh(rbox(2.42,3.9,.46,.08,.03),new THREE.MeshPhysicalMaterial({color:0x2a2d36,roughness:.2,transparent:true,opacity:.92,clearcoat:.6})));
  const label=new THREE.Mesh(new THREE.PlaneGeometry(2.2,3.6),new THREE.MeshStandardMaterial({roughness:.8,map:tex(440,720,(x,w,h)=>{
    x.fillStyle='#efe6cf'; x.fillRect(0,0,w,h); x.fillStyle='#ff5b14'; x.fillRect(0,0,70,h); x.fillStyle='#1438d6'; x.fillRect(70,0,26,h);
    x.fillStyle='#0d1020'; x.fillRect(150,200,240,320);
    x.save(); x.translate(w-40,h/2); x.rotate(Math.PI/2); x.font='800 44px Syne, Arial Black, sans-serif'; x.textAlign='center'; x.fillText('SIDE A',0,0); x.restore();
    x.save(); x.translate(122,h/2); x.rotate(Math.PI/2); x.font='italic 34px Georgia, serif'; x.textAlign='center'; x.fillText('for the flight  ·  summer 79',0,0); x.restore(); })}));
  label.position.z=.235; tape.add(label);
  const reels=[],packs=[];
  [-.78,.78].forEach(y=>{ const r=new THREE.Group(); r.position.set(.25,y,.25);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.1,6),new THREE.MeshStandardMaterial({color:0xf3f0e6,roughness:.5})); hub.rotation.x=Math.PI/2; r.add(hub);
    for(let i=0;i<6;i++){ const t=new THREE.Mesh(new THREE.BoxGeometry(.05,.12,.12),dark); const a=i/6*Math.PI*2; t.position.set(Math.cos(a)*.12,Math.sin(a)*.12,0); t.rotation.z=a; r.add(t); }
    const pack=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.06,48),new THREE.MeshStandardMaterial({color:0x3a2416,roughness:.55})); pack.rotation.x=Math.PI/2; pack.position.z=-.04; r.add(pack);
    tape.add(r); reels.push(r); packs.push(pack); });
  const clip=new THREE.Mesh(rbox(1.2,3.2,.08,.12,.02),silver); clip.position.set(-.2,.2,-.6); g.add(clip);
  let lidV=0,tapeV=0,spin=0,wound=0,P=0;
  return { group:g, view:{z:22,scale:.86},
    steps:[.1,.32,.62,.82],
    pose(p){ P=p; g.rotation.set(.12-p*.1,-.55+p*.95,.04); },
    tick(dt,playing,still){ const p=P, open=ease(ramp(p,.1,.3)), seat=ease(ramp(p,.32,.58)), shut=ease(ramp(p,.62,.78));
      const k=still?1:.16; lidV+=(open*(1-shut)-lidV)*k; tapeV+=(seat-tapeV)*k;
      hinge.rotation.y=-lidV*1.95; const a=1-tapeV; tape.position.set(-.32+a*3.6,a*1.2,.2+a*2.2); tape.rotation.set(-a*.35,-a*.9,-a*.25);
      const want=(p>.82||playing)?(playing?.09:.05):0; spin+=(want-spin)*.05; wound+=spin;
      reels[0].rotation.z+=spin; reels[1].rotation.z+=spin*.8; const tw=(Math.sin(wound*.004)+1)/2; packs[0].scale.setScalar(.6+.4*tw); packs[1].scale.setScalar(1-.4*tw);
      keys[3].position.y=2.62-(playing?.07:0); talk.material.emissive.setHex(playing?0x441100:0); } };
}

/* ---------- turntable ---------- */
function record(){
  const g=new THREE.Group(), silver=M.silver();
  const wood=new THREE.MeshStandardMaterial({color:0x2b2f38,roughness:.35,metalness:.6});
  const plinth=new THREE.Mesh(rbox(6.2,4.8,.7,.28,.07),wood); plinth.rotation.x=-Math.PI/2; g.add(plinth);
  const top=new THREE.Mesh(rbox(6.02,4.62,.05,.22,.02),silver); top.rotation.x=-Math.PI/2; top.position.y=.365; g.add(top);
  const rubber=new THREE.MeshStandardMaterial({color:0x0c0d10,roughness:.85}), chromeR=new THREE.MeshStandardMaterial({color:0xd8dce3,roughness:.16,metalness:1});
  [[-2.6,-1.9],[2.6,-1.9],[-2.6,1.9],[2.6,1.9]].forEach(([x,z])=>{ const f=new THREE.Mesh(new THREE.CylinderGeometry(.34,.3,.22,32),rubber); f.position.set(x,-.44,z); g.add(f); const r=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.05,32),chromeR); r.position.set(x,-.35,z); g.add(r); });
  const rest=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.5,16),chromeR); rest.position.set(1.55,.62,.35); g.add(rest);
  const cradle=new THREE.Mesh(rbox(.3,.12,.16,.05,.02),rubber); cradle.position.set(1.55,.88,.35); g.add(cradle);
  const slot=new THREE.Mesh(rbox(.22,1.5,.02,.08,.008),rubber); slot.rotation.x=-Math.PI/2; slot.position.set(2.72,.395,.75); g.add(slot);
  const fader=new THREE.Mesh(rbox(.34,.2,.14,.04,.02),chromeR); fader.rotation.x=-Math.PI/2; fader.position.set(2.72,.46,.6); g.add(fader);
  const puck=new THREE.Mesh(new THREE.CylinderGeometry(.34,.36,.12,40),chromeR); puck.position.set(-2.55,.45,-1.85); g.add(puck);
  const puckHole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.13,16),rubber); puckHole.position.set(-2.55,.455,-1.85); g.add(puckHole);
  [1.35,1.8].forEach(x=>{ const sp=new THREE.Mesh(rbox(.34,.2,.08,.05,.02),silver); sp.rotation.x=-Math.PI/2; sp.position.set(-2.4+x-1.35+.75,.41,1.82); g.add(sp); });
  const platter=new THREE.Group(); platter.position.set(-.7,.45,0); g.add(platter);
  const pl=new THREE.Mesh(new THREE.CylinderGeometry(2.05,2.08,.18,96),silver); platter.add(pl);
  [1.2,1.5,1.8].forEach(r=>{ const rg=new THREE.Mesh(new THREE.TorusGeometry(r,.012,6,96),new THREE.MeshStandardMaterial({color:0x1d1f25,roughness:.7})); rg.rotation.x=Math.PI/2; rg.position.y=.118; platter.add(rg); });
  for(let i=0;i<60;i++){ const d=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.06),new THREE.MeshStandardMaterial({color:0x5b616d,metalness:.9,roughness:.3})); const a=i/60*Math.PI*2; d.position.set(Math.cos(a)*2.02,0,Math.sin(a)*2.02); platter.add(d); }
  const mat=new THREE.Mesh(new THREE.CylinderGeometry(1.95,1.95,.03,72),new THREE.MeshStandardMaterial({color:0x111216,roughness:.9})); mat.position.y=.1; platter.add(mat);
  const spindle=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.3,12),silver); spindle.position.y=.2; platter.add(spindle);
  const disc=new THREE.Group(); g.add(disc);
  const grooves=tex(1024,1024,(x,w,h)=>{ x.fillStyle='#0b0b0d'; x.fillRect(0,0,w,h);
    for(let r=150;r<505;r+=2.2){ x.strokeStyle=`rgba(255,255,255,${.03+.05*Math.random()})`; x.lineWidth=1; x.beginPath(); x.arc(w/2,h/2,r,0,7); x.stroke(); }
    x.fillStyle='#ff5b14'; x.beginPath(); x.arc(w/2,h/2,150,0,7); x.fill(); x.fillStyle='#efe6cf'; x.font='800 40px Syne, Arial Black, sans-serif'; x.textAlign='center'; x.fillText('SIDE ONE',w/2,h/2-60);
    x.font='500 26px "IBM Plex Mono", monospace'; x.fillText('33⅓ RPM',w/2,h/2+90); x.fillStyle='#0b0b0d'; x.beginPath(); x.arc(w/2,h/2,10,0,7); x.fill(); });
  const vinyl=new THREE.Mesh(new THREE.CylinderGeometry(1.9,1.9,.03,96),[new THREE.MeshStandardMaterial({color:0x0b0b0d,roughness:.3}),new THREE.MeshPhysicalMaterial({map:grooves,roughness:.25,clearcoat:.8}),new THREE.MeshPhysicalMaterial({map:grooves,roughness:.25,clearcoat:.8})]);
  disc.add(vinyl);
  const arm=new THREE.Group(); arm.position.set(2.15,.7,-1.45); g.add(arm);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,.35,32),silver); base.position.y=-.15; arm.add(base);
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,3.1,12),silver); tube.rotation.z=Math.PI/2; tube.position.x=-1.55; arm.add(tube);
  const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.22),M.dark()); head.position.set(-3.15,-.08,.06); arm.add(head);
  const cw=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.3,24),M.dark()); cw.rotation.z=Math.PI/2; cw.position.x=.35; arm.add(cw);
  const cwRing=new THREE.Mesh(new THREE.TorusGeometry(.18,.02,8,32),silver); cwRing.rotation.y=Math.PI/2; cwRing.position.x=.2; arm.add(cwRing);
  const gimbal=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,10,32),silver); gimbal.rotation.y=Math.PI/2; arm.add(gimbal);
  const lift=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.32,8),silver); lift.rotation.x=Math.PI/2; lift.position.set(-3.15,-.02,.3); arm.add(lift);
  const shell=new THREE.Mesh(rbox(.5,.05,.26,.03,.012),silver); shell.position.set(-3.13,-.005,.06); arm.add(shell);
  const knob=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.18,32),silver); knob.position.set(-2.4,.45,1.8); g.add(knob);
  const btn=new THREE.Mesh(new THREE.BoxGeometry(.5,.1,.3),M.orange()); btn.position.set(2.2,.42,1.8); g.add(btn);
  let dV=0,aV=0,spin=0,P=0;
  return { group:g, view:{z:22,scale:.95,small:.48},
    steps:[.08,.42,.68,.84],
    pose(p){ P=p; g.rotation.set(.55-p*.12,-.5+p*.65,0); },
    tick(dt,playing,still){ const p=P, drop=ease(ramp(p,.08,.4)), swing=ease(ramp(p,.42,.66)); const k=still?1:.14;
      dV+=(drop-dV)*k; aV+=(swing-aV)*k;
      disc.position.set(-.7,lerp(4.2,.58,dV),lerp(1.4,0,dV)); disc.rotation.x=(1-dV)*-.6;
      arm.rotation.y=lerp(-.05,-.42,aV); arm.position.y=.7-(aV>.98?.06:0);
      const want=(p>.68||playing)?(playing?.06:.035):0; spin+=(want-spin)*.04; platter.rotation.y-=spin; disc.rotation.y-=spin;
      btn.position.y=.42-(playing?.04:0); } };
}
const lerp=(a,b,t)=>a+(b-a)*t;

/* ---------- instant camera ---------- */
function instant(photoURL){
  const g=new THREE.Group(), cream=M.cream(), dark=M.dark();
  const bodyG=new THREE.Group(); g.add(bodyG);
  bodyG.add(new THREE.Mesh(rbox(4.6,2.8,3.6,.35,.12),cream));
  const top=new THREE.Mesh(rbox(4.6,1.1,2.4,.3,.1),new THREE.MeshPhysicalMaterial({color:0x22242a,roughness:.5,clearcoat:.4})); top.position.set(0,1.75,-.55); bodyG.add(top);
  const stripes=['#e5484d','#f28a2e','#f2c94c','#4fb85a','#3f7fe0'];
  stripes.forEach((c,i)=>{ const s=new THREE.Mesh(new THREE.BoxGeometry(.16,2.2,.02),new THREE.MeshStandardMaterial({color:c,roughness:.6})); s.position.set(-.16+i*.16,-.05,1.81); bodyG.add(s); });
  const lens=new THREE.Group(); lens.position.set(.0,.2,1.8); bodyG.add(lens);
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.0,.5,64),M.black()); ring.rotation.x=Math.PI/2; lens.add(ring);
  const glass=new THREE.Mesh(new THREE.SphereGeometry(.56,48,24,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0x0b1226,roughness:.03,metalness:.3,clearcoat:1,clearcoatRoughness:.02})); glass.rotation.x=Math.PI/2; glass.scale.set(1,.32,1); glass.position.z=.2; lens.add(glass);
  const chrome=new THREE.MeshStandardMaterial({color:0xd5d9e0,roughness:.18,metalness:1});
  [[.97,.26,.03],[.76,.27,.022]].forEach(([r,z,t])=>{ const tr=new THREE.Mesh(new THREE.TorusGeometry(r,t,12,72),chrome); tr.position.z=z; lens.add(tr); });
  const step=new THREE.Mesh(new THREE.CylinderGeometry(.74,.6,.14,64,1,true),new THREE.MeshStandardMaterial({color:0x08090c,roughness:.55,side:THREE.DoubleSide})); step.rotation.x=Math.PI/2; step.position.z=.2; lens.add(step);
  for(let i=0;i<48;i++){ const a=i/48*Math.PI*2, rb=new THREE.Mesh(new THREE.BoxGeometry(.035,.05,.3),M.black()); rb.position.set(Math.cos(a)*.985,Math.sin(a)*.985,.05); rb.rotation.z=a+Math.PI/2; lens.add(rb); }
  const face=new THREE.Mesh(rbox(4.25,2.45,.05,.24,.02),new THREE.MeshPhysicalMaterial({color:0xe6e0d3,roughness:.62,clearcoat:.15})); face.position.set(0,0,1.79); bodyG.add(face);
  [-2.33,2.33].forEach(x=>{ const lug=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.1,24),chrome); lug.rotation.z=Math.PI/2; lug.position.set(x,.9,.2); bodyG.add(lug); });
  const lip=new THREE.Mesh(rbox(3.7,.26,.08,.1,.02,hole(3.4,.09,.03)),new THREE.MeshPhysicalMaterial({color:0x22242a,roughness:.5,clearcoat:.4})); lip.position.set(0,-1.2,1.8); bodyG.add(lip);
  const vf=new THREE.Mesh(rbox(.7,.45,.1,.05,.02),new THREE.MeshPhysicalMaterial({color:0x101828,roughness:.05,clearcoat:1})); vf.position.set(1.4,1.85,.66); bodyG.add(vf);
  const flash=new THREE.Mesh(rbox(1.1,.45,.1,.06,.02),new THREE.MeshPhysicalMaterial({color:0xeeeeee,emissive:0x000000,roughness:.12,clearcoat:1,map:tex(220,90,(x,w,h)=>{ x.fillStyle='#f4f4f1'; x.fillRect(0,0,w,h); x.strokeStyle='rgba(120,128,140,.55)'; x.lineWidth=1.5; for(let i=6;i<w;i+=7){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,h); x.stroke(); } })})); flash.position.set(-1.2,1.85,.66); bodyG.add(flash);
  const btn=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.18,32),new THREE.MeshPhysicalMaterial({color:0xe5484d,clearcoat:.8})); btn.rotation.x=Math.PI/2; btn.position.set(-1.6,.2,1.85); bodyG.add(btn);
  const slot=new THREE.Mesh(new THREE.BoxGeometry(3.4,.08,.1),dark); slot.position.set(0,-1.2,1.82); bodyG.add(slot);
  // the print: white frame with the picture area
  let img=null; const pt=tex(512,620,(x,w,h)=>{ x.fillStyle='#f6f4ee'; x.fillRect(0,0,w,h); x.fillStyle='#1b1d22'; x.fillRect(32,32,448,448); });
  const im=new Image(); im.onload=()=>{img=im;}; im.src=photoURL;
  const print=new THREE.Mesh(new THREE.BoxGeometry(3.1,3.75,.03),[0,1,2,3].map(()=>new THREE.MeshStandardMaterial({color:0xf6f4ee})).concat([new THREE.MeshStandardMaterial({map:pt,roughness:.7}),new THREE.MeshStandardMaterial({color:0xf6f4ee})]));
  g.add(print);
  let ejV=0,devV=-1,P=0,again=0;
  function paint(d){ const x=pt.userData.ctx; x.fillStyle='#f6f4ee'; x.fillRect(0,0,512,620); x.fillStyle='#1b1d22'; x.fillRect(32,32,448,448);
    if(img&&d>0){ const s=Math.max(448/img.naturalWidth,448/img.naturalHeight), w=img.naturalWidth*s, h=img.naturalHeight*s;
      x.save(); x.beginPath(); x.rect(32,32,448,448); x.clip(); x.globalAlpha=Math.min(1,d*1.1); x.filter=`saturate(${.3+d*.7}) contrast(${.7+d*.3}) sepia(${(1-d)*.6})`; x.drawImage(img,32+(448-w)/2,32+(448-h)/2,w,h); x.restore(); x.filter='none';
      x.fillStyle=`rgba(40,60,90,${(1-d)*.55})`; x.fillRect(32,32,448,448); }
    pt.needsUpdate=true; }
  paint(0);
  return { group:g, view:{z:22,scale:.9,small:.55},
    steps:[.15,.3,.58],
    again(){ again=performance.now(); },
    pose(p){ P=p; g.rotation.set(.12,-.45+p*.55,0); },
    tick(dt,playing,still){ let p=P; const since=(performance.now()-again)/1000; const replay=again&&since<6;
      const press=replay?ramp(since,0,.3)*(1-ramp(since,.3,.6)):ramp(p,.15,.22)*(1-ramp(p,.24,.3));
      btn.position.z=1.85-press*.1; flash.material.emissive.setScalar(press>.5?1:0);
      const ej=replay?ease(ramp(since,.4,1.6)):ease(ramp(p,.3,.55)); const k=still?1:.15; ejV+=(ej-ejV)*k;
      print.position.set(0,-1.2-ejV*1.95,1.0+ejV*.7); print.rotation.x=-.08*ejV; print.visible=ejV>.01;
      const dev=replay?ramp(since,1.8,5.6):ramp(p,.58,.95); if(Math.abs(dev-devV)>.01){ devV=dev; paint(dev); } } };
}

/* ---------- flip phone ---------- */
function flip(){
  const g=new THREE.Group(), body=new THREE.MeshPhysicalMaterial({color:0x2a2f3a,roughness:.25,metalness:.85,clearcoat:.6});
  const lower=new THREE.Mesh(rbox(2.0,3.6,.16,.18,.05),body); lower.position.y=-1.8; g.add(lower);
  const keys=tex(400,720,(x,w,h)=>{ x.fillStyle='#1c2028'; x.fillRect(0,0,w,h); x.fillStyle='#7fb8ff';
    const L=['1','2','3','4','5','6','7','8','9','*','0','#'];
    L.forEach((k,i)=>{ const cx=70+(i%3)*130, cy=260+Math.floor(i/3)*110; x.fillStyle='#2e3542'; x.fillRect(cx-55,cy-40,110,80); x.fillStyle='#9fd0ff'; x.font='600 44px "IBM Plex Mono", monospace'; x.textAlign='center'; x.fillText(k,cx,cy+15); });
    x.fillStyle='#2e3542'; x.beginPath(); x.arc(w/2,130,80,0,7); x.fill(); x.strokeStyle='#9fd0ff'; x.lineWidth=4; x.beginPath(); x.arc(w/2,130,80,0,7); x.stroke(); });
  const kp=new THREE.Mesh(new THREE.PlaneGeometry(1.8,3.3),new THREE.MeshStandardMaterial({map:keys,roughness:.5,emissive:0x0a2040,emissiveIntensity:0})); kp.position.set(0,-1.8,.085); g.add(kp);
  const hingeG=new THREE.Group(); g.add(hingeG);
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,2.0,24),body); barrel.rotation.z=Math.PI/2; g.add(barrel);
  const upper=new THREE.Mesh(rbox(2.0,3.4,.14,.18,.05),body); upper.position.y=1.7; hingeG.add(upper);
  const scr=tex(400,620,(x,w,h)=>{ x.fillStyle='#000'; x.fillRect(0,0,w,h); });
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(1.7,2.6),new THREE.MeshBasicMaterial({map:scr})); screen.position.set(0,1.85,.075); hingeG.add(screen);
  const ear=new THREE.Mesh(rbox(.5,.07,.02,.03,.006),M.dark()); ear.position.set(0,3.2,.08); hingeG.add(ear);
  const chromeF=new THREE.MeshStandardMaterial({color:0xd8dce3,roughness:.16,metalness:1}), glossF=new THREE.MeshPhysicalMaterial({color:0x07080b,roughness:.06,clearcoat:1});
  const bez=new THREE.Mesh(rbox(1.84,2.74,.02,.1,.006,hole(1.68,2.58,.06)),glossF); bez.position.set(0,1.85,.074); hingeG.add(bez);
  const win=new THREE.Mesh(rbox(1.0,.6,.02,.08,.006),glossF); win.position.set(0,2.6,-.074); hingeG.add(win);
  const winRim=new THREE.Mesh(rbox(1.08,.68,.016,.1,.005,hole(1.0,.6,.08)),chromeF); winRim.position.set(0,2.6,-.074); hingeG.add(winRim);
  const camR=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,10,32),chromeF); camR.position.set(0,1.75,-.078); hingeG.add(camR);
  const camL=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.02,24),glossF); camL.rotation.x=Math.PI/2; camL.position.set(0,1.75,-.076); hingeG.add(camL);
  [-1.0,1.0].forEach(x=>{ const cap=new THREE.Mesh(new THREE.CylinderGeometry(.135,.135,.06,24),chromeF); cap.rotation.z=Math.PI/2; cap.position.x=x*1.01; g.add(cap); });
  const chin=new THREE.Mesh(rbox(2.0,.5,.3,.16,.05),body); chin.position.set(0,-3.42,.05); g.add(chin);
  const mic=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.02,12),M.dark()); mic.rotation.x=Math.PI/2; mic.position.set(.5,-3.42,.205); g.add(mic);
  const port=new THREE.Mesh(rbox(.4,.02,.1,.01,.004),M.dark()); port.position.set(0,-3.672,.05); g.add(port);
  [[-1.01,-.9,.5],[-1.01,-1.6,.3],[1.01,-1.2,.4]].forEach(([x,y,l])=>{ const b=new THREE.Mesh(rbox(.04,l,.08,.015,.006),chromeF); b.position.set(x,y,0); g.add(b); });
  const outer=new THREE.Mesh(new THREE.PlaneGeometry(.9,.5),new THREE.MeshBasicMaterial({color:0x0a0a0a})); outer.position.set(0,2.6,-.075); outer.rotation.y=Math.PI; hingeG.add(outer);
  let oV=0,lit=-1,P=0,shut=false;
  function drawScreen(on){ const x=scr.userData.ctx, w=400, h=620; const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,on?'#1a4fd6':'#000'); gr.addColorStop(1,on?'#071a4a':'#000'); x.fillStyle=gr; x.fillRect(0,0,w,h);
    if(on){ x.fillStyle='#b8ff5a'; x.font='600 30px "IBM Plex Mono", monospace'; x.textAlign='center'; x.fillText('12:04',w/2,70);
      x.fillStyle='#fff'; x.font='800 64px Syne, Arial Black, sans-serif'; x.fillText('HELLO',w/2,h/2); x.font='500 24px "IBM Plex Mono", monospace'; x.fillStyle='#cfe0ff'; x.fillText('2 new messages',w/2,h/2+50);
      [['Menu',70],['Contacts',w-80]].forEach(([t,cx])=>{ x.fillText(t,cx,h-30); }); }
    scr.needsUpdate=true; }
  drawScreen(false);
  return { group:g, view:{z:22,scale:.95},
    steps:[0,.15,.6],
    toggle(){ shut=!shut; },
    pose(p){ P=p; g.rotation.set(-.15+p*.25,-.6+p*.85,.05); },
    tick(dt,playing,still){ const p=P; let o=ease(ramp(p,.15,.55)); if(shut) o=0; const k=still?1:.12; oV+=(o-oV)*k;
      // closed means the upper half lies face down on the lower one
      hingeG.rotation.x=(1-oV)*Math.PI*.985 - oV*.18;
      const on=oV>.9&&p>.6&&!shut; if(on!==(lit===1)){ lit=on?1:0; drawScreen(on); kp.material.emissiveIntensity=on?.6:0; } } };
}

export function buildModel(id,opts={}){
  if(id==='walkman') return walkman();
  if(id==='record') return record();
  if(id==='instant') return instant(opts.photo);
  if(id==='flip-phone') return flip();
  return null;
}
