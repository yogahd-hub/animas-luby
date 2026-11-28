/* animas-luby · core — helper deterministik. Semua gerak = fungsi dari waktu t. */
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const prog=(t,a,b)=>clamp((t-a)/(b-a));
const ease={lin:t=>t,out:t=>1-Math.pow(1-t,3),in:t=>t*t*t,inOut:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
 back:t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
 elastic:t=>t===0||t===1?t:Math.pow(2,-10*t)*Math.sin((t*10-.75)*2.094)+1,
 bounce:t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375}};
function rng(seed){let s=(seed*9301+49297)>>>0||1;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
const SVGT=/^(svg|g|path|circle|rect|ellipse|line|polygon|polyline|defs|filter|fe[A-Za-z]+|linearGradient|radialGradient|stop|text|tspan|mask|clipPath|use|pattern|image)$/;
function h(tag,a,p){const e=SVGT.test(tag)?document.createElementNS('http://www.w3.org/2000/svg',tag):document.createElement(tag);
 for(const k in a||{}){const v=a[k];if(v==null)continue;if(k==='style')e.style.cssText=v;else if(k==='text')e.textContent=v;else e.setAttribute(k,v)}if(p)p.appendChild(e);return e}
const at=(e,a)=>{for(const k in a)e.setAttribute(k,a[k]);return e};
const tf=(e,x=0,y=0,s=1,r=0,sx)=>e.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${sx==null?s:sx} ${s})`);
/* keyframe: kf(t,[[0,0],[1,10,'out'],[2,5]]) */
function kf(t,K){if(!K||!K.length)return 0;if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++){const[a,va]=K[i-1],[b,vb,e]=K[i];if(t<=b){const k=(ease[e||'inOut'])(prog(t,a,b));return Array.isArray(va)?va.map((v,j)=>lerp(v,vb[j],k)):lerp(va,vb,k)}}return K[K.length-1][1]}
/* warna */
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.round(clamp(k<1?v*k:v+(255-v)*(k-1),0,255));return'#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function mix(a,b,k){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const c=[16,8,0].map(s=>Math.round(lerp(A>>s&255,B>>s&255,k)));return'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}
/* TEMA: palet + gaya garis. Bisa dipilih per video/adegan. */
const TEMA={
 malam:{langit:['#0b1224','#2a3550','#46506b'],tanah:'#e9eef5',jauh:'#2c3448',aksen:'#ffb23a',teks:'#fff',ol:'#141018'},
 siang:{langit:['#5bb8f0','#9fd6ff','#d8f0ff'],tanah:'#7cc56b',jauh:'#6f9fc4',aksen:'#ff6b3d',teks:'#fff',ol:'#1c2430'},
 senja:{langit:['#3b2a5c','#c8577a','#ffb36b'],tanah:'#6a4a5a',jauh:'#5a3a5a',aksen:'#ffd27a',teks:'#fff',ol:'#1a1020'},
 fajar:{langit:['#7aa3d6','#f5c6b4','#ffe8c4'],tanah:'#a8c98a',jauh:'#8aa0c0',aksen:'#ff8a5c',teks:'#fff',ol:'#202838'},
 horor:{langit:['#050608','#1a1d24','#2b2125'],tanah:'#2a2a30',jauh:'#121318',aksen:'#c2252d',teks:'#f2e9e1',ol:'#000'},
 ceria:{langit:['#ffd7e8','#fff1c4','#d4f5ff'],tanah:'#9be08a',jauh:'#b8a4f0',aksen:'#ff4f8b',teks:'#fff',ol:'#2b2140'},
 pastel:{langit:['#c9d7f5','#e7dcf5','#fbe7ef'],tanah:'#cfe8d0',jauh:'#b9c6e6',aksen:'#f08a8a',teks:'#3a3550',ol:'#3a3550'},
 retro:{langit:['#f2d398','#f0b36a','#e07a4f'],tanah:'#c9a066',jauh:'#a3644a',aksen:'#2f6f6f',teks:'#fff6e0',ol:'#3a2418'},
 sepia:{langit:['#5a4630','#a38a64','#e8d6b0'],tanah:'#c9b08a',jauh:'#7a6446',aksen:'#8a2b1f',teks:'#fff6e0',ol:'#2b1e12'},
 neon:{langit:['#0a0018','#2a0a4a','#5a1a6a'],tanah:'#14082a',jauh:'#3a1a5a',aksen:'#2ef2ff',teks:'#fff',ol:'#ff3ab0'}
};
let TH=TEMA.malam,GAYA={ol:6,garis:true,coret:false};
function setTema(nama,gaya){TH=Object.assign({},TEMA.malam,TEMA[nama]||{},typeof nama==='object'?nama:{});GAYA=Object.assign({ol:6,garis:true,coret:false},gaya||{})}
const OLW=(k=1)=>GAYA.garis?GAYA.ol*k:0;
/* atribut garis standar */
const ST=(fill,k=1)=>({fill,stroke:GAYA.garis?TH.ol:'none','stroke-width':OLW(k),'stroke-linejoin':'round','stroke-linecap':'round'});
/* path dengan efek coret (garis dobel sedikit bergeser) */
function P(d,fill,p,k=1,extra){const g=h('path',Object.assign({d},ST(fill,k),extra||{}),p);
 if(GAYA.coret&&GAYA.garis){h('path',{d,fill:'none',stroke:TH.ol,'stroke-width':OLW(k)*.45,opacity:.6,transform:'translate(2.5 -2)','stroke-linecap':'round'},p)}return g}
/* defs global (gradien dipakai lintas adegan) */
const LIB={defs:null,_id:0,
 init(stage){const s=h('svg',{width:0,height:0,style:'position:absolute'},stage);this.defs=h('defs',{},s);
  this.grad('glowW','radialGradient',[[0,'#ffffff',.95],[.5,'#e6f0ff',.45],[1,'#cfe0ff',0]]);
  this.grad('glowO','radialGradient',[[0,'#ffe2a0',.95],[.5,'#ffb24a',.45],[1,'#ff7a2a',0]]);
  this.grad('glowG','radialGradient',[[0,'#e8ff7a',.95],[.5,'#9cff3a',.4],[1,'#4cff3a',0]]);
  this.grad('glowR','radialGradient',[[0,'#ff9a9a',.9],[.5,'#ff3a3a',.4],[1,'#c00',0]]);
  this.grad('glowB','radialGradient',[[0,'#bff4ff',.95],[.5,'#3ad8ff',.4],[1,'#0090ff',0]]);
  this.grad('vig','radialGradient',[[.6,'#000',0],[1,'#000',.55]],{r:.75});
  this.grad('beam','linearGradient',[[0,'#fff6b0',.85],[1,'#fff6b0',0]],{x1:0,y1:0,x2:1,y2:0});
  this.grad('fadeB','linearGradient',[[0,'#000',0],[1,'#000',.7]],{x1:0,y1:0,x2:0,y2:1})},
 grad(id,type,stops,attr){if(this.defs.querySelector('#'+id))return'url(#'+id+')';const g=h(type,Object.assign({id},attr||{}),this.defs);stops.forEach(([o,c,a])=>h('stop',{offset:o,'stop-color':c,'stop-opacity':a==null?1:a},g));return'url(#'+id+')'},
 uid(p){return(p||'u')+(++this._id)}};
/* kanvas SVG per adegan */
function panggung(r){const s=h('svg',{viewBox:`0 0 ${CFG.W} ${CFG.H}`,width:CFG.W,height:CFG.H,style:'position:absolute;inset:0;overflow:hidden'},r);return s}
/* pop masuk untuk elemen apa pun (grup) di titik (cx,cy) */
function popIn(e,t,a,d=.5,cx=0,cy=0,base=''){const k=ease.back(prog(t,a,a+d));e.setAttribute('opacity',prog(t,a,a+.12));e.setAttribute('transform',`${base} translate(${cx} ${cy}) scale(${Math.max(.001,k)}) translate(${-cx} ${-cy})`)}
