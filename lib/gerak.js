/* animas-luby · gerak — integrasi GSAP (timeline dibekukan, di-seek per frame = deterministik).
   Plugin: SplitText, CustomEase, CustomWiggle, DrawSVG, MotionPath, ScrambleText. */
if(window.gsap){gsap.registerPlugin(...[window.SplitText,window.CustomEase,window.CustomWiggle,window.DrawSVGPlugin,window.MotionPathPlugin,window.ScrambleTextPlugin].filter(Boolean));gsap.ticker.lagSmoothing(0);gsap.config({force3D:false})}
const _ease=e=>{if(!e)return'power2.out';const m=/^getar\((\d+)\)$/.exec(e);if(m&&window.CustomWiggle){const id='getar'+m[1];if(!CustomEase.get(id))CustomWiggle.create(id,{wiggles:+m[1],type:'easeOut'});return id}return e};
/* tambah satu tween ke timeline dari entri JSON {t,dur,dari,ke,ease,stagger,ulang,yoyo} */
function tweenJSON(tl,target,e){const v=Object.assign({},e.ke||{}),f=Object.assign({},e.dari||{});const o={duration:e.dur==null?.6:e.dur,ease:_ease(e.ease)};if(e.stagger!=null)o.stagger=e.stagger;if(e.ulang)o.repeat=e.ulang;if(e.yoyo)o.yoyo=true;
 if(e.dari&&e.ke)tl.fromTo(target,f,Object.assign(v,o),e.t||0);else if(e.dari)tl.from(target,Object.assign(f,o),e.t||0);else tl.to(target,Object.assign(v,o),e.t||0)}
/* teks kinetik: HTML + SplitText per kata/huruf */
TEKS.kinetik=(s,o)=>{const r=s.ownerSVGElement?s.ownerSVGElement.parentNode:s.parentNode;const d=h('div',{style:`position:absolute;left:70px;right:70px;top:${(o.y||420)}px;transform:translateY(-50%);text-align:center;font:900 ${o.ukuran||110}px/${o.baris||1.05} ${o.font||FONT_JUDUL};color:${o.warna||TH.teks};-webkit-text-stroke:${(o.ukuran||110)/14}px ${TH.ol};paint-order:stroke fill;letter-spacing:2px;z-index:12;pointer-events:none`},r);
 d.innerHTML=String(o.isi).split('|').map(x=>`<div>${x.replace(/\[(.+?)\]/g,`<span style="color:${o.sorot||TH.aksen}">$1</span>`)}</div>`).join('');
 const tl=gsap.timeline({paused:true});if(!window.SplitText){tl.from(d,{opacity:0,y:40,duration:.5},o.t||0);return{upd(t){tl.seek(t,false)}}}
 const sp=new SplitText(d,{type:o.mode==='huruf'?'chars,words':'words',wordsClass:'kw'});const el=o.mode==='huruf'?sp.chars:sp.words;const t0=o.t||0,st=o.jeda||(o.mode==='huruf'?.035:.09);
 const ef=o.efek||'naik';
 if(ef==='naik')tl.from(el,{yPercent:120,opacity:0,rotation:6,duration:.55,ease:'back.out(2)',stagger:st},t0);
 else if(ef==='pop')tl.from(el,{scale:0,opacity:0,duration:.5,ease:'elastic.out(1,.45)',stagger:st,transformOrigin:'50% 70%'},t0);
 else if(ef==='jatuh')tl.from(el,{y:-600,rotation:()=>gsap.utils.random(-40,40,1),opacity:0,duration:.8,ease:'bounce.out',stagger:st},t0);
 else if(ef==='kabur')tl.from(el,{opacity:0,filter:'blur(18px)',scale:1.4,duration:.7,ease:'power3.out',stagger:st},t0);
 else if(ef==='acak'&&window.ScrambleTextPlugin){el.forEach((w,i)=>{const tx=w.textContent;w.textContent='';tl.to(w,{duration:.7,scrambleText:{text:tx,chars:'█▓▒░#%&@01',revealDelay:.2,speed:.6},ease:'none'},t0+i*st)})}
 else if(ef==='ketik')tl.from(el,{opacity:0,duration:.01,stagger:st},t0);
 if(o.getar)tl.to(d,{x:'+=8',duration:.5,ease:_ease('getar(10)')},o.getar);
 if(o.sampai!=null)tl.to(d,{opacity:0,y:'-=40',duration:.3},o.sampai);
 return{upd(t){tl.seek(t,false)}}};
