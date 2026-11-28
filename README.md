# animas-luby

Perpustakaan aset animasi **kode (HTML/SVG)** untuk semua proyek video. Tiap video cukup ditulis sebagai `storyboard.json`; tokoh, benda, latar, efek, dan teks diambil dari perpustakaan, lalu GitHub Actions merender MP4 ke **Releases**.

Tanpa generate gambar/video AI, tanpa kredit. Semua gerak deterministik (fungsi dari waktu), jadi preview = hasil render.

## Alur per video
1. Buat folder `projects/<slug>/` berisi `storyboard.json` + file VO (`vo.wav`, boleh beberapa file).
2. Push → Actions `render` jalan otomatis → hasil di **Releases** `<slug>-<n>` (MP4, SRT, lembar cek, HTML).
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
| `teks.js` | judul pop/geser, kicker, label, stempel, ketik, penghitung angka, balon kata |
| `adegan.js` | perakit adegan dari JSON |

Lihat semuanya bergerak: `projects/katalog/` (build lalu buka HTML-nya).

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
- **tema**: malam, siang, senja, fajar, horor, ceria, pastel, retro, sepia, neon
- **tokoh.tipe**: dewasa, anak, lansia, chibi, besar · **rambut**: pendek, jabrik, panjang, kuncir, keriting, poni, botak, hijab · **topi**: kupluk, topi, ushanka, helm, caping, peci, koboi · **baju**: kaos, jaket, kemeja, gamis, rok · **aksesori**: ransel, syal, kacamata, kumis, jenggot, senter, lentera · **mata**: besar, titik
- **aksi**: diam, jalan, lari, lambai, lambai2, tunjuk, kaget, takut, bicara, angguk, geleng, lompat, sorak, pikir, sedih, marah, senter, angkat, duduk, tidur
- **ekspresi**: netral, senang, tertawa, kaget, takut, sedih, marah, bingung, licik, jijik

## Menambah aset
Tambahkan fungsi di `lib/properti.js`: `ASET.nama=A_((g,o)=>{ ...gambar SVG di g... return{upd(t){...}} })`. Aturan: tanpa `Math.random`/`Date.now`/CSS animation; semua gerak dihitung dari `t`.

## Kredit
Konsep alur (naskah → VO → animasi kode → MP4) terinspirasi skill *konten-animasi* oleh Hendry Dwi Agusman (ScreenRecordID). Kode di repo ini ditulis ulang.
