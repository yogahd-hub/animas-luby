# animas-luby — panduan untuk Claude

Repo ini = mesin video animasi kode. Setiap video = `projects/<slug>/storyboard.json` + VO. Jangan menulis ulang `lib/` per video; tambahkan aset baru ke `lib/` hanya kalau belum ada.

- Skema storyboard & daftar aset: `README.md`. Lihat aset: `projects/katalog*/`.
- Gerak lanjutan pakai GSAP lewat kunci `"gsap"` di adegan (target `teks:i`, `objek:i`, `tokoh:i`, `dunia`, `layar`) dan teks `{"jenis":"kinetik"}` (SplitText: efek naik/pop/jatuh/kabur/acak/ketik). Timeline selalu `paused` dan di-seek — jangan pakai `repeat:-1`, `Date.now`, `Math.random`.
- Skill pendukung di `.claude/skills/`: `gsap-*` (GreenSock, MIT) untuk API GSAP; `hyperframes*`, `motion-doctrine`, `captions-overlay` (HeyGen, Apache-2.0) sebagai referensi doktrin gerak & caption. Jangan menjalankan perintah telemetri HyperFrames (`hyperframes events`) tanpa izin user.
- Alur kerja: tulis storyboard → `python tools/build.py projects/<slug>` → `python tools/render.py projects/<slug> --cek` (lihat sekali) → commit & push. Actions merender MP4 ke Releases. Setelah push: kabari user, jangan menunggu render, jangan kirim video ke chat.
- Bahasa user: Indonesia. Jawab singkat, hemat kuota.
