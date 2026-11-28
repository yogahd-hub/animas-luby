/* animas-luby · adaptor HyperFrames — memasang adegan storyboard ke komposisi HyperFrames.
   Tiap adegan di-drive oleh tween GSAP (onUpdate) sehingga HyperFrames bisa seek frame mana pun. */
window.CFG=window.CFG||{W:1080,H:1920,FPS:30};
const ANIMAS={adegan(el,def,G,dur){let cap=null;const prev=window.S;window.S=(no,o)=>{cap=o};ADEGAN(0,def,G);window.S=prev;
  if(!LIB.defs)LIB.init(document.body);cap.setup(el);const fi=cap.fadeIn||0,fo=cap.fadeOut||0;
  return t=>{t=Math.max(0,Math.min(dur,t));el.style.opacity=Math.min(fi?clamp(t/fi):1,fo?clamp((dur-t)/fo):1);cap.update(t,el,dur?clamp(t/dur):0)}}};
