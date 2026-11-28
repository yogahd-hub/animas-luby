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
