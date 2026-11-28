import json,re
vo=[l.split('| ')[2].strip() for l in open('naskah.md') if re.match(r'\| \d+ \|',l)]
cols=['#c2452d','#2aa6a0','#e6c24a','#8a5cc7','#4fae5a','#d8432f','#2f7fd1','#f08a24','#5c8a9a']
tok={f'p{i}':{'tipe':'dewasa','rambut':['pendek','poni','pendek','panjang','keriting','pendek','jabrik','kuncir','pendek'][i],'warnaRambut':[0,1,3,0,1,2,0,3,1][i],'kulit':i%3,'baju':'jaket','warnaBaju':cols[i],'topi':['kupluk','ushanka','kupluk','kupluk','ushanka','kupluk','ushanka','kupluk','kupluk'][i],'warnaTopi':cols[(i+3)%9],'aksesori':['ransel']+(['syal'] if i%2 else []),'warnaSyal':cols[(i+5)%9]} for i in range(9)}
tok['yudin']={'tipe':'dewasa','rambut':'pendek','baju':'jaket','warnaBaju':'#8a8f9c','topi':'ushanka','warnaTopi':'#5a4a3a','aksesori':['ransel','syal']}
L_malam={'langit':'malam','jauh':'gunung','tanah':'salju','bulan':[300,330,150],'awan':3,'bintang':60}
def LM(**k):
    d=dict(L_malam);d.update(k);return d
def row(n,x0,dx,y,aksi='jalan',eks='senang',pind=None,s=.95):
    return [{'id':f'p{i}','x':x0+i*dx,'y':y+(i%2)*30,'s':s,'aksi':[[0,aksi]],'ekspresi':[[0,eks]],**({'pindah':[[0,x0+i*dx-pind,y+(i%2)*30],[12,x0+i*dx+pind,y+(i%2)*30,'lin']]} if pind else {})} for i in range(n)]
A=[
 {'latar':L_malam,'kamera':{'zoom':[1.12,1]},'efek':[{'jenis':'salju','n':80},{'jenis':'kabut','y':[1150,1500]},{'jenis':'vinyet'}],
  'objek':[{'aset':'hantu','x':820,'y':1300,'s':1,'muncul':4,'gerak':[[4,820,1300],[9,760,1250]]}],
  'teks':[{'jenis':'kicker','isi':'URAL UTARA · 1959','t':.4},{'jenis':'judul','isi':'CELAH|DYATLOV','t':1.2,'y':480,'ukuran':150,'warna':['#fff','#cfe6ff']}]},
 {'latar':LM(jauh='hutan',bulan=[820,300,110]),'kamera':{'x':[-60,60]},'tokoh':row(9,-150,120,1560,pind=60),
  'objek':[{'aset':'papan','x':900,'y':1500,'s':.9,'muncul':6.5,'opsi':{'teks':'KHOLAT SYAKHL','teks2':'"Gunung Mati"','ukuran':36}}],'efek':[{'jenis':'salju','n':40}],
  'teks':[{'jenis':'label','isi':'IGOR DYATLOV','t':1,'y':420}]},
 {'latar':LM(jauh='hutan',bulan=[200,300,110]),'tokoh':[{'id':f'p{i}','x':110+i*95,'y':1560+(i%2)*25,'s':.85,'aksi':[[0,'diam'],[3.5,'lambai']],'ekspresi':[[0,'senang'],[3.5,'sedih']]} for i in range(8)]+[{'id':'yudin','x':980,'y':1600,'s':.9,'aksi':[[0,'diam'],[3,'jalan']],'pindah':[[3,980,1600],[8,1300,1640,'lin']],'ekspresi':[[0,'sedih']]}],
  'teks':[{'jenis':'hitung','dari':0,'ke':10,'t':.3,'lama':1,'y':560,'akhir':' PENDAKI','ukuran':120,'warna':'#fff'},{'jenis':'label','isi':'YURI YUDIN · SATU-SATUNYA SELAMAT','t':3.5,'y':760,'ukuran':40}]},
 {'latar':LM(bulan=[780,300,140],awan=4),'kamera':{'zoom':[1,1.15],'fokus':[540,1400]},'objek':[{'aset':'tenda','x':540,'y':1420,'s':1.3,'opsi':{'nyala':True}}],
  'efek':[{'jenis':'salju','n':150,'angin':160},{'jenis':'kabut','y':[1300,1650]},{'jenis':'vinyet'}],'teks':[{'jenis':'kicker','isi':'1 FEBRUARI 1959','t':.3},{'jenis':'judul','isi':'LALU...','t':6.2,'y':520,'warna':'#ff8a7a'}]},
 {'latar':{'langit':'polos','warna':'#2a3550','jauh':'tidak','tanah':'salju','horizon':1550},'kamera':{'zoom':[1,1.2],'fokus':[540,1300]},'hit':.9,
  'objek':[{'aset':'tenda','x':560,'y':1560,'s':2.6,'opsi':{'robek':True,'robekT':.6}},{'aset':'tanda','x':780,'y':1050,'s':1,'muncul':2.8,'opsi':{'isi':'?'}}],
  'efek':[{'jenis':'salju','n':80,'angin':120},{'jenis':'kilat','t':.9}],'teks':[{'jenis':'judul','isi':'DIROBEK|DARI DALAM!','t':1.6,'y':420,'warna':['#fff','#ff8a7a']}]},
 {'latar':LM(jauh='hutan',bulan=[850,280,110],horizon=900),'kamera':{'y':[60,-40]},'objek':[{'aset':'jejak','x':540,'y':1880,'opsi':{'n':16,'laju':.25}},{'aset':'termometer','x':900,'y':1500,'s':.9,'muncul':4,'opsi':{'kf':[[4.5,.9],[7.5,.12]]}}],
  'efek':[{'jenis':'salju','n':60}],'teks':[{'jenis':'label','isi':'TANPA SEPATU','t':2.5,'y':560},{'jenis':'hitung','dari':0,'ke':-30,'t':5,'lama':2.5,'y':1250,'x':820,'akhir':'°C','ukuran':110,'warna':'#9fd0ff'}]},
 {'latar':LM(jauh='hutan',bulan=[200,320,120]),'kamera':{'zoom':[1,1.12],'fokus':[540,1500]},'objek':[{'aset':'pohon','x':540,'y':1350,'s':2,'opsi':{'jenis':'cemara','salju':True}},{'aset':'api_unggun','x':540,'y':1640,'s':.9,'opsi':{'padam':2}}],
  'efek':[{'jenis':'salju','n':40},{'jenis':'vinyet'}],'teks':[{'jenis':'judul','isi':'PAKAIAN TIPIS','t':1.5,'y':480}]},
 {'latar':{'langit':'malam','jauh':'tidak','tanah':'salju','bulan':[780,280,110],'horizon':1700},'kamera':{'zoom':[1.1,1],'y':[-60,40]},
  'objek':[{'aset':'gunung','x':180,'y':1750,'s':1,'opsi':{'lebar':700,'tinggi':900,'warna':'#dfe6f0','salju':False}},{'aset':'gunung','x':900,'y':1750,'s':1,'balik':True,'opsi':{'lebar':700,'tinggi':900,'warna':'#cfd8e6','salju':False}}],
  'efek':[{'jenis':'salju','n':90},{'jenis':'kabut','y':[1400,1700]}],'teks':[{'jenis':'kicker','isi':'MEI 1959','t':.4},{'jenis':'judul','isi':'BERBULAN-BULAN|KEMUDIAN','t':1,'y':450,'ukuran':90,'sampai':6.5},{'jenis':'stempel','isi':'TANPA LUKA LUAR','t':7.5,'y':900,'ukuran':80,'warna':'#ff6a5a'}]},
 {'latar':{'langit':'ruang','dinding':'#2f3542','malam':True,'tanah':'lantai','horizon':1450},'objek':[{'aset':'meja','x':540,'y':1650,'s':1.6},{'aset':'lampu_meja','x':300,'y':1330,'s':1},{'aset':'radiasi','x':560,'y':900,'s':.9,'muncul':.3}],
  'hit':.3,'efek':[{'jenis':'kilat','t':.3,'warna':'#d8ff5a'},{'jenis':'debu'}],'teks':[{'jenis':'judul','isi':'JEJAK RADIASI','t':.8,'y':400,'warna':'#d8ff5a'}]},
 {'latar':{'langit':'ruang','dinding':'#3a3f4e','malam':True,'jendela':False,'tanah':'lantai','horizon':1500},'objek':[{'aset':'papan_bukti','x':540,'y':1150,'s':1.4,'opsi':{'tali':1}},{'aset':'ufo','x':0,'y':0,'s':.7,'gerak':[[4,-200,380],[8,1300,300]]},{'aset':'hantu','x':860,'y':1700,'s':.8,'muncul':3}],
  'tokoh':[{'id':'p1','x':260,'y':1780,'s':1.1,'aksi':[[0,'tunjuk']],'ekspresi':[[0,'bingung']],'hadap':1},{'id':'p4','x':540,'y':1800,'s':1.1,'aksi':[[0,'pikir']],'ekspresi':[[0,'bingung']]}],
  'efek':[{'jenis':'debu'}],'hit':8.6,'teks':[{'jenis':'kicker','isi':'TEORI-TEORI','t':.4},{'jenis':'stempel','isi':'RAHASIA','t':8.5,'y':700}]},
 {'latar':LM(jauh='gunung',bulan=[250,280,110]),'hit':3.6,'objek':[{'aset':'tenda','x':560,'y':1420,'s':1.1},{'aset':'longsoran','x':0,'y':900,'s':1,'opsi':{'mulai':2,'lama':2.5}}],
  'tokoh':[{'id':f'p{i}','s':.8,'aksi':[[0,'lari']],'ekspresi':[[0,'takut']],'muncul':3.8+i*.2,'pindah':[[3.8+i*.2,600+i*40,1480+i*20],[11,980+i*30,1560+i*20,'lin']]} for i in range(4)],
  'efek':[{'jenis':'salju','n':140,'angin':200},{'jenis':'kilat','t':3.6}],'teks':[{'jenis':'kicker','isi':'2020','t':.3},{'jenis':'judul','isi':'LONGSORAN|SALJU','t':.8,'y':450}]},
 {'latar':LM(bulan=[540,560,200]),'kamera':{'zoom':[1,1.1]},'objek':[{'aset':'tenda','x':540,'y':1500,'s':1,'opsi':{'robek':True}},{'aset':'hantu','x':540,'y':1200,'s':1.2,'gerak':[[0,400,1200],[10,700,1150]],'muncul':1}],
  'efek':[{'jenis':'salju','n':60},{'jenis':'kabut','y':[1350,1650]},{'jenis':'vinyet'}],'teks':[{'jenis':'judul','isi':'MENURUTMU?','t':2,'y':420,'warna':'#ffd27a','ukuran':130},{'jenis':'label','isi':'TULIS DI KOMENTAR','t':5,'y':640}]}
]
for a,v in zip(A,vo):a['vo']=v
A[0]['fadeIn']=0
A[0]['hl']=['1959,'];A[4]['hl']=['dalam.'];A[8]['hl']=['radiasi.'];A[10]['hl']=['longsoran','salju']
sb={'judul':'Insiden Celah Dyatlov','rasio':'9:16','tema':'malam','gaya':{'ol':6},'audio':['vo.wav'],'tokoh':tok,'adegan':A}

# ===== v2: paket horor + GSAP =====
A[0]['teks']=[{'jenis':'kinetik','isi':'URAL UTARA · 1959','t':.3,'y':250,'ukuran':56,'efek':'acak','warna':'#ffb23a'},{'jenis':'kinetik','isi':'CELAH|[DYATLOV]','t':1.1,'y':520,'ukuran':160,'efek':'jatuh','mode':'huruf','sorot':'#cfe6ff'}]
A[0]['objek'].append({'aset':'gagak','x':-100,'y':700,'s':.9,'gerak':[[0,-100,700],[6,1250,520]]})
A[0]['efek'].append({'jenis':'butir'})
A[1]['teks']=[{'jenis':'label','isi':'IGOR DYATLOV','t':1,'y':420}];A[1]['gsap']=[{'el':'teks:0','t':1,'dur':.8,'dari':{'y':-80,'opacity':0},'ease':'elastic.out(1,0.4)'}]
A[3]['objek'].append({'aset':'mata_gelap','x':540,'y':1100,'opsi':{'n':4,'mulai':4.5}})
A[3]['teks']=[{'jenis':'kinetik','isi':'1 FEBRUARI 1959','t':.3,'y':250,'ukuran':60,'efek':'acak','warna':'#ffb23a'},{'jenis':'kinetik','isi':'LALU...','t':6.2,'y':560,'ukuran':150,'efek':'kabur','warna':'#ff8a7a','getar':7}]
A[4]['teks']=[{'jenis':'kinetik','isi':'DIROBEK|[DARI DALAM!]','t':1.4,'y':450,'ukuran':130,'efek':'pop','sorot':'#ff6a5a','getar':2.2}]
A[4]['efek'].append({'jenis':'denyut_merah','t':1})
A[5]['efek'].append({'jenis':'bayangan_lewat','t':3,'y':1500})
A[6]['objek'].append({'aset':'kelelawar','x':540,'y':500,'opsi':{'n':5}})
A[6]['teks']=[{'jenis':'kinetik','isi':'PAKAIAN [TIPIS]','t':1.5,'y':480,'efek':'naik'}]
A[7]['efek'].append({'jenis':'vhs','tanggal':'05 MEI 1959'})
A[8]['objek']=[{'aset':'meja','x':540,'y':1650,'s':1.6},{'aset':'lampu_gantung','x':540,'y':640,'s':1},{'aset':'radiasi','x':560,'y':950,'s':.8,'muncul':.3},{'aset':'perekam','x':760,'y':1320,'s':.6}]
A[8]['teks']=[{'jenis':'kinetik','isi':'JEJAK [RADIASI]','t':.6,'y':380,'efek':'acak','sorot':'#d8ff5a'}]
A[9]['objek']=[{'aset':'papan_bukti','x':540,'y':1150,'s':1.4,'opsi':{'tali':1}},{'aset':'foto_polaroid','x':250,'y':760,'s':.8,'muncul':2,'opsi':{'isi':'ufo','tulis':'UFO?','miring':-8}},{'aset':'foto_polaroid','x':830,'y':760,'s':.8,'muncul':3,'opsi':{'isi':'sosok','tulis':'???','miring':7}},{'aset':'piramida_mata','x':540,'y':760,'s':.5,'muncul':4.5},{'aset':'dokumen_rahasia','x':540,'y':1500,'s':.8,'muncul':6,'opsi':{'coret':6.3,'stempel':8.5,'cap':'RAHASIA'}}]
A[9]['tokoh']=[{'id':'p1','x':160,'y':1800,'s':1,'aksi':[[0,'tunjuk']],'ekspresi':[[0,'bingung']]},{'id':'p4','x':920,'y':1800,'s':1,'aksi':[[0,'pikir']],'ekspresi':[[0,'bingung']],'hadap':-1}]
A[9]['teks']=[{'jenis':'kinetik','isi':'TEORI-TEORI','t':.3,'y':250,'ukuran':60,'efek':'acak','warna':'#ffb23a'}]
A[9]['gsap']=[{'el':'objek:1,objek:2','t':2,'dur':.6,'dari':{'rotation':-25,'y':-300},'ease':'back.out(1.7)','stagger':1}]
A[9]['efek']=[{'jenis':'debu'},{'jenis':'cctv','kamera':'ARSIP 07'}];A[9]['hit']=8.5
A[10]['teks']=[{'jenis':'kinetik','isi':'2020','t':.3,'y':250,'ukuran':70,'efek':'acak','warna':'#ffb23a'},{'jenis':'kinetik','isi':'LONGSORAN|[SALJU]','t':.8,'y':470,'efek':'jatuh','mode':'huruf'}]
A[11]['teks']=[{'jenis':'kinetik','isi':'MENURUTMU?','t':2,'y':420,'ukuran':115,'efek':'pop','warna':'#ffd27a'},{'jenis':'label','isi':'TULIS DI KOMENTAR','t':5,'y':640}]
A[11]['gsap']=[{'el':'teks:1','t':5.6,'dur':1.2,'ke':{'scale':1.08},'ease':'sine.inOut','ulang':5,'yoyo':True}]
A[11]['objek'].append({'aset':'sosok','x':900,'y':1560,'s':.45,'muncul':6})
json.dump(sb,open('projects/celah-dyatlov/storyboard.json','w'),ensure_ascii=False,indent=1)
