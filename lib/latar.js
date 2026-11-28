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
