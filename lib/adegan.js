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
