window.CFG={W:1080,H:1920,FPS:30};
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

/* animas-luby · tokoh — karakter parametrik + aksi.
   tokoh(parent,{tipe,kulit,rambut,warnaRambut,topi,warnaTopi,baju,warnaBaju,celana,sepatu,aksesori:[],mata,nama})
   Titik (0,0) = telapak kaki. Panggil .upd(t,{aksi,ekspresi,lihat,x,y,s,hadap}) tiap frame. */
const KULIT=['#f6d5b5','#f0c29a','#d9a374','#b9825a','#8e5c3c','#6a4330'];
const RAMBUT_W=['#1e1a18','#3b2a20','#6b4226','#c98a3a','#e8c070','#9a9a9a','#e8e8e8','#b3402a'];
const PROP={dewasa:{R:34,hy:-262,sh:-220,hp:-122,sw:30,hw:22,ua:54,fa:50,th:62,sn:58,lw:22,aw:18},
 anak:{R:40,hy:-206,sh:-160,hp:-88,sw:26,hw:19,ua:38,fa:36,th:46,sn:42,lw:20,aw:16},
 lansia:{R:33,hy:-250,sh:-210,hp:-118,sw:29,hw:22,ua:52,fa:48,th:60,sn:56,lw:21,aw:17},
 chibi:{R:56,hy:-178,sh:-112,hp:-60,sw:24,hw:20,ua:30,fa:28,th:32,sn:28,lw:20,aw:16},
 besar:{R:36,hy:-270,sh:-226,hp:-122,sw:40,hw:34,ua:56,fa:52,th:62,sn:58,lw:28,aw:22}};
function tokoh(parent,o){
 o=Object.assign({tipe:'dewasa',kulit:1,rambut:'pendek',warnaRambut:0,topi:null,warnaTopi:'#c2452d',baju:'kaos',warnaBaju:'#2aa6a0',celana:'#2d3a66',sepatu:'#5a2b1f',aksesori:[],mata:'besar'},o||{});
 const pr=PROP[o.tipe]||PROP.dewasa,sk=typeof o.kulit==='number'?KULIT[o.kulit]:o.kulit,hc=typeof o.warnaRambut==='number'?RAMBUT_W[o.warnaRambut]:o.warnaRambut;
 const OL=TH.ol,lw=OLW();
 const root=h('g',{},parent),body=h('g',{},root);
 const limb=(p,len,w,col,col2,split)=>{/* segmen kapsul: garis luar + isi */
  if(lw)h('line',{x1:0,y1:0,x2:0,y2:len,stroke:OL,'stroke-width':w+lw*2,'stroke-linecap':'round'},p);
  h('line',{x1:0,y1:0,x2:0,y2:len,stroke:col,'stroke-width':w,'stroke-linecap':'round'},p);
  if(col2&&split)h('line',{x1:0,y1:len*split,x2:0,y2:len,stroke:col2,'stroke-width':w,'stroke-linecap':'round'},p)};
 const J={};
 // kaki
 const sepatu=(g,side)=>{P(`M${-12*side},${pr.sn-6} C${-14*side},${pr.sn+10} ${20*side},${pr.sn+14} ${26*side},${pr.sn+4} C${24*side},${pr.sn-6} ${6*side},${pr.sn-10} ${-12*side},${pr.sn-6}Z`,o.sepatu,g,.8)};
 ['L','R'].forEach((sd,i)=>{const side=i?1:-1;const hip=h('g',{},body);const knee=h('g',{},hip);
  limb(hip,pr.th,pr.lw,o.celana);tf(knee,0,pr.th);limb(knee,pr.sn,pr.lw*.92,o.celana);sepatu(knee,side);
  J['hip'+sd]=hip;J['knee'+sd]=knee});
 // ransel
 if(o.aksesori.includes('ransel')){J.ransel=h('g',{},body);P(`M${-pr.sw-10},${pr.sh+6} h${pr.sw*2+20} v${(pr.hp-pr.sh)*.85} q0,14 -14,14 h${-pr.sw*2+8} q-14,0 -14,-14Z`,o.warnaRansel||'#7a5a3a',J.ransel)}
 // badan
 const tor=h('g',{},body);const bc=o.warnaBaju,hp=pr.hp,sh=pr.sh,sw=pr.sw,hw=pr.hw;
 if(o.baju==='gamis'||o.baju==='rok'){const bot=o.baju==='gamis'?-pr.sn*.25:hp+pr.th*.55,wb=o.baju==='gamis'?hw*1.9:hw*1.6;
  P(`M${-sw},${sh} C${-sw-6},${sh+30} ${-wb},${bot-20} ${-wb},${bot} L${wb},${bot} C${wb},${bot-20} ${sw+6},${sh+30} ${sw},${sh} C${sw*.4},${sh-10} ${-sw*.4},${sh-10} ${-sw},${sh}Z`,bc,tor)}
 else{P(`M${-sw},${sh} C${-sw-4},${sh+40} ${-hw-4},${hp-20} ${-hw},${hp+6} L${hw},${hp+6} C${hw+4},${hp-20} ${sw+4},${sh+40} ${sw},${sh} C${sw*.4},${sh-10} ${-sw*.4},${sh-10} ${-sw},${sh}Z`,bc,tor);
  if(o.baju==='jaket'){h('line',{x1:0,y1:sh,x2:0,y2:hp+4,stroke:OL,'stroke-width':lw*.6||3},tor);h('path',{d:`M${-sw*.5},${sh-4} L0,${sh+22} L${sw*.5},${sh-4}`,fill:shade(bc,.8),stroke:OL,'stroke-width':lw*.6||2},tor)}
  if(o.baju==='kemeja'){h('path',{d:`M${-12},${sh-4} L0,${sh+16} L12,${sh-4}`,fill:'#fff',stroke:OL,'stroke-width':lw*.6||2},tor);for(let k=0;k<3;k++)h('circle',{cx:0,cy:sh+28+k*24,r:3,fill:OL},tor)}
  if(o.baju==='jas'){h('path',{d:`M${-sw*.45},${sh-4} L0,${sh+30} L${sw*.45},${sh-4}Z`,fill:'#fff',stroke:OL,'stroke-width':lw*.5||2},tor);P(`M-7,${sh+6} L7,${sh+6} L10,${sh+60} L0,${sh+72} L-10,${sh+60}Z`,o.warnaDasi||'#1a1a1a',tor,.5);h('path',{d:`M${-sw*.5},${sh-4} L${-sw*.1},${sh+50} M${sw*.5},${sh-4} L${sw*.1},${sh+50}`,stroke:OL,'stroke-width':lw*.6||2,fill:'none'},tor)}
  if(o.baju==='kaos'&&o.motif)h('circle',{cx:0,cy:(sh+hp)/2,r:sw*.38,fill:o.motif,stroke:OL,'stroke-width':lw*.5||2},tor)}
 if(o.aksesori.includes('syal'))P(`M${-sw*.7},${sh-6} C${-sw*.3},${sh+10} ${sw*.3},${sh+10} ${sw*.7},${sh-6} L${sw*.5},${sh+12} L${sw*.3},${sh+60} L${sw*.05},${sh+58} L${sw*.1},${sh+14} C${-sw*.2},${sh+14} ${-sw*.5},${sh+10} ${-sw*.7},${sh-6}Z`,o.warnaSyal||'#d8432f',tor,.7);
 // lengan
 const longSleeve=o.baju!=='kaos';const bajuLengan=o.baju==='jas'?bc:bc;
 ['L','R'].forEach((sd,i)=>{const side=i?1:-1;const shG=h('g',{},body);tf(shG,side*(sw-4),sh+8);const el=h('g',{},shG);
  limb(shG,pr.ua,pr.aw,bc);tf(el,0,pr.ua);limb(el,pr.fa,pr.aw*.9,longSleeve?bc:sk);
  h('circle',{cx:0,cy:pr.fa+4,r:pr.aw*.62,fill:sk,stroke:OL,'stroke-width':lw*.7},el);J['sh'+sd]=shG;J['el'+sd]=el;J['tangan'+sd]=el});
 // kepala
 const head=h('g',{},body),R=pr.R,hy=pr.hy;J.head=head;
 const back=h('g',{},head);
 if(o.rambut==='panjang')P(`M${-R-6},${hy-6} C${-R-14},${hy+R*1.4} ${-R*.6},${hy+R*1.9} 0,${hy+R*1.9} C${R*.6},${hy+R*1.9} ${R+14},${hy+R*1.4} ${R+6},${hy-6}Z`,hc,back);
 if(o.rambut==='kuncir')P(`M${R*.5},${hy-R*.7} C${R*1.6},${hy-R*.9} ${R*1.7},${hy+R*.6} ${R*1.1},${hy+R*1.3} C${R*1.2},${hy+R*.4} ${R},${hy-R*.2} ${R*.4},${hy-R*.4}Z`,hc,back);
 if(o.rambut==='hijab')P(`M${-R-12},${hy} C${-R-16},${hy-R*1.5} ${R+16},${hy-R*1.5} ${R+12},${hy} C${R+22},${hy+R*1.3} ${R*1.4},${hy+R*2.1} 0,${hy+R*2.2} C${-R*1.4},${hy+R*2.1} ${-R-22},${hy+R*1.3} ${-R-12},${hy}Z`,o.warnaHijab||'#7fb3e0',back);
 const face=h('g',{},head);
 P(`M${-R},${hy} C${-R},${hy-R*1.25} ${R},${hy-R*1.25} ${R},${hy} C${R},${hy+R*1.05} ${R*.45},${hy+R*1.15} 0,${hy+R*1.15} C${-R*.45},${hy+R*1.15} ${-R},${hy+R*1.05} ${-R},${hy}Z`,sk,face);
 if(!['hijab','botak','jabrik'].includes(o.rambut))P(`M${-R-1},${hy+R*.1} C${-R*.95},${hy-R*.75} ${-R*.5},${hy-R*1.05} 0,${hy-R*1.05} C${R*.5},${hy-R*1.05} ${R*1.08},${hy-R*.8} ${R+1},${hy+R*.1} C${R*.6},${hy-R*.4} ${-R*.4},${hy-R*.5} ${-R-1},${hy+R*.1}Z`,hc,face,.8);
 if(o.rambut==='hijab')P(`M${-R*1.08},${hy+R*.3} C${-R*1.1},${hy-R*1.25} ${R*1.1},${hy-R*1.25} ${R*1.08},${hy+R*.3} C${R*.8},${hy-R*.55} ${-R*.8},${hy-R*.55} ${-R*1.08},${hy+R*.3}Z`,o.warnaHijab||'#7fb3e0',face,.8);
 if(o.rambut==='jabrik'){let d='';for(let k=0;k<7;k++){const a0=Math.PI*(.12+k*.76/7),a1=Math.PI*(.12+(k+.5)*.76/7),a2=Math.PI*(.12+(k+1)*.76/7);d+=(k?' L':'M')+`${Math.cos(a0)*R*.92},${hy-Math.sin(a0)*R*.92} L${Math.cos(a1)*R*1.5},${hy-Math.sin(a1)*R*1.5}`;if(k==6)d+=` L${Math.cos(a2)*R*.92},${hy-Math.sin(a2)*R*.92}`}P(d+` C${-R*.5},${hy-R*.55} ${R*.5},${hy-R*.55} ${Math.cos(Math.PI*.12)*R*.92},${hy-Math.sin(Math.PI*.12)*R*.92}Z`,hc,face,.8)}
 if(o.rambut==='keriting')for(let k=0;k<9;k++){const a=Math.PI*(1.05-k/8*1.1);h('circle',Object.assign({cx:Math.cos(a)*R*.95,cy:hy-Math.sin(a)*R*.95-4,r:R*.32},ST(hc,.6)),face)}
 if(o.rambut==='poni')P(`M${-R-3},${hy+R*.4} C${-R-3},${hy-R*1.2} ${R+3},${hy-R*1.2} ${R+3},${hy+R*.4} L${R*.6},${hy-R*.25} L${-R*.6},${hy-R*.25}Z`,hc,face,.8);
 if(o.aksesori.includes('kumis'))P(`M${-R*.4},${hy+R*.5} C${-R*.2},${hy+R*.35} ${R*.2},${hy+R*.35} ${R*.4},${hy+R*.5} C${R*.2},${hy+R*.45} ${-R*.2},${hy+R*.45} ${-R*.4},${hy+R*.5}Z`,hc,face,.5);
 if(o.aksesori.includes('jenggot'))P(`M${-R*.75},${hy+R*.45} C${-R*.6},${hy+R*1.6} ${R*.6},${hy+R*1.6} ${R*.75},${hy+R*.45} C${R*.3},${hy+R*1} ${-R*.3},${hy+R*1} ${-R*.75},${hy+R*.45}Z`,hc,face,.6);
 // wajah
 const fz=h('g',{},face);J.fz=fz;const ey=hy+R*.08,ex=R*.38,er=o.mata==='titik'?R*.09:R*.24;
 J.eyes=[-1,1].map(sd=>{const g=h('g',{},fz);if(o.mata==='titik'){h('ellipse',{cx:sd*ex,cy:ey,rx:er,ry:er*1.3,fill:OL},g);return{g,w:null,p:null}}
  const w=h('ellipse',{cx:sd*ex,cy:ey,rx:er,ry:er*1.18,fill:'#fff',stroke:OL,'stroke-width':lw*.5||2},g);const p=h('circle',{cx:sd*ex,cy:ey+2,r:er*.48,fill:OL},g);const lid=h('rect',{x:sd*ex-er-2,y:ey-er*1.3,width:er*2+4,height:0,fill:sk},g);return{g,w,p,lid,sd}});
 J.brows=[-1,1].map(sd=>h('path',{d:`M${sd*ex-R*.2},${ey-er-R*.12} L${sd*ex+R*.2},${ey-er-R*.12}`,stroke:hc==='#e8e8e8'?'#999':OL,'stroke-width':Math.max(3,lw*.8),'stroke-linecap':'round',fill:'none'},fz));
 J.mouth=h('path',{d:'',fill:'#7a2028',stroke:OL,'stroke-width':Math.max(2.5,lw*.6),'stroke-linejoin':'round'},fz);
 J.blush=[-1,1].map(sd=>h('ellipse',{cx:sd*R*.62,cy:hy+R*.42,rx:R*.16,ry:R*.09,fill:'#ff8a8a',opacity:.45},fz));
 J.sweat=h('path',{d:`M${R*.95},${hy-R*.35} C${R*.8},${hy-R*.05} ${R*.85},${hy+R*.1} ${R*.98},${hy+R*.1} C${R*1.1},${hy+R*.1} ${R*1.1},${hy-R*.1} ${R*.95},${hy-R*.35}Z`,fill:'#bfe6ff',stroke:OL,'stroke-width':2,opacity:0},head);
 J.tear=h('ellipse',{cx:-ex,cy:ey+er*1.4,rx:R*.07,ry:R*.12,fill:'#9fd8ff',opacity:0},head);
 if(o.aksesori.includes('kacamata')){const g=h('g',{fill:'none',stroke:OL,'stroke-width':Math.max(3,lw*.7)},fz);[-1,1].forEach(sd=>h('circle',{cx:sd*ex,cy:ey,r:er*1.35},g));h('line',{x1:-ex+er*1.35,y1:ey,x2:ex-er*1.35,y2:ey},g)}
 if(o.aksesori.includes('kacamata_hitam')){const g=h('g',{},fz);[-1,1].forEach(sd=>P(`M${sd*ex-er*1.3},${ey-er*.7} h${er*2.6} C${sd*ex+er*1.3},${ey+er*1.2} ${sd*ex-er*1.3},${ey+er*1.2} ${sd*ex-er*1.3},${ey-er*.7}Z`,'#0a0a0e',g,.5));h('line',{x1:-ex+er*1.3,y1:ey-er*.5,x2:ex-er*1.3,y2:ey-er*.5,stroke:'#0a0a0e','stroke-width':5},g)}
 // topi
 const T=o.topi,tc=o.warnaTopi;
 if(T==='kupluk'){P(`M${-R*1.05},${hy-R*.2} C${-R*1.1},${hy-R*1.45} ${R*1.1},${hy-R*1.45} ${R*1.05},${hy-R*.2}Z`,tc,head);P(`M${-R*1.1},${hy-R*.35} h${R*2.2} v${R*.3} h${-R*2.2}Z`,shade(tc,.8),head,.7);h('circle',Object.assign({cx:0,cy:hy-R*1.3,r:R*.22},ST('#fff',.6)),head)}
 if(T==='topi'){P(`M${-R*1.02},${hy-R*.35} C${-R*1.05},${hy-R*1.35} ${R*1.05},${hy-R*1.35} ${R*1.02},${hy-R*.35}Z`,tc,head);P(`M${-R*.2},${hy-R*.45} C${R*.6},${hy-R*.6} ${R*1.4},${hy-R*.5} ${R*1.75},${hy-R*.3} C${R*1.3},${hy-R*.15} ${R*.4},${hy-R*.2} ${-R*.2},${hy-R*.3}Z`,shade(tc,.8),head,.7)}
 if(T==='ushanka'){P(`M${-R*1.2},${hy+R*.6} C${-R*1.35},${hy-R*.1} ${-R*1.2},${hy-R*1.4} 0,${hy-R*1.45} C${R*1.2},${hy-R*1.4} ${R*1.35},${hy-R*.1} ${R*1.2},${hy+R*.6} L${R*.9},${hy+R*.55} L${R*.95},${hy-R*.25} L${-R*.95},${hy-R*.25} L${-R*.9},${hy+R*.55}Z`,tc,head);P(`M${-R*1.15},${hy-R*.25} C${-R*.6},${hy-R*.55} ${R*.6},${hy-R*.55} ${R*1.15},${hy-R*.25} L${R*1.1},${hy-R*.6} C${R*.6},${hy-R*.9} ${-R*.6},${hy-R*.9} ${-R*1.1},${hy-R*.6}Z`,o.warnaBulu||'#d8c8a8',head,.7)}
 if(T==='helm'){P(`M${-R*1.15},${hy-R*.1} C${-R*1.2},${hy-R*1.5} ${R*1.2},${hy-R*1.5} ${R*1.15},${hy-R*.1}Z`,tc,head);P(`M${-R*1.3},${hy-R*.12} h${R*2.6} v${R*.18} h${-R*2.6}Z`,shade(tc,.8),head,.7)}
 if(T==='caping')P(`M${-R*1.9},${hy-R*.35} L0,${hy-R*1.7} L${R*1.9},${hy-R*.35} C${R},${hy-R*.2} ${-R},${hy-R*.2} ${-R*1.9},${hy-R*.35}Z`,tc||'#d9b46a',head);
 if(T==='peci')P(`M${-R*.9},${hy-R*.45} L${-R*.85},${hy-R*1.15} C${-R*.3},${hy-R*1.25} ${R*.3},${hy-R*1.25} ${R*.85},${hy-R*1.15} L${R*.9},${hy-R*.45} C${R*.3},${hy-R*.55} ${-R*.3},${hy-R*.55} ${-R*.9},${hy-R*.45}Z`,'#1e1e22',head);
 if(T==='koboi'){P(`M${-R*1.9},${hy-R*.45} C${-R},${hy-R*.25} ${R},${hy-R*.25} ${R*1.9},${hy-R*.45} C${R*1.4},${hy-R*.6} ${R},${hy-R*.6} ${R*.8},${hy-R*.6} C${R*.8},${hy-R*1.6} ${-R*.8},${hy-R*1.6} ${-R*.8},${hy-R*.6} C${-R},${hy-R*.6} ${-R*1.4},${hy-R*.6} ${-R*1.9},${hy-R*.45}Z`,tc,head)}
 if(o.aksesori.includes('lentera')||o.aksesori.includes('senter')){const g=h('g',{},J.elR);J.pegang=g;if(o.aksesori.includes('senter')){J.beam=h('path',{d:`M0,${pr.fa+8} L-120,${pr.fa+700} L120,${pr.fa+700}Z`,fill:'url(#beam)',opacity:.0},g);P(`M-9,${pr.fa-6} h18 v34 h-18Z`,'#4a4d57',g,.7)}else{J.glow=h('circle',{cx:0,cy:pr.fa+44,r:110,fill:'url(#glowO)'},g);P(`M-14,${pr.fa+22} h28 v40 h-28Z`,'#ffd27a',g,.7);P(`M-18,${pr.fa+16} h36 v8 h-36Z`,'#3a3a3a',g,.6)}}
 const self={root,J,pr,o};
 self.upd=(t,st)=>tokohUpd(self,t,st);return self}
/* ===== POSE ===== sudut lengan: positif = ke luar badan. */
const AKSI={
 diam:(t)=>({bob:Math.sin(t*2.2)*1.5,shL:6,shR:6,elL:-4,elR:-4}),
 jalan:(t)=>{const a=Math.sin(t*7);return{bob:-Math.abs(Math.cos(t*7))*6,hipL:a*20,hipR:-a*20,knL:Math.max(0,-a)*30,knR:Math.max(0,a)*30,shL:8-a*12,shR:8+a*12,elL:-12,elR:-12,lean:2}},
 lari:(t)=>{const a=Math.sin(t*12);return{bob:-Math.abs(Math.cos(t*12))*14,hipL:a*38,hipR:-a*38,knL:20+Math.max(0,-a)*55,knR:20+Math.max(0,a)*55,shL:20-a*35,shR:20+a*35,elL:-70,elR:-70,lean:9}},
 lambai:(t)=>({bob:Math.sin(t*2.2)*1.5,shL:6,elL:-4,shR:150,elR:-25+Math.sin(t*10)*28,headR:-4}),
 lambai2:(t)=>({bob:Math.sin(t*4)*3,shL:150,elL:-25+Math.sin(t*10+1)*28,shR:150,elR:-25+Math.sin(t*10)*28}),
 tunjuk:(t)=>({shL:6,elL:-4,shR:85+Math.sin(t*3)*3,elR:-6,headR:-5}),
 kaget:(t)=>{const j=Math.max(0,Math.sin(Math.min(t,.35)/.35*Math.PI))*26;return{bob:-j,shL:120,shR:120,elL:-40,elR:-40,shake:t<.8?Math.sin(t*60)*3:0,hipL:-8,hipR:8}},
 takut:(t)=>({bob:4,shL:30,shR:30,elL:-130,elR:-130,shake:Math.sin(t*55)*2.5,lean:-3,hipL:-6,hipR:6,knL:12,knR:12}),
 bicara:(t)=>({bob:Math.sin(t*2.2)*1.5,shL:6,elL:-4,shR:35+Math.sin(t*3)*12,elR:-60+Math.sin(t*2.3)*20,headR:Math.sin(t*2.6)*3,talk:1}),
 angguk:(t)=>({bob:Math.sin(t*2.2)*1.5,shL:6,shR:6,elL:-4,elR:-4,headY:Math.max(0,Math.sin(t*7))*7}),
 geleng:(t)=>({bob:Math.sin(t*2.2)*1.5,shL:6,shR:6,elL:-4,elR:-4,headR:Math.sin(t*9)*9}),
 lompat:(t)=>{const k=(t%1.1)/1.1,j=Math.max(0,Math.sin(k*Math.PI))*90;return{bob:-j,shL:60+j*.8,shR:60+j*.8,elL:-30,elR:-30,knL:j>5?35:0,knR:j>5?35:0,hipL:j>5?-25:0,hipR:j>5?25:0}},
 sorak:(t)=>({bob:-Math.abs(Math.sin(t*6))*12,shL:160,shR:160,elL:-10+Math.sin(t*12)*8,elR:-10-Math.sin(t*12)*8,talk:1}),
 pikir:(t)=>({bob:Math.sin(t*2)*1.5,shL:30,elL:-120,shR:6,elR:-4,headR:6+Math.sin(t*1.5)*2}),
 sedih:(t)=>({bob:3+Math.sin(t*1.6)*1,shL:2,shR:2,elL:-2,elR:-2,headR:0,headY:6,lean:2}),
 marah:(t)=>({bob:Math.sin(t*14)*2,shL:35,shR:35,elL:-95,elR:-95,shake:Math.sin(t*40)*1.5}),
 senter:(t)=>({bob:Math.sin(t*2.2)*1.5,shL:6,elL:-4,shR:70+Math.sin(t*1.6)*12,elR:-20,headR:Math.sin(t*1.6)*3}),
 angkat:(t)=>({bob:Math.sin(t*2.2)*1.5,shL:6,elL:-4,shR:95,elR:-75}),
 duduk:(t)=>({bob:58,hipL:-80,hipR:80,knL:90,knR:-90,shL:10,shR:10,elL:-40,elR:-40}),
 tidur:(t)=>({bob:2,shL:4,shR:4,elL:-2,elR:-2,headR:8,eyesClosed:1})
};
const EKSP={
 netral:{brow:0,mouth:'datar',eye:1},senang:{brow:-2,mouth:'senyum',eye:1},tertawa:{brow:-3,mouth:'tawa',eye:.6},
 kaget:{brow:-9,mouth:'o',eye:1.35,pupil:.6},takut:{brow:-6,browTilt:10,mouth:'gigi',eye:1.25,pupil:.55,sweat:1},
 sedih:{brow:-2,browTilt:12,mouth:'sedih',eye:.9,tear:1},marah:{brow:2,browTilt:-14,mouth:'marah',eye:.95},
 bingung:{brow:-4,browTilt:8,mouth:'miring',eye:1},licik:{brow:2,browTilt:-8,mouth:'seringai',eye:.7},jijik:{brow:-1,browTilt:-6,mouth:'miring',eye:.8}
};
function mulut(J,pr,jenis,open){const R=pr.R,y=pr.hy+R*.58,w=R*.32;let d;
 switch(jenis){case'senyum':d=`M${-w},${y-3} C${-w*.5},${y+w*.8} ${w*.5},${y+w*.8} ${w},${y-3} C${w*.5},${y+w*.25} ${-w*.5},${y+w*.25} ${-w},${y-3}Z`;break;
 case'tawa':d=`M${-w*1.1},${y-4} C${-w},${y+w*1.4} ${w},${y+w*1.4} ${w*1.1},${y-4}Z`;break;
 case'o':d=`M0,${y-w*.55} C${w*.6},${y-w*.55} ${w*.6},${y+w*.9} 0,${y+w*.9} C${-w*.6},${y+w*.9} ${-w*.6},${y-w*.55} 0,${y-w*.55}Z`;break;
 case'gigi':d=`M${-w*1.1},${y} L${w*1.1},${y} L${w},${y+w*.5} L${-w},${y+w*.5}Z`;break;
 case'sedih':d=`M${-w},${y+w*.5} C${-w*.4},${y-w*.2} ${w*.4},${y-w*.2} ${w},${y+w*.5}`;break;
 case'marah':d=`M${-w},${y+w*.3} C${-w*.4},${y-w*.1} ${w*.4},${y-w*.1} ${w},${y+w*.3} L${w*.8},${y+w*.5} L${-w*.8},${y+w*.5}Z`;break;
 case'miring':d=`M${-w},${y+w*.2} L${w},${y-w*.15}`;break;
 case'seringai':d=`M${-w},${y-w*.1} C${0},${y+w*.5} ${w*.6},${y+w*.3} ${w*1.1},${y-w*.4}`;break;
 default:d=`M${-w*.7},${y+2} L${w*.7},${y+2}`}
 if(open>0.05&&(jenis==='datar'||jenis==='senyum'||jenis==='netral'))d=`M${-w*.7},${y} C${-w*.6},${y+w*1.1*open} ${w*.6},${y+w*1.1*open} ${w*.7},${y}Z`;
 J.mouth.setAttribute('d',d);J.mouth.setAttribute('fill',/(sedih|miring|seringai|datar)/.test(jenis)&&!(open>.05)?'none':'#7a2028')}
function poseAt(nama,t){const f=AKSI[nama]||AKSI.diam;return Object.assign({bob:0,lean:0,hipL:0,hipR:0,knL:0,knR:0,shL:6,shR:6,elL:-4,elR:-4,headR:0,headY:0,shake:0,talk:0},f(t))}
function tokohUpd(c,t,st){const J=c.J,pr=c.pr;st=st||{};
 // aksi berbobot (crossfade 0.25 dtk): st.aksi = [[t0,'jalan'],[2,'kaget']]
 const A=st.aksi||[[0,'diam']];let i=0;for(let k=0;k<A.length;k++)if(t>=A[k][0])i=k;
 const cur=poseAt(A[i][1],t-A[i][0]);let p=cur;
 if(i>0){const w=prog(t,A[i][0],A[i][0]+.25);if(w<1){const pv=poseAt(A[i-1][1],t-A[i-1][0]);p={};for(const k in cur)p[k]=lerp(pv[k]||0,cur[k]||0,ease.inOut(w))}}
 const E=st.ekspresi||[[0,'netral']];let ei=0;for(let k=0;k<E.length;k++)if(t>=E[k][0])ei=k;const ex=EKSP[E[ei][1]]||EKSP.netral;
 // posisi
 const x=st.x!=null?st.x:0,y=st.y!=null?st.y:0,s=st.s||1,hd=st.hadap||1;
 c.root.setAttribute('transform',`translate(${x+(p.shake||0)} ${y}) scale(${s*hd} ${s})`);
 c.root.setAttribute('opacity',st.op==null?1:st.op);
 c.J.head.parentNode.setAttribute('transform',`translate(0 ${p.bob}) rotate(${p.lean} 0 ${pr.hp})`);
 const r=(e,a,px=0,py=0)=>e.setAttribute('transform',`translate(${px} ${py}) rotate(${a})`);
 r(J.hipL,p.hipL,-pr.hw*.5,pr.hp);r(J.hipR,p.hipR,pr.hw*.5,pr.hp);r(J.kneeL,-p.knL,0,pr.th);r(J.kneeR,p.knR,0,pr.th);
 r(J.shL,p.shL,-(pr.sw-4),pr.sh+8);r(J.shR,-p.shR,pr.sw-4,pr.sh+8);r(J.elL,p.elL,0,pr.ua);r(J.elR,-p.elR,0,pr.ua);
 J.head.setAttribute('transform',`translate(0 ${p.headY}) rotate(${p.headR} 0 ${pr.sh})`);
 const lk=(st.lihat||0)*pr.R*.22;J.fz.setAttribute('transform',`translate(${lk} 0)`);
 // mata + kedip
 const blink=(p.eyesClosed||((t+(st.seed||0))%3.7)<.12)?1:0;
 J.eyes.forEach(e=>{if(!e.w)return;const er=parseFloat(e.w.getAttribute('rx'));e.g.setAttribute('transform',`translate(${e.sd*pr.R*.38} ${pr.hy+pr.R*.08}) scale(${ex.eye}) translate(${-e.sd*pr.R*.38} ${-(pr.hy+pr.R*.08)})`);
  e.p.setAttribute('r',er*.48*(ex.pupil||1));e.p.setAttribute('cx',e.sd*pr.R*.38+(st.lihat||0)*er*.35);e.lid.setAttribute('height',blink?er*2.6:0)});
 J.brows.forEach((b,k)=>{const sd=k?1:-1;b.setAttribute('transform',`translate(0 ${ex.brow||0}) rotate(${(ex.browTilt||0)*sd} ${sd*pr.R*.38} ${pr.hy-pr.R*.3})`)});
 const open=p.talk?Math.abs(Math.sin(t*13))*.7+Math.abs(Math.sin(t*7.3))*.3:0;mulut(J,pr,ex.mouth,open);
 J.sweat.setAttribute('opacity',ex.sweat?1:0);J.sweat.setAttribute('transform',`translate(0 ${(t*30)%40})`);
 J.tear.setAttribute('opacity',ex.tear?.9:0);J.tear.setAttribute('transform',`translate(0 ${(t*40)%60})`);
 if(J.beam)J.beam.setAttribute('opacity',st.nyala===0?0:.9);if(J.glow)J.glow.setAttribute('opacity',.6+.25*Math.sin(t*11)*Math.sin(t*7))}

/* animas-luby · properti — benda. Semua: ASET.nama(parent, opsi) -> {g, upd(t)}. Titik (0,0) = dasar benda di tanah. */
const ASET={};
const A_=(fn)=>(p,o)=>{const g=h('g',{},p);const r=fn(g,o||{})||{};r.g=g;r.upd=r.upd||(()=>{});return r};
ASET.tenda=A_((g,o)=>{const c=o.warna||'#e0a32e';P('M-220,0 L0,-230 L220,0Z',c,g);P('M0,-230 L60,0 L-60,0Z',shade(c,.75),g);
 const L=h('path',{d:'M0,-200 L45,-4 L-45,-4Z',fill:'#ffe08a',opacity:0},g);let rip;if(o.robek)rip=h('path',{d:'M-150,-80 L-120,-110 L-132,-130 L-95,-150 L-110,-175',fill:'none',stroke:'#141018','stroke-width':12,'stroke-linecap':'round'},g);
 return{upd(t){L.setAttribute('opacity',o.nyala?.55+.25*Math.sin(t*12)*Math.sin(t*5):0);if(rip){const k=o.robekT==null?1:prog(t,o.robekT,o.robekT+.8);rip.setAttribute('stroke-dasharray',300);rip.setAttribute('stroke-dashoffset',300*(1-k))}}}});
ASET.pohon=A_((g,o)=>{const j=o.jenis||'cemara',c=o.warna;
 if(j==='cemara'){P('M-14,0 v-60 h28 v60Z','#5a3a24',g);[[0,-330,80],[0,-240,110],[0,-150,140]].forEach(([x,y,w])=>P(`M${-w},${y+120} L0,${y} L${w},${y+120} C${w*.4},${y+105} ${-w*.4},${y+105} ${-w},${y+120}Z`,c||'#1f5a3a',g));
  if(o.salju)[[0,-330,55],[0,-240,75]].forEach(([x,y,w])=>h('path',{d:`M${-w},${y+80} L0,${y} L${w},${y+80} C${w*.3},${y+60} ${-w*.3},${y+70} ${-w},${y+80}Z`,fill:'#fff',opacity:.9},g))}
 else if(j==='bulat'){P('M-18,0 C-16,-60 -14,-120 -10,-160 h20 C14,-120 16,-60 18,0Z','#7a4f2c',g);[[-70,-200,85],[70,-210,85],[0,-280,100],[0,-190,95]].forEach(([x,y,r])=>h('circle',Object.assign({cx:x,cy:y,r},ST(c||'#4fae5a')),g))}
 else if(j==='kelapa'){P('M-10,0 C0,-120 30,-260 60,-380 l18,4 C50,-260 22,-120 12,0Z','#9a6a3a',g);const top=h('g',{transform:'translate(68 -380)'},g);for(let k=0;k<6;k++)P(`M0,0 C40,-30 110,-20 150,30 C100,0 50,-5 0,10Z`,c||'#3f9a4a',h('g',{transform:`rotate(${k*60})`},top),.8);return{upd(t){top.setAttribute('transform',`translate(68 -380) rotate(${Math.sin(t*1.3)*5})`)}}}
 else if(j==='kering'){P('M-14,0 C-10,-80 -12,-160 -4,-240 h10 C10,-160 12,-80 16,0Z','#4a3a30',g);[[-4,-150,-90,-230],[4,-190,80,-280],[0,-235,-50,-320],[2,-110,70,-170]].forEach(([a,b,c2,d])=>P(`M${a},${b} Q${(a+c2)/2},${b-30} ${c2},${d}`,'none',g,1.6))}
 else if(j==='sakura'){P('M-14,0 C-12,-80 -10,-140 -6,-180 h14 C12,-140 14,-80 16,0Z','#6a4030',g);[[-80,-220,80],[80,-230,80],[0,-300,95],[0,-210,90]].forEach(([x,y,r])=>h('circle',Object.assign({cx:x,cy:y,r},ST(c||'#f7b6cf')),g))}
 const tg=g;return{upd(t){tg.firstChild&&0}}});
ASET.gunung=A_((g,o)=>{const c=o.warna||TH.jauh,w=o.lebar||600,hh=o.tinggi||500;P(`M${-w/2},0 L${-w*.1},${-hh} L${w/2},0Z`,c,g);if(o.salju!==false)P(`M${-w*.1},${-hh} L${-w*.22},${-hh*.7} L${-w*.13},${-hh*.74} L${-w*.05},${-hh*.66} L${w*.04},${-hh*.76}Z`,'#f4f8ff',g,.7)});
ASET.batu=A_((g,o)=>{const c=o.warna||'#8a8f9c',w=o.lebar||120;P(`M${-w/2},0 C${-w/2},${-w*.5} ${-w*.2},${-w*.7} ${w*.1},${-w*.65} C${w*.45},${-w*.6} ${w*.55},${-w*.25} ${w/2},0Z`,c,g);h('path',{d:`M${-w*.15},${-w*.5} C0,${-w*.58} ${w*.2},${-w*.5} ${w*.3},${-w*.35}`,fill:'none',stroke:shade(c,1.3),'stroke-width':6,'stroke-linecap':'round'},g)});
ASET.rumah=A_((g,o)=>{const c=o.warna||'#f2e3c6',a=o.atap||'#c2452d';P('M-170,0 v-200 h340 v200Z',c,g);P('M-200,-195 L0,-330 L200,-195Z',a,g);P('M-35,0 v-110 h70 v110Z','#7a4a2c',g);
 const w=[];[[-120,-150],[60,-150]].forEach(([x,y])=>w.push(P(`M${x},${y} h60 v55 h-60Z`,'#9fd8ff',g)));return{upd(t){w.forEach(e=>e.setAttribute('fill',o.malam?(Math.sin(t*.7)>-.8?'#ffd27a':'#c99a3a'):'#9fd8ff'))}}});
ASET.kastil=A_((g,o)=>{const c=o.warna||'#2c3142';[[-190,-260,110],[-55,-380,120],[90,-270,100]].forEach(([x,y,w])=>{P(`M${x},0 v${y} h${w} v${-y}Z`,c,g);P(`M${x-14},${y} L${x+w/2},${y-150} L${x+w+14},${y}Z`,shade(c,.8),g)});P('M-210,0 v-150 h420 v150Z',c,g);
 const W=[];[[-160,-200],[-20,-300],[-20,-200],[120,-220],[-140,-110],[60,-110],[150,-110]].forEach(([x,y])=>W.push(P(`M${x},${y+50} L${x},${y+14} Q${x+14},${y} ${x+28},${y+14} L${x+28},${y+50}Z`,'#ffa53a',g,.6)));
 return{upd(t){W.forEach((w,i)=>w.setAttribute('fill',Math.sin(t*9+i*1.7)>.85?'#ffd27a':'#ffa53a'))}}});
ASET.api_unggun=A_((g,o)=>{const gl=h('circle',{cy:-60,r:o.besar||170,fill:'url(#glowO)'},g);P('M-90,0 L90,-30 M-90,-30 L90,0','none',g,4);h('path',{d:'M-90,-4 L90,-28 M-90,-28 L90,-4',stroke:'#6b4226','stroke-width':22,'stroke-linecap':'round'},g);
 const F=[0,1,2].map(i=>h('path',{fill:['#ff7a2a','#ffb23a','#fff2a0'][i],stroke:i?'none':TH.ol,'stroke-width':i?0:OLW(.7)},g));const E=[];const R=rng(5);for(let i=0;i<10;i++)E.push([h('circle',{r:4,fill:'#ffb24a'},g),R()*90-45,R()]);
 return{upd(t){const pad=o.padam?prog(t,o.padam,o.padam+3):0,k=1-pad;gl.setAttribute('opacity',(.55+.3*Math.sin(t*9)*Math.sin(t*5.3))*k);
  F.forEach((f,i)=>{const s=(1-i*.3)*k,w=60*s,hh=(150+Math.sin(t*10+i)*20)*s;f.setAttribute('d',`M${-w},-20 C${-w},${-hh*.5} ${Math.sin(t*7+i)*20},${-hh*.7} ${Math.sin(t*6+i)*15},${-hh} C${w*.3},${-hh*.6} ${w},${-hh*.45} ${w},-20Z`)});
  E.forEach(([e,x,ph])=>{const q=(t*.6+ph)%1;at(e,{cx:x+Math.sin(t*3+ph*9)*14,cy:-40-q*260,opacity:(1-q)*(pad<1?1:.3)})})}}});
ASET.lentera=A_((g,o)=>{const gl=h('circle',{cy:-60,r:150,fill:'url(#glowO)'},g);P('M-28,-12 h56 v-90 h-56Z','#ffd27a',g);P('M-34,-102 h68 v-14 h-68Z M-34,-12 h68 v12 h-68Z','#3a3a3a',g);h('path',{d:'M-20,-116 C-20,-150 20,-150 20,-116',fill:'none',stroke:TH.ol,'stroke-width':6},g);return{upd(t){gl.setAttribute('opacity',.6+.3*Math.sin(t*11)*Math.sin(t*6))}}});
ASET.papan=A_((g,o)=>{P('M-10,0 v-200 h20 v200Z','#6b4a2e',g);P('M-170,-260 h340 v110 h-340Z',o.warna||'#8a6a44',g);if(o.teks)h('text',{y:-192,'text-anchor':'middle','font-size':o.ukuran||44,'font-weight':900,fill:'#fff',text:o.teks},g);if(o.teks2)h('text',{y:-160,'text-anchor':'middle','font-size':30,'font-weight':800,fill:'#ffd27a',text:o.teks2},g)});
ASET.awan=A_((g,o)=>{const c=o.warna||'#fff',k=o.besar||1;[[0,0,90],[80,-30,70],[160,0,85],[80,20,80]].forEach(([x,y,r])=>h('ellipse',{cx:x*k,cy:y*k,rx:r*k,ry:r*.55*k,fill:c,opacity:o.op||1},g))});
ASET.bulan=A_((g,o)=>{const r=o.r||150;h('circle',{r:r*2,fill:'url(#glowW)',opacity:.7},g);h('circle',{r,fill:'#eef3fb'},g);[[-.3,-.25,.2],[.35,.3,.14],[-.05,.45,.1],[.4,-.35,.09]].forEach(([x,y,q])=>h('circle',{cx:x*r,cy:y*r,r:q*r,fill:'#c9d5e6'},g));if(o.sabit)h('circle',{cx:r*.45,cy:-r*.2,r:r*.95,fill:TH.langit[0]},g);return{upd(t){g.firstChild.setAttribute('opacity',.55+.15*Math.sin(t*1.6))}}});
ASET.matahari=A_((g,o)=>{const r=o.r||120;const ray=h('g',{},g);for(let i=0;i<12;i++)h('path',{d:`M-12,${-r-20} L0,${-r-70} L12,${-r-20}Z`,fill:'#ffd23f',transform:`rotate(${i*30})`},ray);h('circle',Object.assign({r},ST('#ffd23f')),g);return{upd(t){ray.setAttribute('transform',`rotate(${t*10})`)}}});
ASET.meja=A_((g,o)=>{const c=o.warna||'#9a6a3a',w=o.lebar||360;P(`M${-w/2},-200 h${w} v28 h${-w}Z`,c,g);P(`M${-w/2+20},-172 v172 h22 v-172Z M${w/2-42},-172 v172 h22 v-172Z`,shade(c,.8),g)});
ASET.lampu_meja=A_((g,o)=>{const gl=h('circle',{cx:30,cy:-120,r:220,fill:'url(#glowO)'},g);P('M-40,0 h80 v-14 h-80Z','#3a3a3a',g);P('M0,-14 L-10,-140 L60,-200','none',g,1.4);P('M30,-230 L110,-190 L80,-150 L20,-180Z',o.warna||'#d8432f',g);return{upd(t){gl.setAttribute('opacity',.5+.08*Math.sin(t*3))}}});
ASET.buku=A_((g,o)=>{const c=o.warna||'#2f7fd1';P('M-90,0 L-90,-20 L90,-20 L90,0Z','#f5f0e1',g,.7);P('M-95,-20 L-95,-40 L95,-40 L95,-20Z',c,g,.7);if(o.buka){g.innerHTML='';P('M0,-10 C-40,-30 -90,-30 -120,-20 L-120,-120 C-90,-130 -40,-130 0,-110Z','#fff',g);P('M0,-10 C40,-30 90,-30 120,-20 L120,-120 C90,-130 40,-130 0,-110Z','#fff',g);for(let i=0;i<4;i++){h('line',{x1:-100,y1:-100+i*18,x2:-20,y2:-95+i*18,stroke:'#999','stroke-width':4},g);h('line',{x1:20,y1:-95+i*18,x2:100,y2:-100+i*18,stroke:'#999','stroke-width':4},g)}}});
ASET.hp=A_((g,o)=>{P('M-60,0 h120 v-230 h-120Z','#222',g);const sc=h('rect',{x:-50,y:-215,width:100,height:195,rx:8,fill:o.layar||'#4fb3ff'},g);return{upd(t){sc.setAttribute('opacity',.85+.15*Math.sin(t*4))}}});
ASET.kaca_pembesar=A_((g,o)=>{h('line',{x1:40,y1:-40,x2:110,y2:30,stroke:'#6b4226','stroke-width':26,'stroke-linecap':'round'},g);h('circle',Object.assign({cx:0,cy:-80,r:70},ST('#cfe9ff')),g);h('path',{d:'M-35,-110 C-20,-130 10,-135 25,-125',stroke:'#fff','stroke-width':8,fill:'none','stroke-linecap':'round'},g)});
ASET.radiasi=A_((g,o)=>{const gl=h('circle',{r:330,fill:'url(#glowG)'},g);const s=h('g',{},g);h('circle',Object.assign({r:200},ST('#e6d43a')),s);for(let i=0;i<3;i++){const a=i*120-90,a1=(a-30)*Math.PI/180,a2=(a+30)*Math.PI/180;h('path',{d:`M${40*Math.cos(a1)},${40*Math.sin(a1)} L${170*Math.cos(a1)},${170*Math.sin(a1)} A170,170 0 0 1 ${170*Math.cos(a2)},${170*Math.sin(a2)} L${40*Math.cos(a2)},${40*Math.sin(a2)}Z`,fill:TH.ol},s)}h('circle',{r:28,fill:TH.ol},s);return{upd(t){s.setAttribute('transform',`rotate(${t*20})`);gl.setAttribute('opacity',.4+.4*Math.abs(Math.sin(t*5)))}}});
ASET.papan_bukti=A_((g,o)=>{P('M-300,0 v-420 h600 v420Z','#a87a4a',g);const R=rng(o.seed||3),pins=[];for(let i=0;i<6;i++){const x=-240+(i%3)*200+R()*30,y=-360+Math.floor(i/3)*190+R()*20;P(`M${x},${y} h120 v140 h-120Z`,['#f5f0e1','#e8e0c8','#fff'][i%3],h('g',{transform:`rotate(${R()*10-5} ${x+60} ${y+70})`},g),.6);pins.push([x+60,y+6])}
 const L=h('path',{d:'M'+pins.map(p=>p.join(',')).join(' L'),fill:'none',stroke:'#d8232d','stroke-width':5},g);pins.forEach(([x,y])=>h('circle',{cx:x,cy:y,r:10,fill:'#d8232d',stroke:TH.ol,'stroke-width':3},g));
 return{upd(t){L.setAttribute('stroke-dasharray',3000);L.setAttribute('stroke-dashoffset',3000*(1-prog(t,o.tali||0,(o.tali||0)+2)))}}});
ASET.ufo=A_((g,o)=>{const b=h('path',{d:'M-90,0 L-260,700 L260,700 L90,0Z',fill:'url(#glowB)',opacity:0},g);P('M-160,0 C-160,-50 160,-50 160,0 C160,40 -160,40 -160,0Z','#9aa3b5',g);P('M-75,-24 C-65,-100 65,-100 75,-24Z','#9fe0ff',g);const L=[];for(let i=0;i<5;i++)L.push(h('circle',{cx:-110+i*55,cy:6,r:10,fill:'#ffd23f'},g));
 return{upd(t){L.forEach((l,i)=>l.setAttribute('fill',Math.sin(t*8+i)>0?'#ffd23f':'#ff5a5a'));b.setAttribute('opacity',o.sinar?.5+.2*Math.sin(t*6):0)}}});
ASET.hantu=A_((g,o)=>{h('ellipse',{cy:-100,rx:130,ry:160,fill:'url(#glowW)',opacity:.35},g);const b=h('path',{d:'M0,-230 C50,-230 70,-160 64,-110 C60,-60 76,-20 38,20 C26,-12 12,6 0,40 C-12,6 -30,0 -44,30 C-70,-20 -60,-60 -64,-110 C-70,-160 -50,-230 0,-230Z',fill:'#eef6ff',opacity:.85,stroke:'#cfe6ff','stroke-width':3},g);
 [[-20,-160,10,15],[20,-160,10,15],[0,-118,12,17]].forEach(([x,y,a,c])=>h('ellipse',{cx:x,cy:y,rx:a,ry:c,fill:'#1d2a3a'},g));return{upd(t){g.setAttribute('opacity',.75+.2*Math.sin(t*2.3))}}});
ASET.kucing=A_((g,o)=>{const c=o.warna||'#f0a040';const ek=h('path',{d:'M50,-40 C110,-60 120,-130 90,-150',fill:'none',stroke:TH.ol,'stroke-width':22+OLW()*2,'stroke-linecap':'round'},g);const ek2=h('path',{d:'M50,-40 C110,-60 120,-130 90,-150',fill:'none',stroke:c,'stroke-width':22,'stroke-linecap':'round'},g);
 P('M-60,0 C-70,-70 60,-80 60,0Z',c,g);const hd=h('g',{},g);P('M-70,-110 L-60,-160 L-30,-130 L30,-130 L60,-160 L70,-110 C80,-60 -80,-60 -70,-110Z',c,hd);[-25,25].forEach(x=>h('ellipse',{cx:x,cy:-100,rx:7,ry:11,fill:TH.ol},hd));h('path',{d:'M-8,-82 L8,-82 L0,-74Z',fill:'#ff8a8a'},hd);
 return{upd(t){const d=`M50,-40 C110,-60 ${120+Math.sin(t*3)*20},-130 ${90+Math.sin(t*3)*30},-150`;ek.setAttribute('d',d);ek2.setAttribute('d',d);hd.setAttribute('transform',`rotate(${Math.sin(t*1.5)*4} 0 -60)`)}}});
ASET.burung=A_((g,o)=>{const c=o.warna||'#2b2b35';const w=[h('path',{fill:c},g),h('path',{fill:c},g)];h('ellipse',{rx:22,ry:12,fill:c},g);return{upd(t){const a=Math.sin(t*(o.kepak||14))*22;w[0].setAttribute('d',`M0,0 C-20,${-20-a} -50,${-10-a} -60,${-a}Z`);w[1].setAttribute('d',`M0,0 C20,${-20-a} 50,${-10-a} 60,${-a}Z`)}}});
ASET.mobil=A_((g,o)=>{const c=o.warna||'#d8432f';P('M-200,-50 C-200,-90 -170,-100 -120,-104 L-80,-170 L80,-170 L130,-104 C180,-100 200,-90 200,-50 L200,-30 L-200,-30Z',c,g);P('M-66,-156 L66,-156 L104,-106 L-104,-106Z','#bfe6ff',g,.7);const W=[-120,120].map(x=>{const w=h('g',{transform:`translate(${x} -30)`},g);h('circle',Object.assign({r:40},ST('#2b2b2b')),w);h('circle',{r:16,fill:'#bbb'},w);h('line',{x1:-16,y1:0,x2:16,y2:0,stroke:'#666','stroke-width':5},w);return w});
 return{upd(t){W.forEach((w,i)=>w.setAttribute('transform',`translate(${i?120:-120} -30) rotate(${(o.jalan?t*360:0)})`))}}});
ASET.lampu_jalan=A_((g,o)=>{P('M-8,0 v-420 h16 v420Z','#3a3f4a',g);P('M0,-420 C40,-440 80,-430 90,-410','none',g,1.2);const gl=h('path',{d:'M90,-400 L-40,0 L220,0Z',fill:'url(#glowO)',opacity:.4},g);P('M70,-412 h40 v14 h-40Z','#ffd27a',g,.6);return{upd(t){gl.setAttribute('opacity',.3+.1*Math.sin(t*3))}}});
ASET.pagar=A_((g,o)=>{const n=o.n||6,c=o.warna||'#8a6a44';for(let i=0;i<n;i++)P(`M${i*80-10},0 v-140 l10,-16 l10,16 v140Z`,c,g,.7);P(`M-20,-110 h${n*80} v16 h${-n*80}Z M-20,-50 h${n*80} v16 h${-n*80}Z`,shade(c,.85),g,.7)});
ASET.semak=A_((g,o)=>{const c=o.warna||'#3f8a4a';[[-50,-30,50],[0,-45,60],[55,-30,48]].forEach(([x,y,r])=>h('circle',Object.assign({cx:x,cy:y,r},ST(c)),g));if(o.bunga){const R=rng(o.seed||2);for(let i=0;i<7;i++)h('circle',{cx:R()*160-80,cy:-R()*80-10,r:9,fill:['#ffd23f','#ff6b9a','#fff'][i%3],stroke:TH.ol,'stroke-width':2},g)}});
ASET.termometer=A_((g,o)=>{P('M-30,-60 v-330 C-30,-420 30,-420 30,-390 v330Z','#fff',g);h('circle',Object.assign({cy:-30,r:55},ST(o.warna||'#2f7fd1')),g);const m=h('rect',{x:-14,y:-380,width:28,height:330,rx:14,fill:o.warna||'#2f7fd1'},g);
 return{upd(t){const v=kf(t,o.kf||[[0,.9],[3,.15]]);m.setAttribute('y',-60-330*v);m.setAttribute('height',330*v)}}});
ASET.jam=A_((g,o)=>{h('circle',Object.assign({cy:-130,r:120},ST('#fff')),g);for(let i=0;i<12;i++)h('line',{x1:0,y1:-230,x2:0,y2:-215,stroke:TH.ol,'stroke-width':6,transform:`rotate(${i*30} 0 -130)`},g);const a=h('line',{x1:0,y1:-130,x2:0,y2:-200,stroke:TH.ol,'stroke-width':10,'stroke-linecap':'round'},g),b=h('line',{x1:0,y1:-130,x2:0,y2:-180,stroke:'#c2452d','stroke-width':8,'stroke-linecap':'round'},g);
 return{upd(t){const sp=o.cepat||60;a.setAttribute('transform',`rotate(${t*sp} 0 -130)`);b.setAttribute('transform',`rotate(${t*sp/12} 0 -130)`)}}});
ASET.tanda=A_((g,o)=>{const tx=h('text',{y:0,'text-anchor':'middle','font-size':o.ukuran||220,'font-weight':900,fill:o.warna||'#ffd23f',stroke:TH.ol,'stroke-width':12,'paint-order':'stroke',style:'font-family:Impact,"Arial Black",system-ui',text:o.isi||'?'},g);return{upd(t){g.setAttribute('transform',(g.getAttribute('data-base')||'')+` rotate(${Math.sin(t*4)*8})`)}}});
ASET.panah=A_((g,o)=>{const c=o.warna||'#ff4f5a';P('M-120,-24 h150 v-36 L120,0 L30,60 v-36 h-150Z',c,g);return{upd(t){g.lastChild.setAttribute('transform',`translate(${Math.sin(t*6)*14} 0)`)}}});
ASET.gelas=A_((g,o)=>{P('M-50,-160 L-40,0 h80 L50,-160Z','#dff3ff',g);const w=h('path',{fill:o.isi||'#7fd0ff',opacity:.8},g);return{upd(t){const y=-60-Math.sin(t*3)*6;w.setAttribute('d',`M-45,${y} C-20,${y-8} 20,${y+8} 45,${y} L40,-4 h-80Z`)}}});
ASET.koin=A_((g,o)=>{const c=h('g',{},g);h('ellipse',Object.assign({cy:-60,rx:60,ry:60},ST('#ffd23f')),c);h('text',{y:-38,'text-anchor':'middle','font-size':64,'font-weight':900,fill:'#b98a1a',text:o.simbol||'$'},c);return{upd(t){c.setAttribute('transform',`scale(${Math.cos(t*4)} 1)`)}}});
ASET.hati=A_((g,o)=>{const p=P('M0,-20 C-90,-90 -60,-170 0,-130 C60,-170 90,-90 0,-20Z',o.warna||'#ff4f6b',g);return{upd(t){const k=1+.08*Math.max(0,Math.sin(t*7));p.setAttribute('transform',`translate(0 -75) scale(${k}) translate(0 75)`)}}});
ASET.bintang=A_((g,o)=>{const p=P('M0,-150 L35,-80 L110,-70 L55,-20 L70,55 L0,20 L-70,55 L-55,-20 L-110,-70 L-35,-80Z',o.warna||'#ffd23f',g);return{upd(t){p.setAttribute('transform',`rotate(${Math.sin(t*2)*10})`)}}});
ASET.petir_ikon=A_((g,o)=>{P('M20,-260 L-70,-100 L0,-100 L-30,20 L80,-150 L10,-150 L50,-260Z',o.warna||'#ffd23f',g)});
ASET.bawang=A_((g,o)=>{const c=o.warna||'#a3456a';P('M0,-10 C-90,-20 -100,-140 0,-200 C100,-140 90,-20 0,-10Z',c,g);h('path',{d:'M0,-195 C-40,-140 -40,-60 0,-12 M0,-195 C40,-140 40,-60 0,-12',fill:'none',stroke:shade(c,.8),'stroke-width':5},g);P('M-6,-200 C-10,-240 0,-260 10,-270 C8,-240 6,-220 6,-200Z','#6fbf5a',g,.7)});
ASET.jalan_setapak=A_((g,o)=>{const c=o.warna||'#b8a088';P(`M-60,0 C-20,-200 ${o.belok||60},-400 20,-600 L60,-600 C${(o.belok||60)+60},-400 40,-200 260,0Z`,c,g,.6)});
ASET.salju_tumpuk=A_((g,o)=>{P(`M-${o.lebar||200},0 C-120,-70 -40,-80 0,-60 C60,-90 140,-60 ${o.lebar||200},0Z`,'#fff',g,.7)});
ASET.jejak=A_((g,o)=>{const n=o.n||14,E=[];for(let i=0;i<n;i++)E.push(h('ellipse',{cx:Math.sin(i*.6)*(o.liuk||70)+(i%2?-22:22),cy:-i*(o.jarak||55),rx:15-i*.4,ry:24-i*.7,fill:o.warna||'#9fb0c8'},g));return{upd(t){E.forEach((e,i)=>e.setAttribute('opacity',prog(t,(o.mulai||0)+i*(o.laju||.2),(o.mulai||0)+i*(o.laju||.2)+.25)))}}});
ASET.longsoran=A_((g,o)=>{const sl=P('M-500,0 C-300,-40 0,-30 150,40 C220,120 260,240 300,320 C100,300 -200,320 -500,300Z','#f4f8ff',g);const pf=[];const R=rng(8);for(let i=0;i<14;i++)pf.push([h('circle',{r:30+R()*50,fill:'#fff',opacity:.8},g),R()*400-100,R()*300,R()]);
 return{upd(t){const s=ease.inOut(prog(t,o.mulai||0,(o.mulai||0)+(o.lama||2.5)));sl.setAttribute('transform',`translate(${s*560} ${s*380})`);pf.forEach(([c,x,y,ph])=>at(c,{cx:x+s*560+Math.sin(t*3+ph*6)*20,cy:y+s*380-ph*80*s,opacity:s>0&&s<1?.85:s>=1?.3:0}))}}});
/* daftar nama untuk katalog */
const DAFTAR_ASET=Object.keys(ASET);

const gelap=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)<90};
/* animas-luby · latar — latar berlapis (parallax).
   latar(svg,{langit:'malam|siang|senja|fajar|badai|ruang|polos', jauh:'gunung|bukit|kota|hutan|laut|tidak', tanah:'salju|rumput|pasir|lantai|aspal|air|tanah', horizon:1250, bulan:[x,y,r], matahari:[x,y], bintang:80, awan:3})
   -> {lapis:{langit,jauh,tengah,tanah}, upd(t,camX)} */
function latar(s,o){const ruang=['ruang','koridor'].includes((o||{}).langit);o=Object.assign({langit:'auto',jauh:ruang?'tidak':'gunung',tanah:ruang?'lantai':'rumput',horizon:1250,awan:ruang?0:3},o||{});const W=CFG.W,H=CFG.H,hz=o.horizon;
 const L={langit:h('g',{},s),jauh:h('g',{},s),tengah:h('g',{},s),tanah:h('g',{},s)};const up=[];
 const lg=o.langitWarna||TH.langit;const gid=LIB.grad(LIB.uid('sky'),'linearGradient',[[0,lg[0]],[.6,lg[1]],[1,lg[2]]],{x1:0,y1:0,x2:0,y2:1});
 if(o.langit==='koridor'){}else if(o.langit==='ruang'){h('rect',{width:W,height:H,fill:o.dinding||'#d9c7a8'},L.langit);h('rect',{y:hz-40,width:W,height:40,fill:shade(o.dinding||'#d9c7a8',.8)},L.langit);
  if(o.jendela!==false){const j=h('g',{transform:'translate(540 520)'},L.langit);P('M-220,-200 h440 v360 h-440Z',o.malam?'#1a2340':'#9fd6ff',j);P('M-6,-200 h12 v360 h-12Z M-220,-26 h440 v12 h-440Z','#7a5a3a',j,.6);if(o.malam)h('circle',{cx:110,cy:-110,r:46,fill:'#eef3fb'},j)}}
 else h('rect',{width:W,height:H,fill:o.langit==='polos'?(o.warna||lg[1]):gid},L.langit);
 if(o.bintang){const R=rng(3);for(let i=0;i<o.bintang;i++){const st=h('circle',{cx:R()*W,cy:R()*hz*.7,r:1.5+R()*2.5,fill:'#fff'},L.langit);const ph=R()*6;up.push(t=>st.setAttribute('opacity',.4+.6*Math.abs(Math.sin(t*1.5+ph))))}}
 if(o.bulan){const b=ASET.bulan(L.langit,{r:o.bulan[2]||130});tf(b.g,o.bulan[0],o.bulan[1]);up.push(b.upd)}
 if(o.matahari){const b=ASET.matahari(L.langit,{});tf(b.g,o.matahari[0],o.matahari[1]);up.push(b.upd)}
 const aw=[];const R=rng(11);for(let i=0;i<(o.awan||0);i++){const a=ASET.awan(L.langit,{warna:gelap(TH.langit[0])?'#363d55':'#ffffff',besar:.8+R()*.8,op:.9});const x0=R()*W,y0=120+R()*(hz*.45);aw.push([a.g,x0,y0,8+R()*14])}
 up.push(t=>aw.forEach(([g,x,y,v])=>tf(g,((x+t*v)%(W+500))-250,y)));
 const jc=o.warnaJauh||TH.jauh;
 if(o.jauh==='gunung'){[[150,1.3,.85],[620,1.7,1],[980,1.2,.9]].forEach(([x,k,c])=>{const m=ASET.gunung(L.jauh,{warna:shade(jc,c),lebar:520*k,tinggi:380*k});tf(m.g,x,hz+10)})}
 if(o.jauh==='bukit'){P(`M-50,${hz+20} C200,${hz-220} 420,${hz-200} 600,${hz-40} C760,${hz-260} 980,${hz-220} 1130,${hz-20} L1130,${hz+40} L-50,${hz+40}Z`,jc,L.jauh)}
 if(o.jauh==='kota'){const R2=rng(4);let x=-20;while(x<W){const w=80+R2()*90,hh=180+R2()*420;P(`M${x},${hz+10} v${-hh} h${w} v${hh}Z`,shade(jc,.8+R2()*.3),L.jauh,.7);for(let yy=hz-hh+30;yy<hz-20;yy+=50)for(let xx=x+16;xx<x+w-20;xx+=32){const wl=h('rect',{x:xx,y:yy,width:14,height:20,fill:'#ffd27a'},L.jauh);const ph=R2()*9;up.push(t=>wl.setAttribute('opacity',(Math.sin(t*.4+ph)>.2)?.85:.15))}x+=w+6}}
 if(o.jauh==='hutan'){for(let i=0;i<11;i++){const p=ASET.pohon(L.jauh,{jenis:'cemara',warna:shade(jc,.9+(i%3)*.08),salju:o.tanah==='salju'});tf(p.g,i*105-20,hz+20,.75+(i%3)*.12)}}
 if(o.jauh==='laut'){h('rect',{y:hz-60,width:W,height:120,fill:o.warnaLaut||'#3a8fd0'},L.jauh);const wv=[];for(let i=0;i<4;i++)wv.push(h('path',{fill:'none',stroke:'#cfefff','stroke-width':5,opacity:.7},L.jauh));up.push(t=>wv.forEach((w,i)=>{let d='';for(let x=-40;x<=W+40;x+=40)d+=(x<-39?'M':'L')+x+','+(hz-40+i*25+Math.sin(x*.03+t*2+i)*6);w.setAttribute('d',d)}))}
 if(o.jauh==='kuburan'){for(let r=0;r<2;r++){const n=ASET.nisan(L.jauh,{n:7,seed:r+3});tf(n.g,540+(r?60:-40),hz+20+r*60,.6+r*.15)}}
 if(o.jauh==='hutan_gelap'){for(let i=0;i<6;i++){const p=(i%2?ASET.pohon:ASET.pohon_seram)(L.jauh,{jenis:'kering',warna:'#1a141c'});tf(p.g,i*200-40,hz+20,.8+(i%3)*.15)}}
 if(o.langit==='koridor'){const c=o.dinding||'#3a3442',v=[540,hz-260];P(`M0,0 L${v[0]-140},${v[1]-200} L${v[0]+140},${v[1]-200} L${W},0Z`,shade(c,.7),L.langit,.6);P(`M0,0 L${v[0]-140},${v[1]-200} L${v[0]-140},${v[1]+120} L0,${H}Z`,c,L.langit,.6);P(`M${W},0 L${v[0]+140},${v[1]-200} L${v[0]+140},${v[1]+120} L${W},${H}Z`,shade(c,.9),L.langit,.6);h('rect',{x:v[0]-140,y:v[1]-200,width:280,height:320,fill:'#05040a'},L.langit);[[.25,-1],[.55,-1],[.25,1],[.55,1]].forEach(([k,sd])=>{const x=sd<0?lerp(0,v[0]-140,k):lerp(W,v[0]+140,k),y0=lerp(0,v[1]-200,k)+lerp(260,40,k),y1=lerp(H,v[1]+120,k)-lerp(80,10,k),w=lerp(160,40,k)*-sd;P(`M${x},${y0} L${x+w},${y0+lerp(30,6,k)} L${x+w},${y1-lerp(30,6,k)} L${x},${y1}Z`,'#2a1e18',L.langit,.5)})}
 const tc={salju:'#eef3f9',rumput:'#7cc56b',pasir:'#ecd39a',lantai:'#a7774a',aspal:'#4a4d57',air:'#3a8fd0',tanah:'#8a6a4a'}[o.tanah]||o.tanah||TH.tanah;
 P(`M-20,${hz} C300,${hz-30} 760,${hz-20} 1100,${hz+10} L1100,${H+20} L-20,${H+20}Z`,o.warnaTanah||tc,L.tanah);
 if(o.tanah==='lantai'){for(let i=0;i<8;i++)h('line',{x1:i*160-200,y1:H,x2:540+(i*160-740)*.3,y2:hz,stroke:shade(tc,.8),'stroke-width':4},L.tanah)}
 if(o.tanah==='aspal'){for(let i=0;i<6;i++)h('rect',{x:i*220-40,y:hz+220,width:120,height:18,fill:'#f2f2f2'},L.tanah)}
 if(o.tanah==='rumput'){const R3=rng(6);for(let i=0;i<40;i++){const x=R3()*W,y=hz+40+R3()*(H-hz-80);h('path',{d:`M${x},${y} l-6,-18 M${x},${y} l0,-22 M${x},${y} l6,-18`,stroke:shade(tc,.75),'stroke-width':4,'stroke-linecap':'round'},L.tanah)}}
 return{lapis:L,upd(t,cx=0){up.forEach(f=>f(t));L.jauh.setAttribute('transform',`translate(${-cx*.3} 0)`);L.tengah.setAttribute('transform',`translate(${-cx*.6} 0)`)}}}

/* animas-luby · efek — partikel & suasana. EFEK.nama(svgAtauDiv, opsi) -> {upd(t)} */
const EFEK={};const W_=()=>CFG.W,H_=()=>CFG.H;
const partikel=(s,n,seed,mk,mv)=>{const R=rng(seed),P_=[];for(let i=0;i<n;i++){const d={x:R()*W_(),y:R()*H_(),v:R(),ph:R()*6.28};d.e=mk(s,d,R);P_.push(d)}return{upd(t){P_.forEach(d=>mv(d,t))}}};
EFEK.salju=(s,o={})=>partikel(s,o.n||70,o.seed||1,(s,d,R)=>h('circle',{r:2+d.v*6,fill:'#fff',opacity:.85},s),(d,t)=>{const v=40+d.v*90,w=o.angin==null?40:o.angin;at(d.e,{cx:(((d.x+t*w+Math.sin(t+d.ph)*20)%W_())+W_())%W_(),cy:(d.y+t*v)%H_()})});
EFEK.hujan=(s,o={})=>partikel(s,o.n||90,o.seed||2,(s,d)=>h('line',{stroke:'#bcd8f0','stroke-width':3,opacity:.6,'stroke-linecap':'round'},s),(d,t)=>{const v=900+d.v*500,y=(d.y+t*v)%H_(),x=(d.x+t*(o.angin||-120))%W_();at(d.e,{x1:(x+W_())%W_(),y1:y,x2:(x+W_())%W_()+(o.angin||-120)*.04,y2:y+40})});
EFEK.kabut=(s,o={})=>{const ys=o.y||[1200,1600],G=ys.map((y,i)=>{const g=h('g',{opacity:o.op||.35},s);const R=rng(i+7);for(let k=0;k<6;k++)h('ellipse',{cx:R()*1500-200,cy:y+R()*120-60,rx:260+R()*200,ry:50+R()*40,fill:o.warna||'#dfe9f7',opacity:.5},g);return g});return{upd(t){G.forEach((g,i)=>g.setAttribute('transform',`translate(${((t*(25+i*12))%300)-150} 0)`))}}};
EFEK.bara=(s,o={})=>partikel(s,o.n||24,o.seed||3,(s,d)=>h('circle',{r:3+d.v*4,fill:'#ffb24a'},s),(d,t)=>{const q=(t*.35+d.v)%1;at(d.e,{cx:(o.x||540)+Math.sin(t*2+d.ph)*80+(d.x-540)*.3,cy:(o.y||1700)-q*900,opacity:(1-q)*.9})});
EFEK.kilau=(s,o={})=>partikel(s,o.n||18,o.seed||4,(s,d)=>h('path',{d:'M0,-18 L4,-4 L18,0 L4,4 L0,18 L-4,4 L-18,0 L-4,-4Z',fill:o.warna||'#fff6b0'},s),(d,t)=>{const k=Math.max(0,Math.sin(t*3+d.ph));d.e.setAttribute('transform',`translate(${d.x} ${d.y*.8}) scale(${k})`)});
EFEK.konfeti=(s,o={})=>partikel(s,o.n||60,o.seed||5,(s,d,R)=>h('rect',{width:16,height:26,fill:['#ff4f8b','#ffd23f','#3ad8ff','#7cff6a','#b98ee8'][Math.floor(R()*5)]},s),(d,t)=>{const t0=o.t||0;if(t<t0){d.e.setAttribute('opacity',0);return}const tt=t-t0,y=-40+tt*(300+d.v*300);d.e.setAttribute('opacity',1);d.e.setAttribute('transform',`translate(${d.x+Math.sin(tt*3+d.ph)*60} ${y}) rotate(${tt*300*d.v})`)});
EFEK.debu=(s,o={})=>partikel(s,o.n||30,o.seed||6,(s,d)=>h('circle',{r:2+d.v*3,fill:o.warna||'#fff',opacity:.4},s),(d,t)=>at(d.e,{cx:(d.x+Math.sin(t*.5+d.ph)*60),cy:(d.y+Math.cos(t*.4+d.ph)*40),opacity:.2+.3*Math.abs(Math.sin(t+d.ph))}));
EFEK.daun=(s,o={})=>partikel(s,o.n||16,o.seed||7,(s,d,R)=>h('path',{d:'M0,0 C10,-14 26,-10 30,0 C26,10 10,14 0,0Z',fill:o.warna||['#e08a2a','#d8432f','#e6c24a'][Math.floor(R()*3)]},s),(d,t)=>{const y=(d.y+t*(80+d.v*60))%H_();d.e.setAttribute('transform',`translate(${(d.x+Math.sin(t*1.5+d.ph)*90)} ${y}) rotate(${t*90+d.ph*50})`)});
EFEK.gelembung=(s,o={})=>partikel(s,o.n||20,o.seed||8,(s,d)=>h('circle',{r:8+d.v*20,fill:'none',stroke:'#cfefff','stroke-width':4,opacity:.7},s),(d,t)=>at(d.e,{cx:d.x+Math.sin(t*2+d.ph)*20,cy:((d.y-t*(80+d.v*80))%H_()+H_())%H_()}));
EFEK.cahaya=(s,o={})=>{const c=h('circle',{cx:o.x||540,cy:o.y||600,r:o.r||400,fill:`url(#${o.warna||'glowW'})`},s);return{upd(t){c.setAttribute('opacity',(o.op||.6)+.2*Math.sin(t*(o.denyut||2)))}}};
EFEK.vinyet=(s)=>{h('rect',{width:W_(),height:H_(),fill:'url(#vig)'},s);return{upd(){}}};
EFEK.garis_cepat=(s,o={})=>partikel(s,o.n||26,o.seed||9,(s,d)=>h('line',{stroke:'#fff','stroke-width':4+d.v*6,opacity:.6,'stroke-linecap':'round'},s),(d,t)=>{const x=((d.x-t*(1600+d.v*1200))%(W_()+400)+W_()+400)%(W_()+400)-200;at(d.e,{x1:x,y1:d.y,x2:x+180+d.v*200,y2:d.y})});
EFEK.petir=(s,o={})=>{const f=h('rect',{width:W_(),height:H_(),fill:'#e8f0ff',opacity:0},s);const b=h('path',{d:'M620,0 L560,300 L640,320 L520,700 L700,360 L610,340 L690,0Z',fill:'#fff',opacity:0},s);return{upd(t){const T=o.t||[1];let k=0;T.forEach(a=>{if(t>=a&&t<a+.5)k=Math.max(k,(Math.sin((t-a)*40)>0?1:.3)*(1-(t-a)*2))});f.setAttribute('opacity',k*.7);b.setAttribute('opacity',k)}}};
/* efek pada div adegan (bukan svg) */
EFEK.kilat=(r,o={})=>{const d=h('div',{style:'position:absolute;inset:0;background:'+(o.warna||'#fff')+';opacity:0;pointer-events:none;z-index:20'},r);return{upd(t){const a=o.t||0;d.style.opacity=t>=a?Math.max(0,.75-(t-a)*2.2):0}}};
EFEK.glitch=(r,o={})=>{const d=h('div',{style:'position:absolute;inset:0;z-index:20;pointer-events:none;mix-blend-mode:screen'},r);const bars=[];for(let i=0;i<6;i++)bars.push(h('div',{style:'position:absolute;left:0;right:0;height:30px;background:#ff2ab0'},d));
 return{upd(t){const on=(o.t||[]).some(a=>t>=a&&t<a+.4);const R=rng(Math.floor(t*24));bars.forEach(b=>{b.style.display=on?'block':'none';b.style.top=R()*CFG.H+'px';b.style.height=8+R()*40+'px';b.style.background=R()>.5?'#ff2ab055':'#2ef2ff55';b.style.transform=`translateX(${R()*60-30}px)`})}}};
EFEK.butir=(r,o={})=>{const c=document.createElement('canvas');c.width=360;c.height=640;const x=c.getContext('2d'),R=rng(o.seed||13),im=x.createImageData(360,640);for(let i=0;i<im.data.length;i+=4){const v=R()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=o.kuat||28}x.putImageData(im,0,0);
 const d=h('div',{style:`position:absolute;inset:0;z-index:19;pointer-events:none;background:url(${c.toDataURL()});background-size:540px 960px;mix-blend-mode:overlay`},r);return{upd(t){const k=Math.floor(t*12)%4;d.style.backgroundPosition=`${k*37}px ${k*53}px`}}};
EFEK.kertas=(r,o={})=>{const c=document.createElement('canvas');c.width=270;c.height=480;const x=c.getContext('2d'),R=rng(21);x.fillStyle='#f3e7cf';x.fillRect(0,0,270,480);for(let i=0;i<5000;i++){x.fillStyle=`rgba(120,90,50,${R()*.08})`;x.fillRect(R()*270,R()*480,1+R()*2,1+R()*2)}
 h('div',{style:`position:absolute;inset:0;z-index:18;pointer-events:none;background:url(${c.toDataURL()});background-size:1080px 1920px;mix-blend-mode:multiply;opacity:${o.op||.5}`},r);return{upd(){}}};

/* animas-luby · paket HOROR · MISTERI · KONSPIRASI — aset, efek, latar tambahan. Kartun, tanpa gore. */
// ---------- HOROR ----------
ASET.rumah_hantu=A_((g,o)=>{const c=o.warna||'#3a3442';P('M-200,0 v-260 h400 v260Z',c,g);P('M-240,-250 L-60,-400 L0,-360 L60,-420 L240,-250Z',shade(c,.7),g);P('M120,-330 v-110 h40 v80Z',shade(c,.8),g,.7);
 const W=[[-150,-210],[60,-210],[-150,-110]].map(([x,y],i)=>{const w=P(`M${x},${y} h80 v70 h-80Z`,'#ffcf5a',g,.7);h('path',{d:`M${x},${y} l80,70 M${x+80},${y} l-40,35`,stroke:TH.ol,'stroke-width':5},g);return w});
 const pt=P('M-35,0 v-120 h70 v120Z','#1a1418',g);const dr=P('M-35,0 v-120 h70 v120Z','#5a3a2a',g,.8);
 return{upd(t){W.forEach((w,i)=>w.setAttribute('fill',Math.sin(t*13+i*2)*Math.sin(t*5.1+i)>.3?'#ffcf5a':'#4a3a2a'));const k=o.pintuT!=null?ease.out(prog(t,o.pintuT,o.pintuT+2)):0;dr.setAttribute('transform',`translate(-35 0) scale(${1-k*.85} 1) translate(35 0)`)}}});
ASET.nisan=A_((g,o)=>{const n=o.n||1,R=rng(o.seed||4);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*150,hh=150+R()*60,r=R()*10-5,gg=h('g',{transform:`translate(${x} 0) rotate(${r})`},g);
 if(R()>.5)P(`M-50,0 v${-hh} C-50,${-hh-60} 50,${-hh-60} 50,${-hh} v${hh}Z`,'#8a8f9c',gg);else P(`M-14,0 v${-hh} h28 v${hh}Z M-55,${-hh+45} h110 v26 h-110Z`,'#8a8f9c',gg);h('path',{d:`M-25,${-hh*.5} h50 M-20,${-hh*.5+20} h40`,stroke:shade('#8a8f9c',.7),'stroke-width':6},gg)}
 P(`M${-n*80},0 C${-n*40},-30 ${n*40},-30 ${n*80},0Z`,'#4a3a30',g,.6)});
ASET.pohon_seram=A_((g,o)=>{const c=o.warna||'#2a2028';P('M-40,0 C-30,-80 -50,-160 -20,-260 C-60,-300 -150,-300 -180,-360 C-120,-330 -60,-330 -10,-300 C-10,-360 -40,-420 -20,-470 C10,-420 20,-360 20,-300 C70,-340 140,-330 190,-390 C170,-320 100,-290 30,-260 C50,-160 40,-80 50,0Z',c,g);
 const e=[[-14,-170],[18,-170]].map(([x,y])=>h('ellipse',{cx:x,cy:y,rx:9,ry:13,fill:'#ffd23f'},g));h('path',{d:'M-20,-130 Q0,-115 20,-130',fill:'none',stroke:'#ffd23f','stroke-width':5},g);
 return{upd(t){e.forEach(x=>x.setAttribute('ry',((t+1)%3.2)<.15?1:13));g.setAttribute('transform',`rotate(${Math.sin(t*1.2)*1.5})`)}}});
ASET.gagak=A_((g,o)=>{const c='#1a1a22';const w=[h('path',{fill:c},g),h('path',{fill:c},g)];P('M-40,0 C-30,-30 30,-30 50,-10 L80,-20 L60,0 C30,20 -30,20 -40,0Z',c,g,.6);h('circle',{cx:40,cy:-14,r:4,fill:'#ff3a3a'},g);
 return{upd(t){const a=o.diam?0:Math.sin(t*(o.kepak||10))*30;w[0].setAttribute('d',`M0,-6 C-20,${-40-a} -70,${-30-a} -90,${-a}Z`);w[1].setAttribute('d',`M10,-6 C30,${-40-a} 80,${-30-a} 100,${-a}Z`)}}});
ASET.kelelawar=A_((g,o)=>{const n=o.n||7,R=rng(o.seed||9),B=[];for(let i=0;i<n;i++){const b=h('path',{fill:'#120e18'},g);B.push([b,R()*600-300,R()*300-150,R()*6])}
 return{upd(t){B.forEach(([b,x,y,ph])=>{const a=Math.sin(t*16+ph)*18,xx=x+Math.sin(t*1.3+ph)*80+t*40,yy=y+Math.cos(t*1.7+ph)*40;b.setAttribute('d',`M${xx},${yy} C${xx-15},${yy-20-a} ${xx-40},${yy-10-a} ${xx-50},${yy+5-a} C${xx-35},${yy} ${xx-20},${yy+6} ${xx},${yy+8} C${xx+20},${yy+6} ${xx+35},${yy} ${xx+50},${yy+5-a} C${xx+40},${yy-10-a} ${xx+15},${yy-20-a} ${xx},${yy}Z`)})}}});
ASET.sarang_laba=A_((g,o)=>{const r=o.r||220,st={fill:'none',stroke:'#e8eef5','stroke-width':3,opacity:.75};for(let i=0;i<8;i++){const a=i/8*Math.PI*2;h('line',Object.assign({x1:0,y1:0,x2:Math.cos(a)*r,y2:Math.sin(a)*r},st),g)}
 for(let k=1;k<=5;k++){let d='';for(let i=0;i<=8;i++){const a=i/8*Math.PI*2,rr=r*k/5;d+=(i?' Q':'M')+(i?`${Math.cos(a-Math.PI/8)*rr*.85},${Math.sin(a-Math.PI/8)*rr*.85} `:'')+`${Math.cos(a)*rr},${Math.sin(a)*rr}`}h('path',Object.assign({d},st),g)}
 const sp=h('g',{},g);const ln=h('line',{x1:0,y1:0,x2:0,y2:0,stroke:'#e8eef5','stroke-width':2},sp);const bd=h('g',{},sp);h('ellipse',{rx:22,ry:26,fill:'#1a1a22'},bd);for(let i=0;i<4;i++){h('path',{d:`M-18,${-12+i*8} C-40,${-24+i*8} -50,${i*10} -46,${10+i*8}`,fill:'none',stroke:'#1a1a22','stroke-width':5},bd);h('path',{d:`M18,${-12+i*8} C40,${-24+i*8} 50,${i*10} 46,${10+i*8}`,fill:'none',stroke:'#1a1a22','stroke-width':5},bd)}h('circle',{cx:-7,cy:-8,r:4,fill:'#ff3a3a'},bd);h('circle',{cx:7,cy:-8,r:4,fill:'#ff3a3a'},bd);
 return{upd(t){const y=kf(t,[[0,0],[(o.turun||1),0],[(o.turun||1)+1.2,r*1.3,'bounce']]);ln.setAttribute('y2',y);bd.setAttribute('transform',`translate(0 ${y}) rotate(${Math.sin(t*2)*8})`)}}});
ASET.lilin=A_((g,o)=>{const gl=h('circle',{cy:-150,r:150,fill:'url(#glowO)'},g);P('M-22,0 v-110 h44 v110Z',o.warna||'#efe6d2',g,.7);h('line',{x1:0,y1:-110,x2:0,y2:-126,stroke:TH.ol,'stroke-width':4},g);const f=h('path',{fill:'#ffb23a',stroke:'#fff2a0','stroke-width':3},g);
 return{upd(t){const pad=o.padam!=null&&t>o.padam;const s=1+.15*Math.sin(t*13)*Math.sin(t*7),sw=Math.sin(t*5)*5;f.setAttribute('d',pad?'':`M0,-126 C-12,-136 -10,${-160*s} ${sw},${-185*s} C10,${-160*s} 12,-136 0,-126Z`);gl.setAttribute('opacity',pad?0:.55+.25*Math.sin(t*11)*Math.sin(t*6))}}});
ASET.boneka=A_((g,o)=>{const hd=h('g',{},g);P('M-45,0 L-35,-110 C-10,-125 10,-125 35,-110 L45,0Z',o.warna||'#c2457a',g);P('M-70,-150 C-70,-230 70,-230 70,-150 C70,-100 -70,-100 -70,-150Z','#f2e6dc',hd);P('M-75,-160 C-80,-240 80,-240 75,-160 C60,-200 -60,-200 -75,-160Z M-75,-160 C-90,-120 -80,-60 -70,-40 L-60,-150Z M75,-160 C90,-120 80,-60 70,-40 L60,-150Z','#2a1a14',hd,.7);
 const e=[-26,26].map(x=>{h('circle',{cx:x,cy:-158,r:15,fill:'#fff',stroke:TH.ol,'stroke-width':3},hd);return h('circle',{cx:x,cy:-158,r:7,fill:'#111'},hd)});h('path',{d:'M-18,-122 C-6,-114 6,-114 18,-122',fill:'none',stroke:'#7a2028','stroke-width':4},hd);h('path',{d:'M30,-170 L40,-130 L34,-110',fill:'none',stroke:'#5a4a4a','stroke-width':3},hd);
 return{upd(t){const k=o.tolehT!=null?ease.inOut(prog(t,o.tolehT,o.tolehT+.6)):0;hd.setAttribute('transform',`rotate(${k*25} 0 -110)`);e.forEach(c=>c.setAttribute('transform',`translate(${k*7} 0)`))}}});
ASET.pintu=A_((g,o)=>{P('M-130,0 v-420 h260 v420Z','#120e14',g);const lt=h('path',{d:'M-120,0 L-120,-410 L-60,-410 L200,200 L-260,200Z',fill:'url(#glowO)',opacity:0},g);const dr=h('g',{},g);P('M-120,0 v-410 h240 v410Z',o.warna||'#6b4226',dr);P('M-90,-380 h180 v150 h-180Z M-90,-200 h180 v170 h-180Z',shade(o.warna||'#6b4226',.85),dr,.6);h('circle',Object.assign({cx:85,cy:-200,r:12},ST('#d9b46a',.6)),dr);
 return{upd(t){const k=ease.inOut(prog(t,o.buka||0,(o.buka||0)+(o.lama||2.5)))*(o.lebar||.7);dr.setAttribute('transform',`translate(-120 0) scale(${1-k} 1) skewY(${k*12}) translate(120 0)`);lt.setAttribute('opacity',k*(.7+.2*Math.sin(t*9)))}}});
ASET.sosok=A_((g,o)=>{const c=o.warna||'#07060a';const b=P('M-50,0 C-60,-200 -70,-420 -40,-520 C-30,-560 30,-560 40,-520 C70,-420 60,-200 50,0Z',c,g,.5);P('M-45,-480 C-120,-380 -130,-260 -150,-150 M45,-480 C120,-380 130,-260 150,-150','none',g,.5);h('path',{d:'M-45,-480 C-120,-380 -130,-260 -150,-150 M45,-480 C120,-380 130,-260 150,-150',fill:'none',stroke:c,'stroke-width':18,'stroke-linecap':'round'},g);
 const e=[-14,14].map(x=>h('ellipse',{cx:x,cy:-505,rx:7,ry:4,fill:o.mata||'#ff2a2a'},g));const gl=h('circle',{cy:-505,r:60,fill:'url(#glowR)',opacity:.4},g);
 return{upd(t){const k=.6+.4*Math.abs(Math.sin(t*1.7));e.forEach(x=>x.setAttribute('opacity',((t+.5)%4)<.12?0:k));gl.setAttribute('opacity',.25*k);g.setAttribute('transform',`translate(${Math.sin(t*.7)*6} 0)`)}}});
ASET.mata_gelap=A_((g,o)=>{const n=o.n||5,R=rng(o.seed||12),E=[];for(let i=0;i<n;i++){const x=R()*800-400,y=R()*500-250,s=.6+R()*.8,gg=h('g',{transform:`translate(${x} ${y}) scale(${s})`},g);const a=[-22,22].map(dx=>h('ellipse',{cx:dx,cy:0,rx:14,ry:8,fill:o.warna||'#ffe14a'},gg));E.push([a,R()*4+(o.mulai||0),R()*3])}
 return{upd(t){E.forEach(([a,t0,ph])=>a.forEach(e=>{const on=t>t0;const bl=((t+ph)%3)<.15;e.setAttribute('ry',on&&!bl?8:0.5);e.setAttribute('opacity',on?1:0)}))}}});
ASET.pocong=A_((g,o)=>{const b=h('g',{},g);P('M-60,0 C-80,-150 -70,-320 -50,-380 C-40,-440 40,-440 50,-380 C70,-320 80,-150 60,0 L35,-20 L0,0 L-35,-20Z','#f4f1ea',b);P('M-38,-430 C-30,-470 -10,-480 0,-500 C10,-480 30,-470 38,-430Z','#f4f1ea',b,.7);
 h('path',{d:'M-60,-150 C-20,-140 20,-140 60,-150 M-58,-330 C-20,-320 20,-320 58,-330',fill:'none',stroke:'#cbbfa8','stroke-width':6},b);P('M-32,-400 C-32,-360 32,-360 32,-400 C32,-430 -32,-430 -32,-400Z','#cfd6c4',b,.6);[-12,12].forEach(x=>h('circle',{cx:x,cy:-398,r:5,fill:'#111'},b));
 return{upd(t){const j=Math.max(0,Math.sin(t*(o.lompat?5:0)))*60;b.setAttribute('transform',`translate(0 ${-j}) rotate(${Math.sin(t*2)*2})`)}}});
ASET.kuntilanak=A_((g,o)=>{const b=h('g',{},g);P('M-70,0 C-60,-120 -60,-260 -50,-320 C-40,-380 40,-380 50,-320 C60,-260 60,-120 70,0 C40,-30 20,10 0,-20 C-20,10 -40,-30 -70,0Z','#f2f0ec',b);
 P('M-55,-330 C-60,-430 60,-430 55,-330 C70,-240 60,-140 50,-80 C40,-150 30,-250 20,-320 L-20,-320 C-30,-250 -40,-150 -50,-80 C-60,-140 -70,-240 -55,-330Z','#14100e',b);P('M-24,-330 C-24,-300 24,-300 24,-330 C24,-370 -24,-370 -24,-330Z','#e8e4dc',b,.5);[-10,10].forEach(x=>h('circle',{cx:x,cy:-336,r:4,fill:'#c00'},b));
 return{upd(t){b.setAttribute('transform',`translate(${Math.sin(t*.9)*20} ${Math.sin(t*1.6)*14-20})`);b.setAttribute('opacity',.85+.15*Math.sin(t*3))}}});
ASET.tengkorak=A_((g,o)=>{const j=h('g',{},g);P('M-60,-60 C-90,-120 -80,-230 0,-230 C80,-230 90,-120 60,-60 C55,-40 40,-30 30,-30 L30,-10 L-30,-10 L-30,-30 C-40,-30 -55,-40 -60,-60Z','#f2ead8',g);[-30,30].forEach(x=>h('ellipse',{cx:x,cy:-120,rx:22,ry:26,fill:'#1a1418'},g));P('M0,-90 L-10,-70 L10,-70Z','#1a1418',g,.4);P('M-34,-14 h68 v26 C-34,20 -34,20 -34,12Z','#f2ead8',j,.8);for(let i=-2;i<=2;i++)h('line',{x1:i*13,y1:-14,x2:i*13,y2:8,stroke:TH.ol,'stroke-width':3},j);
 return{upd(t){j.setAttribute('transform',`translate(0 ${o.bicara?Math.abs(Math.sin(t*9))*10:0})`)}}});
ASET.peti_mati=A_((g,o)=>{P('M-90,0 L-120,-260 L-70,-420 L70,-420 L120,-260 L90,0Z','#5a3424',g);const lid=h('g',{},g);P('M-90,0 L-120,-260 L-70,-420 L70,-420 L120,-260 L90,0Z','#7a4a30',lid);P('M-12,-330 h24 v120 h-24Z M-50,-290 h100 v24 h-100Z','#d9b46a',lid,.6);
 return{upd(t){const k=o.buka!=null?ease.out(prog(t,o.buka,o.buka+1.5)):0;lid.setAttribute('transform',`translate(${k*150} ${-k*30}) rotate(${k*18} 120 0)`)}}});
ASET.sumur=A_((g,o)=>{P('M-150,0 v-160 h300 v160Z','#7a7f8c',g);for(let r=0;r<4;r++)for(let c=0;c<5;c++)h('rect',{x:-150+c*60+(r%2)*30,y:-160+r*40,width:56,height:36,fill:'none',stroke:shade('#7a7f8c',.7),'stroke-width':3},g);P('M-170,-170 h340 v20 h-340Z','#5a5f6a',g);P('M-130,-160 v-200 h18 v200Z M112,-160 v-200 h18 v200Z M-150,-370 h300 v20 h-300Z','#5a3a24',g,.8);
 const ha=h('path',{d:'M-60,-170 C-50,-240 50,-240 60,-170',fill:'none',stroke:'#14100e','stroke-width':20},g);return{upd(t){if(o.tangan)ha.setAttribute('d',`M-60,-170 C-50,${-200-prog(t,o.tangan,o.tangan+2)*80} 50,-240 60,-170`)}}});
ASET.cermin=A_((g,o)=>{P('M-110,0 v-400 C-110,-470 110,-470 110,-400 v400Z','#8a6a3a',g);const m=P('M-85,-20 v-370 C-85,-430 85,-430 85,-390 v370Z','#9fb6c8',g,.6);const s=h('path',{d:'M-20,-20 C-30,-120 -40,-220 -25,-270 C-20,-310 20,-310 25,-270 C40,-220 30,-120 20,-20Z',fill:'#20262e',opacity:0},g);const e=[-8,8].map(x=>h('circle',{cx:x,cy:-282,r:3.5,fill:'#ff3a3a',opacity:0},g));
 h('path',{d:'M-60,-360 L40,-200 M-20,-380 L60,-260',stroke:'#fff','stroke-width':6,opacity:.4},g);return{upd(t){const k=o.muncul!=null?prog(t,o.muncul,o.muncul+1.5):0;s.setAttribute('opacity',k*.85);e.forEach(x=>x.setAttribute('opacity',k))}}});
ASET.lampu_gantung=A_((g,o)=>{const s=h('g',{},g);h('line',{x1:0,y1:-600,x2:0,y2:-120,stroke:'#222','stroke-width':4},s);const gl=h('path',{d:'M0,-100 L-300,500 L300,500Z',fill:'url(#glowO)',opacity:.5},s);P('M-50,-70 C-50,-110 50,-110 50,-70Z','#3a3a3a',s,.7);const b=h('circle',Object.assign({cy:-62,r:16},ST('#ffe7a0',.5)),s);
 return{upd(t){const sw=Math.sin(t*(o.ayun||1.6))*(o.lebar||10);s.setAttribute('transform',`rotate(${sw} 0 -600)`);const on=!(Math.sin(t*23)*Math.sin(t*7.7)>.45);gl.setAttribute('opacity',on?.5:.05);b.setAttribute('fill',on?'#ffe7a0':'#555')}}});
// ---------- MISTERI / BUKTI ----------
ASET.tv_rusak=A_((g,o)=>{P('M-200,0 v-300 h400 v300Z','#5a4a3a',g);P('M-70,-300 L-130,-400 M70,-300 L130,-400','none',g,.8);const sc=h('rect',{x:-170,y:-275,width:280,height:250,rx:20,fill:'#222'},g);const nz=h('g',{},g);const R=rng(1),L=[];for(let i=0;i<30;i++)L.push(h('rect',{x:-170,width:280,height:6,fill:'#fff'},nz));
 [140,140].forEach((x,i)=>h('circle',Object.assign({cx:x+5,cy:-230+i*70,r:18},ST('#8a8a8a',.5)),g));
 return{upd(t){const R2=rng(Math.floor(t*20));L.forEach(l=>{at(l,{y:-275+R2()*244,opacity:R2()*.9,width:280*R2()})});sc.setAttribute('fill',o.wajah&&t>o.wajah?'#2a3a2a':'#333')}}});
ASET.radio_tua=A_((g,o)=>{P('M-180,0 v-220 C-180,-260 180,-260 180,-220 v220Z','#8a5a34',g);P('M-150,-190 h180 v160 h-180Z','#d9c8a0',g,.6);for(let i=0;i<7;i++)h('line',{x1:-140,y1:-170+i*22,x2:20,y2:-170+i*22,stroke:'#6a4a2a','stroke-width':5},g);
 const k=h('circle',Object.assign({cx:110,cy:-110,r:34},ST('#3a3a3a',.6)),g);const W=[1,2,3].map(i=>h('path',{fill:'none',stroke:o.warna||'#9fe8ff','stroke-width':6,'stroke-linecap':'round'},g));
 return{upd(t){W.forEach((w,i)=>{const r=60+((t*90+i*60)%180);w.setAttribute('d',`M${-r*.5},${-260-r*.6} A${r},${r} 0 0 1 ${r*.5},${-260-r*.6}`);w.setAttribute('opacity',1-((t*90+i*60)%180)/180)});k.setAttribute('transform',`rotate(${t*40} 110 -110)`)}}});
ASET.telepon_tua=A_((g,o)=>{const b=h('g',{},g);P('M-140,0 C-140,-80 -110,-140 0,-140 C110,-140 140,-80 140,0Z','#1e1e24',b);h('circle',Object.assign({cy:-60,r:50},ST('#e8e0c8',.6)),b);for(let i=0;i<10;i++){const a=i/10*Math.PI*1.6+.9;h('circle',{cx:Math.cos(a)*34,cy:-60+Math.sin(a)*34,r:7,fill:'#1e1e24'},b)}
 const hs=h('g',{},b);P('M-150,-150 C-150,-200 -110,-200 -100,-170 L100,-170 C110,-200 150,-200 150,-150 C150,-130 110,-130 100,-150 L-100,-150 C-110,-130 -150,-130 -150,-150Z','#2a2a32',hs);
 return{upd(t){const ring=o.dering!=null&&t>o.dering&&((t-o.dering)%2)<1.2;hs.setAttribute('transform',ring?`translate(0 ${-Math.abs(Math.sin(t*40))*12}) rotate(${Math.sin(t*60)*3})`:'');b.setAttribute('transform',ring?`translate(${Math.sin(t*70)*3} 0)`:'')}}});
ASET.perekam=A_((g,o)=>{P('M-200,0 v-200 h400 v200Z','#2a2a30',g);P('M-170,-170 h340 v110 h-340Z','#5a5a64',g,.6);const r=[-80,80].map(x=>{const gg=h('g',{transform:`translate(${x} -115)`},g);h('circle',Object.assign({r:40},ST('#d9d2c4',.6)),gg);for(let i=0;i<6;i++)h('line',{x1:0,y1:0,x2:0,y2:-36,stroke:'#555','stroke-width':4,transform:`rotate(${i*60})`},gg);return gg});
 const rec=h('circle',{cx:150,cy:-30,r:12,fill:'#ff2a2a'},g);return{upd(t){r.forEach((gg,i)=>gg.setAttribute('transform',`translate(${i?80:-80} -115) rotate(${t*(o.putar===false?0:120)})`));rec.setAttribute('opacity',(t%1)<.5?1:.2)}}});
ASET.cctv=A_((g,o)=>{P('M-10,0 v-60 h20 v60Z M-60,-60 h120 v14 h-120Z','#5a5a64',g,.7);const hd=h('g',{transform:'translate(0 -70)'},g);P('M-30,-10 h170 v70 h-170Z','#e8e8ec',hd);P('M140,0 h30 v50 h-30Z','#2a2a30',hd);const l=h('circle',{cx:-10,cy:10,r:7,fill:'#ff2a2a'},hd);
 return{upd(t){hd.setAttribute('transform',`translate(0 -70) rotate(${Math.sin(t*.8)*25})`);l.setAttribute('opacity',(t%1)<.5?1:.2)}}});
ASET.dokumen_rahasia=A_((g,o)=>{const sh_=h('g',{},g);P('M-200,0 v-400 h120 l20,-30 h260 v430Z','#d9b46a',sh_);const pg=h('g',{},sh_);P('M-170,-20 v-360 h340 v360Z','#f5f0e1',pg,.7);
 const R=rng(o.seed||5),bars=[];for(let i=0;i<9;i++){const w=120+R()*170;h('rect',{x:-140,y:-340+i*34,width:w,height:12,fill:'#b8b0a0'},pg);if(R()>.45)bars.push(h('rect',{x:-140+R()*40,y:-344+i*34,width:0,height:20,fill:'#111'},pg))}
 const st=h('g',{transform:'translate(30 -60) rotate(-14)',opacity:0},pg);h('rect',{x:-140,y:-40,width:280,height:70,rx:8,fill:'none',stroke:'#d8232d','stroke-width':8},st);h('text',{y:12,'text-anchor':'middle','font-size':46,'font-weight':900,fill:'#d8232d',style:'font-family:Impact,system-ui',text:o.cap||'TOP SECRET'},st);
 return{upd(t){bars.forEach((b,i)=>b.setAttribute('width',180*ease.out(prog(t,(o.coret||.5)+i*.15,(o.coret||.5)+i*.15+.3))));const k=prog(t,o.stempel||2,(o.stempel||2)+.15);st.setAttribute('opacity',k)}}});
ASET.foto_polaroid=A_((g,o)=>{const R=rng(o.seed||2);P('M-130,0 v-300 h260 v300Z','#fafafa',g,.7);const sc=h('rect',{x:-110,y:-280,width:220,height:210,fill:o.warna||'#5a6a7a'},g);
 const j=o.isi||'sosok';if(j==='sosok')P('M-12,-90 C-16,-150 -20,-200 -12,-220 C-8,-236 8,-236 12,-220 C20,-200 16,-150 12,-90Z','#111',g,.3);if(j==='ufo')P('M-60,-170 C-60,-190 60,-190 60,-170 C60,-155 -60,-155 -60,-170Z M-25,-180 C-20,-210 20,-210 25,-180Z','#ddd',g,.4);if(j==='gunung')P('M-110,-70 L-40,-200 L20,-120 L60,-170 L110,-70Z','#cfd8e6',g,.4);
 h('text',{y:-25,'text-anchor':'middle','font-size':30,fill:'#333',style:'font-family:"Comic Sans MS",cursive',text:o.tulis||'1959'},g);return{upd(t){g.setAttribute('transform',`rotate(${(o.miring||0)+Math.sin(t*1.5)*1.5})`)}}});
ASET.peta=A_((g,o)=>{P('M-300,0 v-420 l200,40 l200,-40 l200,40 v420 l-200,-40 l-200,40Z','#e8d8a8',g);h('path',{d:'M-260,-80 C-180,-200 -60,-140 0,-260 C80,-340 160,-260 260,-320',fill:'none',stroke:'#6aa0c8','stroke-width':8},g);
 const R=rng(o.seed||7);for(let i=0;i<6;i++)h('path',{d:`M${R()*500-250},${-R()*350-30} l20,-30 l20,30Z`,fill:'#8a9a6a',stroke:TH.ol,'stroke-width':3},g);
 const rt=h('path',{d:'M-220,-60 C-120,-120 -40,-60 40,-180 C100,-260 180,-200 200,-300',fill:'none',stroke:'#d8232d','stroke-width':7,'stroke-dasharray':'18 12'},g);const x=h('g',{transform:'translate(200 -300)'},g);h('path',{d:'M-24,-24 L24,24 M24,-24 L-24,24',stroke:'#d8232d','stroke-width':12,'stroke-linecap':'round'},x);const ci=h('circle',{cx:200,cy:-300,r:50,fill:'none',stroke:'#d8232d','stroke-width':6},g);
 return{upd(t){const k=prog(t,o.rute||.5,(o.rute||.5)+2.5);rt.setAttribute('stroke-dasharray',`${1000*k} 2000`);x.setAttribute('opacity',k>.95?1:0);ci.setAttribute('r',50+Math.sin(t*5)*8);ci.setAttribute('opacity',k>.95?1:0)}}});
ASET.buku_kuno=A_((g,o)=>{const gl=h('circle',{cy:-180,r:240,fill:'url(#glowG)',opacity:.4},g);P('M0,-20 C-60,-50 -150,-50 -200,-30 L-200,-250 C-150,-270 -60,-270 0,-240Z M0,-20 C60,-50 150,-50 200,-30 L200,-250 C150,-270 60,-270 0,-240Z','#e8dcc0',g);
 const R=rng(3),S=[];const sym='ᚠᚢᚦᚨᚱᚲᚷᚹ';for(let i=0;i<10;i++){const s=h('text',{x:(i%2?60:-150)+R()*80,y:-210+Math.floor(i/2)*38,'font-size':34,fill:'#3a6a2a',text:sym[Math.floor(R()*sym.length)]},g);S.push(s)}
 return{upd(t){gl.setAttribute('opacity',.3+.25*Math.sin(t*3));S.forEach((s,i)=>s.setAttribute('opacity',.4+.6*Math.abs(Math.sin(t*2+i))))}}});
ASET.bola_kristal=A_((g,o)=>{P('M-90,0 L-70,-50 L70,-50 L90,0Z','#5a3a24',g);const gl=h('circle',{cy:-160,r:200,fill:`url(#${o.cahaya||'glowB'})`,opacity:.5},g);h('circle',Object.assign({cy:-160,r:115},ST('#9fd8ff',.8)),g);const sw=h('path',{fill:'none',stroke:'#fff','stroke-width':8,opacity:.7,'stroke-linecap':'round'},g);
 return{upd(t){const a=t*2;sw.setAttribute('d',`M${Math.cos(a)*60},${-160+Math.sin(a)*40} Q0,-160 ${Math.cos(a+3)*60},${-160+Math.sin(a+3)*40}`);gl.setAttribute('opacity',.4+.25*Math.sin(t*2.5))}}});
ASET.kaca_detektif=A_((g,o)=>ASET.kaca_pembesar(g,o));
// ---------- KONSPIRASI ----------
ASET.alien=A_((g,o)=>{const b=h('g',{},g);P('M-40,0 L-34,-130 C-20,-150 20,-150 34,-130 L40,0Z','#8fb8a0',b);P('M-80,-230 C-90,-330 90,-330 80,-230 C70,-170 20,-140 0,-140 C-20,-140 -70,-170 -80,-230Z','#a8d4b8',b);
 const e=[-1,1].map(s=>h('path',{d:`M${s*14},${-220} C${s*30},${-260} ${s*72},${-265} ${s*66},${-225} C${s*60},${-200} ${s*26},${-195} ${s*14},${-220}Z`,fill:'#111'},b));
 return{upd(t){b.setAttribute('transform',`translate(0 ${Math.sin(t*1.5)*4}) rotate(${Math.sin(t*.9)*4} 0 -140)`);e.forEach(x=>x.setAttribute('opacity',((t+1)%3.5)<.1?.2:1))}}});
ASET.lingkaran_tanaman=A_((g,o)=>{const c={fill:'none',stroke:'#e8d890','stroke-width':14};const G=h('g',{transform:'scale(1 .45)'},g);P('M-460,0 C-460,-260 460,-260 460,0 C460,260 -460,260 -460,0Z','#6a8a3a',G);
 const parts=[h('circle',Object.assign({r:300},c),G),h('circle',Object.assign({r:160},c),G),h('circle',Object.assign({cx:230,cy:-230,r:60},c),G),h('circle',Object.assign({cx:-230,cy:-230,r:60},c),G),h('circle',Object.assign({cx:0,cy:320,r:60},c),G),h('path',Object.assign({d:'M0,-160 L0,-300 M138,80 L260,150 M-138,80 L-260,150'},c),G)];
 return{upd(t){parts.forEach((p,i)=>{p.setAttribute('stroke-dasharray',2000);p.setAttribute('stroke-dashoffset',2000*(1-prog(t,(o.t||0)+i*.35,(o.t||0)+i*.35+.8)))})}}});
ASET.piramida_mata=A_((g,o)=>{const gl=h('circle',{cy:-190,r:260,fill:'url(#glowO)',opacity:.4},g);P('M-230,0 L0,-400 L230,0Z','#c9a64a',g);for(let i=1;i<5;i++)h('line',{x1:-230+i*30,y1:-i*80,x2:230-i*30,y2:-i*80,stroke:shade('#c9a64a',.75),'stroke-width':4},g);
 const top=h('g',{},g);P('M-80,-262 L0,-400 L80,-262Z','#f2d27a',top,.8);P('M-50,-310 C-25,-340 25,-340 50,-310 C25,-280 -25,-280 -50,-310Z','#fff',top,.6);const pu=h('circle',{cy:-310,r:13,fill:TH.ol},top);
 return{upd(t){top.setAttribute('transform',`translate(0 ${-Math.abs(Math.sin(t*1.2))*20})`);pu.setAttribute('cx',Math.sin(t*1.3)*16);gl.setAttribute('opacity',.3+.25*Math.sin(t*2))}}});
ASET.satelit=A_((g,o)=>{const s=h('g',{},g);P('M-40,-40 h80 v80 h-80Z','#d9d9e0',s);P('M-200,-25 h150 v50 h-150Z M50,-25 h150 v50 h-150Z','#2f5fa8',s,.7);for(let i=1;i<4;i++){h('line',{x1:-200+i*38,y1:-25,x2:-200+i*38,y2:25,stroke:'#8ab0e8','stroke-width':3},s);h('line',{x1:50+i*38,y1:-25,x2:50+i*38,y2:25,stroke:'#8ab0e8','stroke-width':3},s)}h('path',{d:'M0,40 L0,80 M-24,95 C-24,70 24,70 24,95',fill:'none',stroke:TH.ol,'stroke-width':6},s);
 return{upd(t){s.setAttribute('transform',`rotate(${Math.sin(t*.4)*12})`)}}});
ASET.menara_sinyal=A_((g,o)=>{P('M-90,0 L-10,-520 L10,-520 L90,0 M-70,-120 L60,-120 M-50,-260 L42,-260 M-30,-390 L24,-390 M-70,-120 L42,-260 L-30,-390','none',g,1.4);h('path',{d:'M-90,0 L-10,-520 L10,-520 L90,0',fill:'none',stroke:'#c2452d','stroke-width':10},g);const l=h('circle',{cy:-530,r:14,fill:'#ff2a2a'},g);
 const W=[0,1,2].map(()=>h('path',{fill:'none',stroke:o.warna||'#2ef2ff','stroke-width':7,'stroke-linecap':'round'},g));
 return{upd(t){l.setAttribute('opacity',(t%1.2)<.4?1:.2);W.forEach((w,i)=>{const q=(t*.8+i/3)%1,r=40+q*260;w.setAttribute('d',`M${-r},${-530-r*.3} A${r},${r} 0 0 1 ${r},${-530-r*.3}`);w.setAttribute('opacity',1-q)})}}});
ASET.helikopter=A_((g,o)=>{const c=o.warna||'#1e2228';P('M-160,-40 C-160,-110 60,-120 120,-70 L300,-80 L310,-60 L120,-30 C60,0 -160,10 -160,-40Z',c,g);P('M-120,-80 C-110,-110 -40,-110 -20,-80Z','#7fb3e0',g,.6);P('M-120,20 h200 M-80,20 v-20 M40,20 v-20','none',g,1);
 const r=h('line',{x1:-260,y1:-130,x2:260,y2:-130,stroke:c,'stroke-width':10,'stroke-linecap':'round'},g);h('line',{x1:0,y1:-115,x2:0,y2:-130,stroke:c,'stroke-width':10},g);const tr=h('line',{x1:300,y1:-120,x2:300,y2:-20,stroke:c,'stroke-width':8},g);const sp=h('path',{d:'M-100,20 L-400,700 L200,700Z',fill:'url(#beam)',opacity:0,transform:'rotate(90 -100 20)'},g);
 return{upd(t){const k=Math.cos(t*40);r.setAttribute('x1',-260*k);r.setAttribute('x2',260*k);tr.setAttribute('transform',`rotate(${t*900} 300 -70)`);sp.setAttribute('opacity',o.sorot?.6:0)}}});
ASET.van_hitam=A_((g,o)=>{const c=o.warna||'#15171c';P('M-260,-40 v-200 C-260,-260 -240,-270 -200,-270 L160,-270 C220,-270 260,-200 260,-120 v80Z',c,g);P('M140,-250 C190,-250 225,-200 235,-150 L140,-150Z','#2a3a4a',g,.6);P('M-230,-240 h330 v80 h-330Z','#232730',g,.5);
 const W=[-160,160].map(x=>{const w=h('g',{},g);h('circle',Object.assign({r:46},ST('#111')),w);h('circle',{r:18,fill:'#555'},w);return[w,x]});return{upd(t){W.forEach(([w,x])=>w.setAttribute('transform',`translate(${x} -40) rotate(${o.jalan?t*400:0})`))}}});
ASET.kacamata_hitam=A_((g,o)=>{P('M-150,-40 C-150,20 -40,20 -30,-40Z M30,-40 C40,20 150,20 150,-40Z M-30,-40 h60','#0a0a0e',g);h('path',{d:'M-130,-30 L-80,-30',stroke:'#fff','stroke-width':6,opacity:.6},g)});
ASET.gembok=A_((g,o)=>{const sk=h('path',{d:'M-60,-140 v-60 C-60,-260 60,-260 60,-200 v60',fill:'none',stroke:'#9a9aa8','stroke-width':28,'stroke-linecap':'round'},g);P('M-100,0 v-150 h200 v150Z','#d9b46a',g);h('circle',{cy:-90,r:16,fill:'#3a2a1a'},g);h('rect',{x:-6,y:-90,width:12,height:40,fill:'#3a2a1a'},g);
 return{upd(t){const k=o.buka!=null?ease.back(prog(t,o.buka,o.buka+.5)):0;sk.setAttribute('transform',`translate(0 ${-k*50})`)}}});
ASET.sidik_jari=A_((g,o)=>{const L=[];for(let i=1;i<9;i++)L.push(h('path',{d:`M${-i*12},20 C${-i*12},${-i*16} ${i*12},${-i*16} ${i*12},20`,fill:'none',stroke:o.warna||'#3a3a4a','stroke-width':6,'stroke-linecap':'round'},g));
 return{upd(t){L.forEach((l,i)=>{l.setAttribute('stroke-dasharray',400);l.setAttribute('stroke-dashoffset',400*(1-prog(t,(o.t||0)+i*.12,(o.t||0)+i*.12+.5)))})}}});
ASET.tanda_tangan_pindai=A_((g,o)=>{const b=h('rect',{x:-260,y:-6,width:520,height:12,fill:'#7cff6a',opacity:.8},g);const gl=h('rect',{x:-260,y:-60,width:520,height:120,fill:'url(#glowG)',opacity:.4},g);return{upd(t){const y=Math.sin(t*2)*260;b.setAttribute('y',y-6);gl.setAttribute('y',y-60)}}});
// ---------- EFEK HOROR / KONSPIRASI ----------
EFEK.gelap_senter=(r,o={})=>{const id=LIB.uid('m');const s=h('svg',{viewBox:`0 0 ${CFG.W} ${CFG.H}`,width:CFG.W,height:CFG.H,style:'position:absolute;inset:0;z-index:15;pointer-events:none'},r);const d=h('defs',{},s);const m=h('mask',{id},d);h('rect',{width:CFG.W,height:CFG.H,fill:'#fff'},m);
 const gr=LIB.grad(id+'g','radialGradient',[[0,'#000',1],[.6,'#000',.9],[1,'#000',0]]);const c=h('circle',{r:o.r||260,fill:gr},m);h('rect',{width:CFG.W,height:CFG.H,fill:'#000',opacity:o.gelap||.94,mask:`url(#${id})`},s);
 return{upd(t){const x=o.jalur?kf(t,o.jalur.map(k=>[k[0],[k[1],k[2]]]))[0]:540+Math.sin(t*.9)*300,y=o.jalur?kf(t,o.jalur.map(k=>[k[0],[k[1],k[2]]]))[1]:1000+Math.sin(t*1.3)*260;at(c,{cx:x,cy:y,r:(o.r||260)*(1+.04*Math.sin(t*17))})}}};
EFEK.statis=(r,o={})=>{const c=document.createElement('canvas');c.width=180;c.height=320;const x=c.getContext('2d');const fr=[];for(let k=0;k<6;k++){const R=rng(k+40),im=x.createImageData(180,320);for(let i=0;i<im.data.length;i+=4){const v=R()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);fr.push(c.toDataURL())}
 const d=h('div',{style:'position:absolute;inset:0;z-index:21;pointer-events:none;background-size:cover;image-rendering:pixelated;opacity:0'},r);return{upd(t){const on=o.t?o.t.some(a=>t>=a&&t<a+(o.lama||.5)):true;d.style.opacity=on?(o.op||.85):0;d.style.backgroundImage=`url(${fr[Math.floor(t*24)%6]})`}}};
EFEK.lampu_kedip=(r,o={})=>{const d=h('div',{style:'position:absolute;inset:0;z-index:17;background:#000;pointer-events:none;opacity:0'},r);return{upd(t){const v=Math.sin(t*(o.cepat||23))*Math.sin(t*7.7);d.style.opacity=v>(o.ambang||.45)?(o.gelap||.85):0}}};
EFEK.bayangan_lewat=(s,o={})=>{const b=h('path',{d:'M0,0 C-40,-300 -60,-700 -20,-900 C0,-980 60,-980 80,-900 C120,-700 100,-300 60,0Z',fill:'#000',opacity:.85},s);return{upd(t){const a=o.t||1,k=prog(t,a,a+(o.lama||.6));b.setAttribute('transform',`translate(${-300+k*1700} ${o.y||1900}) scale(${o.s||1.6})`);b.setAttribute('opacity',k>0&&k<1?.85:0)}}};
EFEK.redaksi=(s,o={})=>{const R=rng(o.seed||3),B=[];for(let i=0;i<(o.n||6);i++){B.push([h('rect',{x:120+R()*200,y:(o.y||500)+i*70,height:42,width:0,fill:'#000'},s),300+R()*400,i])}return{upd(t){B.forEach(([b,w,i])=>b.setAttribute('width',w*ease.out(prog(t,(o.t||0)+i*.2,(o.t||0)+i*.2+.35))))}}};
EFEK.vhs=(r,o={})=>{const d=h('div',{style:'position:absolute;inset:0;z-index:22;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 5px)'},r);
 const tx=h('div',{style:'position:absolute;left:60px;top:70px;font:700 52px "Courier New",monospace;color:#fff;text-shadow:3px 0 #f0f,-3px 0 #0ff'},d);const ts=h('div',{style:'position:absolute;left:60px;bottom:120px;font:700 46px "Courier New",monospace;color:#fff;text-shadow:3px 0 #f0f,-3px 0 #0ff'},d);
 const bar=h('div',{style:'position:absolute;left:0;right:0;height:60px;background:rgba(255,255,255,.08)'},d);return{upd(t){tx.textContent=((t%1)<.5?'● ':'  ')+(o.teks||'PLAY ▶');const s=Math.floor(t)+(o.detik||0);ts.textContent=(o.tanggal||'02 FEB 1959')+'  '+String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');bar.style.top=((t*300)%CFG.H)+'px'}}};
EFEK.cctv=(r,o={})=>{const d=h('div',{style:'position:absolute;inset:0;z-index:22;pointer-events:none;filter:none'},r);const B='position:absolute;width:90px;height:90px;border-color:#fff;border-style:solid;';[['left:50px;top:60px;border-width:6px 0 0 6px'],['right:50px;top:60px;border-width:6px 6px 0 0'],['left:50px;bottom:60px;border-width:0 0 6px 6px'],['right:50px;bottom:60px;border-width:0 6px 6px 0']].forEach(([c])=>h('div',{style:B+c},d));
 const rec=h('div',{style:'position:absolute;right:90px;top:90px;font:800 44px "Courier New",monospace;color:#fff'},d);const cam=h('div',{style:'position:absolute;left:90px;top:90px;font:800 40px "Courier New",monospace;color:#fff',text:o.kamera||'CAM 03'},d);const ts=h('div',{style:'position:absolute;left:90px;bottom:90px;font:700 38px "Courier New",monospace;color:#fff'},d);
 if(o.hijau!==false)h('div',{style:'position:absolute;inset:0;background:#3aff6a;mix-blend-mode:multiply;opacity:.35'},d);return{upd(t){rec.innerHTML=((t%1)<.5?'<span style="color:#f22">●</span> ':'&nbsp;&nbsp;')+'REC';const s=Math.floor(t)+(o.detik||10800);ts.textContent=(o.tanggal||'1959-02-01')+' '+String(Math.floor(s/3600)%24).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}}};
EFEK.kabut_merah=(s,o={})=>EFEK.kabut(s,Object.assign({warna:'#8a1a2a',op:.3},o));
EFEK.denyut_merah=(r,o={})=>{const d=h('div',{style:'position:absolute;inset:0;z-index:16;pointer-events:none;box-shadow:inset 0 0 260px 60px #a0101a;opacity:0'},r);return{upd(t){d.style.opacity=(o.t==null||t>o.t)?.35+.35*Math.abs(Math.sin(t*(o.detak||3))):0}}};
EFEK.tulisan_dinding=(s,o={})=>{const e=h('text',{x:o.x||540,y:o.y||800,'text-anchor':'middle','font-size':o.ukuran||110,fill:o.warna||'#8a1010',style:'font-family:"Chiller","Creepster","Brush Script MT",cursive;letter-spacing:4px',text:o.isi||'PERGI'},s);return{upd(t){const k=prog(t,o.t||0,(o.t||0)+1.2);e.setAttribute('opacity',k);e.setAttribute('transform',`translate(0 ${(1-k)*-10})`)}}};
/* tema tambahan */
Object.assign(TEMA,{malam_hijau:{langit:['#020a04','#0a2a12','#1a4a22'],tanah:'#1a3a1a',jauh:'#0a1a0a',aksen:'#7cff6a',teks:'#d8ffd0',ol:'#000'},
 merah_darah:{langit:['#0a0204','#3a0a10','#6a1a1a'],tanah:'#2a0a0a',jauh:'#1a0508',aksen:'#ff3a3a',teks:'#ffe0e0',ol:'#000'},
 arsip:{langit:['#1a1814','#3a342a','#5a5040'],tanah:'#3a3226',jauh:'#2a241a',aksen:'#d8232d',teks:'#f2e6cc',ol:'#14100a'}});

/* animas-luby · teks — judul, label, stempel, ketik, hitung, balon kata. TEKS.jenis(svg,opsi) -> {upd(t)} */
const FONT_JUDUL='"League Gothic","Oswald",Impact,"Arial Black",sans-serif';
const TEKS={};
const _tx=(p,o,sz,col)=>h('text',{x:0,y:0,'text-anchor':'middle','font-size':sz,fill:col,'font-weight':900,stroke:TH.ol,'stroke-width':sz/9,'paint-order':'stroke',style:`font-family:${o.font||FONT_JUDUL};letter-spacing:2px`,text:o.isi||''},p);
TEKS.judul=(s,o)=>{const g=h('g',{},s);const lines=String(o.isi).split('|');const sz=o.ukuran||110;
 lines.forEach((ln,i)=>{const e=_tx(g,Object.assign({},o,{isi:ln}),sz*(i&&o.kecil2?.7:1),Array.isArray(o.warna)?(o.warna[i]||o.warna[0]):(o.warna||TH.teks));e.setAttribute('y',i*sz*1.1)});
 return{upd(t){const a=o.t||0,k=o.masuk==='geser'?ease.out(prog(t,a,a+.6)):ease.back(prog(t,a,a+.5));const out=o.sampai?prog(t,o.sampai,o.sampai+.3):0;
  g.setAttribute('opacity',prog(t,a,a+.12)*(1-out));g.setAttribute('transform',o.masuk==='geser'?`translate(${540+(1-k)*-700} ${o.y||360})`:`translate(540 ${o.y||360}) scale(${Math.max(.001,k)})`)}}};
TEKS.kicker=(s,o)=>TEKS.judul(s,Object.assign({ukuran:60,y:250},o,{warna:o.warna||TH.aksen}));
TEKS.label=(s,o)=>{const g=h('g',{},s);const sz=o.ukuran||48,w=String(o.isi).length*sz*.62+60;h('rect',{x:-w/2,y:-sz*1.05,width:w,height:sz*1.5,rx:sz*.75,fill:o.bg||TH.aksen,stroke:TH.ol,'stroke-width':OLW(.8)},g);h('text',{y:0,'text-anchor':'middle','font-size':sz,'font-weight':900,fill:o.warna||'#fff',text:o.isi},g);
 return{upd(t){popIn(g,t,o.t||0,.45,0,0,`translate(${o.x||540} ${o.y||400})`)}}};
TEKS.stempel=(s,o)=>{const g=h('g',{},s);const sz=o.ukuran||120,c=o.warna||'#e03b3b',w=String(o.isi).length*sz*.62+80;const i=h('g',{transform:`rotate(${o.miring==null?-12:o.miring})`},g);h('rect',{x:-w/2,y:-sz*.95,width:w,height:sz*1.35,rx:14,fill:'none',stroke:c,'stroke-width':sz*.12},i);h('text',{y:sz*.25,'text-anchor':'middle','font-size':sz,'font-weight':900,fill:c,style:`font-family:${FONT_JUDUL}`,text:o.isi},i);
 return{upd(t){const a=o.t||0,k=ease.back(prog(t,a,a+.35));g.setAttribute('opacity',prog(t,a,a+.05));g.setAttribute('transform',`translate(${o.x||540} ${o.y||960}) scale(${Math.max(.001,2.4-1.4*k)})`)}}};
TEKS.ketik=(s,o)=>{const e=h('text',{x:o.x||540,y:o.y||600,'text-anchor':o.rata||'middle','font-size':o.ukuran||56,'font-weight':800,fill:o.warna||TH.teks,style:'font-family:"Courier New",monospace',stroke:TH.ol,'stroke-width':6,'paint-order':'stroke'},s);const full=String(o.isi);
 return{upd(t){const n=Math.floor(prog(t,o.t||0,(o.t||0)+full.length*(o.laju||.06))*full.length);e.textContent=full.slice(0,n)+((Math.floor(t*2)%2&&n<full.length)?'▌':'')}}};
TEKS.hitung=(s,o)=>{const e=_tx(s,{isi:''},o.ukuran||200,o.warna||TH.aksen);at(e,{x:o.x||540,y:o.y||900});
 return{upd(t){const v=lerp(o.dari||0,o.ke||100,ease.out(prog(t,o.t||0,(o.t||0)+(o.lama||1.5))));e.textContent=(o.awal||'')+(o.desimal?v.toFixed(o.desimal):Math.round(v).toLocaleString('id-ID'))+(o.akhir||'');e.setAttribute('opacity',prog(t,o.t||0,(o.t||0)+.1))}}};
TEKS.balon=(s,o)=>{const g=h('g',{},s);const lines=String(o.isi).split('|'),sz=o.ukuran||44,w=Math.max(...lines.map(l=>l.length))*sz*.56+70,hh=lines.length*sz*1.25+50,ek=o.ekor||'bawah';
 P(`M${-w/2},${-hh} h${w} v${hh} h${-w*.3} l${ek==='bawah'?-30:30},50 l${ek==='bawah'?-10:-50},-50 h${-w*.7+40} Z`,o.bg||'#fff',g,.8);lines.forEach((l,i)=>h('text',{y:-hh+50+i*sz*1.25,'text-anchor':'middle','font-size':sz,'font-weight':800,fill:o.warna||'#222',text:l},g));
 return{upd(t){const a=o.t||0,out=o.sampai?prog(t,o.sampai,o.sampai+.2):0;popIn(g,t,a,.4,0,0,`translate(${o.x||540} ${o.y||700})`);if(out)g.setAttribute('opacity',1-out)}}};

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
 else if(ef==='jatuh')tl.from(el,{y:-600,rotation:i=>((i*37)%81)-40,opacity:0,duration:.8,ease:'bounce.out',stagger:st},t0);
 else if(ef==='kabur')tl.from(el,{opacity:0,filter:'blur(18px)',scale:1.4,duration:.7,ease:'power3.out',stagger:st},t0);
 else if(ef==='acak'&&window.ScrambleTextPlugin){el.forEach((w,i)=>{const tx=w.textContent;w.textContent='';tl.to(w,{duration:.7,scrambleText:{text:tx,chars:'█▓▒░#%&@01',revealDelay:.2,speed:.6},ease:'none'},t0+i*st)})}
 else if(ef==='ketik')tl.from(el,{opacity:0,duration:.01,stagger:st},t0);
 if(o.getar)tl.to(d,{x:'+=8',duration:.5,ease:_ease('getar(10)')},o.getar);
 if(o.sampai!=null)tl.to(d,{opacity:0,y:'-=40',duration:.3},o.sampai);
 return{upd(t){tl.seek(t,false)}}};

/* animas-luby · adegan — merakit adegan dari storyboard JSON (tanpa menulis kode). */
const DIV_EFEK=['kilat','glitch','butir','kertas','gelap_senter','statis','lampu_kedip','vhs','cctv','denyut_merah'];
function ADEGAN(no,d,G){G=G||{};S(no,{fadeIn:d.fadeIn==null?.3:d.fadeIn,fadeOut:d.fadeOut==null?.35:d.fadeOut,
 setup(r){setTema(d.tema||G.tema||'malam',Object.assign({},G.gaya||{},d.gaya||{}));const ups=[];r.style.background='#000';
  // latar gambar (opsional) atau latar kode
  if(d.gambar){r.im=h('img',{src:(G.gambar||{})[d.gambar]||d.gambar,style:'position:absolute;left:-54px;top:-96px;width:1188px;height:2112px'},r)}
  const s=panggung(r),world=h('g',{},s);r.world=world;let L=null;
  if(!d.gambar&&d.latar!==false){L=latar(world,d.latar||{});ups.push((t,cx)=>L.upd(t,cx))}
  const lay=nm=>L?L.lapis[nm==='jauh'?'jauh':nm==='tengah'?'tengah':'tanah']:world;const depan=h('g',{},world);
  const TG={objek:[],tokoh:[],teks:[]};
  (d.objek||[]).forEach(o=>{const host=h('g',{},o.lapis==='depan'?depan:lay(o.lapis||'tanah'));const wr=h('g',{},host);TG.objek.push(wr);const a=(ASET[o.aset]||ASET.batu)(wr,o.opsi||{});
   ups.push(t=>{const pos=o.gerak?kf(t,o.gerak.map(k=>[k[0],[k[1],k[2]],k[3]])):[o.x||540,o.y||1400];const op=(o.muncul!=null?prog(t,o.muncul,o.muncul+.3):1)*(o.hilang!=null?1-prog(t,o.hilang,o.hilang+.3):1);
    const sc=(o.s||1)*(o.muncul!=null&&o.pop!==false?ease.back(prog(t,o.muncul,o.muncul+.45)):1);host.setAttribute('transform',`translate(${pos[0]} ${pos[1]}) rotate(${o.putar?kf(t,o.putar):0}) scale(${Math.max(.001,sc)*(o.balik?-1:1)} ${Math.max(.001,sc)})`);host.setAttribute('opacity',op);a.upd(t)})});
  (d.tokoh||[]).forEach((c,i)=>{const def=Object.assign({},(G.tokoh||{})[c.id]||{},c.opsi||{});const host=h('g',{},c.lapis==='depan'?depan:lay(c.lapis||'tanah'));const wr=h('g',{},host);TG.tokoh.push(wr);const T_=tokoh(wr,def);
   ups.push(t=>{const pos=c.pindah?kf(t,c.pindah.map(k=>[k[0],[k[1],k[2]],k[3]||'inOut'])):[c.x||540,c.y||1500];
    const op=(c.muncul!=null?prog(t,c.muncul,c.muncul+.3):1)*(c.hilang!=null?1-prog(t,c.hilang,c.hilang+.3):1);
    let hd=c.hadap||1;if(c.hadapKf){for(const[k,v]of c.hadapKf)if(t>=k)hd=v}
    T_.upd(t,{x:pos[0],y:pos[1],s:c.s||1,hadap:hd,aksi:c.aksi,ekspresi:c.ekspresi,lihat:c.lihat?kf(t,c.lihat):0,op,seed:i*1.3,nyala:c.nyala})})});
  const fxS=h('g',{},s);
  (d.efek||[]).forEach(e=>{const j=e.jenis;if(!EFEK[j])return;const f=EFEK[j](DIV_EFEK.includes(j)?r:fxS,e);ups.push(t=>f.upd(t))});
  const tx=h('g',{},s);(d.teks||[]).forEach(e=>{const wr=h('g',{},tx);TG.teks.push(wr);const f=(TEKS[e.jenis]||TEKS.judul)(wr,e);ups.push(t=>f.upd(t))});
  if(d.gsap&&window.gsap){const tl=gsap.timeline({paused:true});d.gsap.forEach(e=>{const tg=String(e.el||'dunia').split(',').map(k=>{const[a,b]=k.trim().split(':');return a==='dunia'?world:a==='layar'?r:(TG[a]||[])[+b]}).filter(Boolean);if(tg.length)tweenJSON(tl,tg,e)});ups.push(t=>tl.seek(t,false))}
  r.ups=ups},
 update(t,r,p){const K=d.kamera||{};const e=ease[K.ease||'inOut'](p);const z=K.zoom?lerp(K.zoom[0],K.zoom[1],e):1,cx=K.x?lerp(K.x[0],K.x[1],e):0,cy=K.y?lerp(K.y[0],K.y[1],e):0;
  let sx=0,sy=0;(K.goyang?[K.goyang]:[]).concat(d.hit!=null?[[d.hit,d.hit+.7]]:[]).forEach(([a,b])=>{if(t>a&&t<b){const k=1-prog(t,a,b);sx+=Math.sin(t*70)*12*k;sy+=Math.cos(t*55)*8*k}});
  const fx=K.fokus||[540,960];const tr=`translate(${fx[0]+sx} ${fx[1]+sy}) scale(${z}) translate(${-fx[0]-cx} ${-fx[1]-cy})`;
  r.world.setAttribute('transform',tr);if(r.im)r.im.style.transform=`translate(${-cx+sx}px,${-cy+sy}px) scale(${z})`;
  r.ups.forEach(f=>f(t,cx))}})}

/* animas-luby · adaptor HyperFrames — memasang adegan storyboard ke komposisi HyperFrames.
   Tiap adegan di-drive oleh tween GSAP (onUpdate) sehingga HyperFrames bisa seek frame mana pun. */
window.CFG=window.CFG||{W:1080,H:1920,FPS:30};
const ANIMAS={adegan(el,def,G,dur){let cap=null;const prev=window.S;window.S=(no,o)=>{cap=o};ADEGAN(0,def,G);window.S=prev;
  if(!LIB.defs)LIB.init(document.body);cap.setup(el);const fi=cap.fadeIn||0,fo=cap.fadeOut||0;
  return t=>{t=Math.max(0,Math.min(dur,t));el.style.opacity=Math.min(fi?clamp(t/fi):1,fo?clamp((dur-t)/fo):1);cap.update(t,el,dur?clamp(t/dur):0)}}};
