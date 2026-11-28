# animas-luby

Perpustakaan aset animasi **kode (HTML/SVG)** untuk semua proyek video. Tiap video cukup ditulis sebagai `storyboard.json`; tokoh, benda, latar, efek, dan teks diambil dari perpustakaan, lalu GitHub Actions merender MP4 ke **Releases**.

Tanpa generate gambar/video AI, tanpa kredit. Semua gerak deterministik (fungsi dari waktu), jadi preview = hasil render.

## Render dengan HyperFrames (utama)
1. Tulis `projects/<slug>/storyboard.json` + VO.
2. `python tools/hf_build.py projects/<slug>` → membuat proyek HyperFrames di `hyperframes/<slug>/` (satu komposisi per adegan + komposisi subtitle + audio VO).
3. Push → Actions **hyperframes** merender (`npx hyperframes@0.9.104 render --quality delivery`) → Releases `hf-<slug>-<n>`. Telemetri HyperFrames dimatikan (`HYPERFRAMES_NO_TELEMETRY=1`).
Proyek `hyperframes/<slug>/` juga bisa dibuka/diedit di HyperFrames Studio/desktop app. Cek tanpa render: `npx hyperframes@0.9.104 check --json`.

## Alur per video (mesin lama, manual)
1. Buat folder `projects/<slug>/` berisi `storyboard.json` + file VO (`vo.wav`, boleh beberapa file).
2. Jalankan Actions `render` manual (Run workflow) → hasil di **Releases** `<slug>-<n>` (MP4, SRT, lembar cek, HTML).
3. Revisi: ubah storyboard saja, push lagi.

Lokal: `python tools/build.py projects/<slug>` lalu `python tools/render.py projects/<slug>` (atau `--cek` untuk lembar kontak).

## Isi perpustakaan (`lib/`)
| File | Isi |
|---|---|
| `core.js` | helper, keyframe `kf`, 10 tema warna, gaya garis (tebal/tanpa garis/coret) |
| `tokoh.js` | tokoh parametrik: 5 tipe badan, 9 gaya rambut, 7 topi, 5 jenis baju, aksesori, 9 ekspresi, 20 aksi |
| `properti.js` | 40+ benda bergerak (tenda, pohon ×5, api unggun, kastil, UFO, hantu, kucing, mobil, papan bukti, longsoran, dst.) |
| `latar.js` | latar berlapis: langit (malam/siang/senja/fajar/ruang/polos), jauh (gunung/bukit/kota/hutan/laut), tanah (salju/rumput/pasir/lantai/aspal/air) |
| `efek.js` | salju, hujan, kabut, bara, kilau, konfeti, daun, gelembung, garis cepat, petir, debu, cahaya, vinyet, kilat, glitch, butir film, tekstur kertas |
| `horor.js` | **paket horor · misteri · konspirasi**: lihat daftar di bawah |
| `gerak.js` | integrasi **GSAP** (SplitText, CustomEase/Wiggle, DrawSVG, MotionPath, ScrambleText): kunci `gsap` per adegan + teks `kinetik` |
| `teks.js` | judul pop/geser, kicker, label, stempel, ketik, penghitung angka, balon kata |
| `adegan.js` | perakit adegan dari JSON |

Lihat semuanya bergerak: `projects/katalog/` dan `projects/katalog-horor/` (build lalu buka HTML-nya).

### Paket horor · misteri · konspirasi (`lib/horor.js`)
- **Horor:** rumah_hantu (jendela berkedip, pintu terbuka), nisan, pohon_seram (bermata), gagak, kelelawar, sarang_laba (laba-laba turun), lilin (bisa padam), boneka (menoleh), pintu (terbuka + cahaya), sosok (bayangan tinggi bermata merah), mata_gelap, pocong (melompat), kuntilanak (melayang), tengkorak, peti_mati (tutup terbuka), sumur, cermin (sosok muncul), lampu_gantung (berayun & kedip)
- **Misteri / bukti:** tv_rusak, radio_tua (gelombang), telepon_tua (berdering), perekam (pita berputar), cctv, dokumen_rahasia (sensor + stempel TOP SECRET), foto_polaroid, peta (rute + tanda X), buku_kuno (rune bercahaya), bola_kristal, gembok, sidik_jari, tanda_tangan_pindai (garis pindai)
- **Konspirasi:** alien, lingkaran_tanaman, piramida_mata, satelit, menara_sinyal, helikopter (lampu sorot), van_hitam, kacamata_hitam
- **Tokoh:** baju `jas` (+dasi) dan aksesori `kacamata_hitam` untuk agen rahasia
- **Latar:** `langit:"koridor"` (lorong berpintu), `jauh:"kuburan"`, `jauh:"hutan_gelap"`
- **Efek:** gelap_senter (gelap total, hanya lingkar senter), statis (TV rusak), lampu_kedip, bayangan_lewat, redaksi (garis sensor hitam), vhs (REC + tanggal), cctv (bingkai kamera + jam), kabut_merah, denyut_merah, tulisan_dinding
- **Tema:** malam_hijau (night vision), merah_darah, arsip

## Skema `storyboard.json`
```json
{
 "judul": "Insiden Celah Dyatlov", "rasio": "9:16", "tema": "malam", "gaya": {"ol": 6, "coret": false},
 "audio": ["vo.wav"], "caption": true,
 "tokoh": { "budi": {"tipe":"anak","rambut":"jabrik","baju":"kaos","warnaBaju":"#f6c533","topi":"kupluk","aksesori":["ransel"]} },
 "adegan": [
  {
   "vo": "teks narasi adegan ini (dipakai untuk timing & subtitle)", "hl": ["kata","kunci"],
   "tema": "malam",
   "latar": {"langit":"malam","jauh":"gunung","tanah":"salju","bulan":[300,330,150],"bintang":60,"awan":3,"horizon":1250},
   "kamera": {"zoom":[1,1.15],"x":[0,40],"y":[0,-30],"fokus":[540,1400]},
   "hit": 2.0,
   "objek": [{"aset":"tenda","x":540,"y":1420,"s":1.3,"opsi":{"nyala":true},"muncul":0.5,"gerak":[[0,540,1420],[3,600,1420]],"lapis":"tanah|tengah|jauh|depan"}],
   "tokoh": [{"id":"budi","x":300,"y":1600,"s":1,"aksi":[[0,"jalan"],[2.5,"kaget"]],"ekspresi":[[0,"senang"],[2.5,"kaget"]],"pindah":[[0,100,1600],[2.5,400,1600]],"hadap":1,"lihat":[[0,0],[2,1]]}],
   "efek": [{"jenis":"salju","n":80,"angin":40},{"jenis":"kilat","t":2}],
   "teks": [{"jenis":"kicker","isi":"URAL · 1959","t":0.3},{"jenis":"judul","isi":"BARIS 1|BARIS 2","t":1,"y":450,"warna":["#fff","#ffd27a"]}]
  }
 ]
}
```
- Waktu (`t`, `muncul`, `aksi`, `pindah`) = detik sejak awal adegan. Durasi adegan otomatis dari VO.
- `gambar`: isi `"gambar":"01.jpg"` (file di `projects/<slug>/gambar/`) untuk memakai gambar (mis. dari Flow) sebagai latar; efek dan teks tetap jalan di atasnya.
- Adegan khusus bisa ditulis kode sendiri: letakkan `*.js` di folder proyek dan tandai adegan `"kustom": true`.

### Nilai pilihan
- **tema**: malam, siang, senja, fajar, horor, ceria, pastel, retro, sepia, neon, malam_hijau, merah_darah, arsip
- **tokoh.tipe**: dewasa, anak, lansia, chibi, besar · **rambut**: pendek, jabrik, panjang, kuncir, keriting, poni, botak, hijab · **topi**: kupluk, topi, ushanka, helm, caping, peci, koboi · **baju**: kaos, jaket, kemeja, gamis, rok, jas · **aksesori**: ransel, syal, kacamata, kacamata_hitam, kumis, jenggot, senter, lentera · **mata**: besar, titik
- **aksi**: diam, jalan, lari, lambai, lambai2, tunjuk, kaget, takut, bicara, angguk, geleng, lompat, sorak, pikir, sedih, marah, senter, angkat, duduk, tidur
- **ekspresi**: netral, senang, tertawa, kaget, takut, sedih, marah, bingung, licik, jijik

### GSAP di storyboard
```json
"teks": [{"jenis":"kinetik","isi":"CELAH|[DYATLOV]","t":1,"y":520,"efek":"jatuh","mode":"huruf"}],
"gsap": [{"el":"objek:1,objek:2","t":2,"dur":0.6,"dari":{"rotation":-25,"y":-300},"ease":"back.out(1.7)","stagger":1}]
```
- `kinetik.efek`: naik, pop, jatuh, kabur, acak (scramble), ketik · `mode`: kata/huruf · `[kata]` = warna sorot · `getar`: detik mulai bergetar
- `gsap.el`: `teks:i`, `objek:i`, `tokoh:i`, `dunia`, `layar` (boleh beberapa, pisah koma) · `dari`/`ke` = properti GSAP · `ease` GSAP apa pun, atau `getar(n)`

## Skill di `.claude/skills/`
`gsap-*` (GreenSock, MIT) dan `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `motion-doctrine`, `captions-overlay` (HeyGen HyperFrames, Apache-2.0) — otomatis terbaca saat Claude bekerja di repo ini.

## Menambah aset
Tambahkan fungsi di `lib/properti.js`: `ASET.nama=A_((g,o)=>{ ...gambar SVG di g... return{upd(t){...}} })`. Aturan: tanpa `Math.random`/`Date.now`/CSS animation; semua gerak dihitung dari `t`.

## Kredit
Konsep alur (naskah → VO → animasi kode → MP4) terinspirasi skill *konten-animasi* oleh Hendry Dwi Agusman (ScreenRecordID). Kode di repo ini ditulis ulang.
