# Form Audit SOP di HP (Google Apps Script)

Web app untuk mengisi audit SOP langsung dari HP. Login memakai akun Google kantor, data disimpan di Google Sheets, dan foto disimpan di Google Drive. Tampilan mengikuti gaya WMS dan hanya mode terang.

## Isi folder
| File | Fungsi |
|---|---|
| `gas/Code.gs` | Server: setup, simpan isian, unggah foto, kunci, ekspor JSON, CAPA, cover, notifikasi email, Berita Acara |
| `gas/Index.html` | Tampilan dan CSS |
| `gas/App.html` | Logika halaman |
| `gas/Data.html` | Master langkah dan hasil audit Juli–September 2026. **Dibangun otomatis, jangan diedit manual.** |
| `gas/appsscript.json` | Pengaturan: zona waktu Jakarta, web app dijalankan sebagai pemilik, hanya untuk domain kantor |
| `build_gas.py` | Membangun `Data.html` dan pratinjau `dist/audit_mobile_mockup.html` dari `data/audit_dataset_v3.json`, `audit_official_summary.json`, `audit_official_cats.json`, `audit_cover_ref.json`, dan `audit_extra_v1.json` |
| `preview_mock.js` | Server tiruan, hanya untuk pratinjau (tidak diunggah ke Apps Script) |

## Pasang pertama kali (±15 menit)
1. Buka https://script.google.com dengan **akun Google kantor**, lalu pilih **New project**. Beri nama `MKT Audit SOP`.
2. Buat file sesuai isi folder `gas/`:
   - `Code.gs`: tempel isi `gas/Code.gs`.
   - Pilih **+ › HTML** tiga kali, beri nama persis `Index`, `App`, dan `Data`, lalu tempel isinya masing-masing.
     Ketik namanya **tanpa** `.html` (editor menambahkannya sendiri). Huruf besar-kecil berpengaruh: `index` berbeda dengan `Index`.
   - Pilih **Project Settings › Show "appsscript.json" manifest file in editor**, lalu tempel isi `gas/appsscript.json`.
3. Di editor, pilih fungsi `setup` dan tekan **Run**. Izinkan akses ke Sheets dan Drive. Fungsi ini membuat:
   - spreadsheet **MKT Audit SOP – Data** dengan sheet DOKUMEN, HASIL, PENGGUNA, MASTER_LANGKAH;
   - folder Drive **MKT Audit SOP – Foto & Ekspor**;
   - akun Anda sebagai admin di sheet PENGGUNA;
   - 5 dokumen final berisi hasil audit Juli–September 2026 (FRM-OPS-001-0001 s.d. 0005), 834 langkah: 524 C, 207 NC, 103 N/A.

   Link spreadsheet dan folder muncul di **Execution log**.
4. Tambahkan auditor di sheet **PENGGUNA**: `email` | `nama` | `peran` (`auditor` atau `admin`) | `aktif` (`TRUE`). Akun yang tidak terdaftar hanya bisa melihat.
5. Pilih **Deploy › New deployment › Web app**. Atur *Execute as*: **Me**, dan *Who has access*: **Anyone within [domain kantor]**. Salin link `/exec`.
6. Buka link itu di HP, lalu pilih **Tambahkan ke layar utama** supaya bisa dibuka seperti aplikasi.

Kalau ingin memakai spreadsheet yang sudah ada: sebelum menjalankan `setup`, isi **Project Settings › Script properties** dengan `SS_ID` = ID spreadsheet tersebut.

## Kalau muncul error
- **`No HTML file named Index was found`**: file HTML belum ada atau namanya beda. Jalankan fungsi `cekPemasangan` dari editor; di Execution log akan terlihat file mana yang HILANG. Penyebab paling umum: nama diketik `index` (huruf kecil), `Index.html` (jadi `Index.html.html`), atau file belum dibuat.
- **Email akun tidak terbaca**: buka link dengan akun Google kantor (bukan akun pribadi), dan pastikan deployment diatur *Who has access* = domain kantor.

## Update versi
- Data langkah berubah: jalankan `python3 apps/audit-mobile/build_gas.py`, tempel ulang `Data.html`, lalu jalankan `setup` lagi supaya MASTER_LANGKAH ikut diperbarui. Fungsi ini aman diulang dan tidak menghapus isian.
- Kode berubah: tempel ulang file yang berubah, lalu pilih **Deploy › Manage deployments › Edit › Version: New version**. Link `/exec` tetap sama.
- **Setelah setiap update, jalankan `setup` lagi.** Fungsi ini menambah kolom baru di sheet tanpa menghapus isian. Tanpa itu, fitur yang memakai kolom baru gagal menyimpan.
- Pakai link domain `https://script.google.com/a/macros/<domain>/s/<id>/exec`. Link umum `/macros/s/.../exec` membuat "Email akun tidak terbaca" bila Chrome sedang memakai akun non-kantor.

### Kolom yang ditambahkan `setup` per fitur
| Sheet | Kolom | Dipakai untuk |
|---|---|---|
| PENGGUNA | `cabang` | akun auditee dan Branch Head |
| DOKUMEN | `tanggal_akhir`, `periode`, `departemen`, `kepala_jabatan`, `kepala_nama`, `branch_nama`, `branch_email`, `anggota`, `sop`, `catatan` | cover |
| DOKUMEN | `konfirmasi_waktu`, `konfirmasi_oleh`, `notif_waktu`, `notif_cc`, `tolak_alasan`, `tolak_waktu` | persetujuan jadwal oleh Branch Head (setuju atau tolak) |
| DOKUMEN | `pic_layanan` | PIC auditee per service |
| DOKUMEN | `berita_acara` | isian dan status persetujuan Berita Acara (JSON) |
| CAPA | `pic_email`, `notif_waktu`, `notif_dibaca`, `sebelum`, `sesudah` | PIC penerima email dan lampiran foto atau file |
| HASIL | `foto_meta` | foto per langkah |

Daftar lengkap ada di konstanta `COLS` pada `Code.gs`.
- Kalau pakai `clasp`: `clasp clone <scriptId>` sekali, salin isi `gas/` ke folder clone, lalu jalankan `clasp push`.

- **Dashboard**: menu di sidebar dan bar bawah. Tampilan **Konsol** (gabungan) dan **Per cabang**, periode Audit baru atau Arsip Jul–Sep. Memakai dokumen terbaru tiap cabang. % Compliance = C ÷ (C + NC); selisih dibandingkan dengan arsip untuk cabang yang sama.
- **CAPA**: menu di sidebar dan bar bawah, plus tombol **CAPA** di halaman dokumen. Langkah NC otomatis menjadi *issue*. Auditor memilih beberapa issue lalu membuat **satu rekomendasi** (prioritas, PIC, target). Cabang (auditee) mengisi status Open / In Progress / Closed, progres, dan hasil tindak lanjut. Halaman CAPA menampilkan % Avg. Progress, hitungan per status, dan riwayat persentase audit sebelumnya (arsip Jul–Sep dari `data/audit_official_summary.json`, kunci `capa`).
  Data disimpan di sheet **CAPA**. Peran baru **auditee**: isi sheet **PENGGUNA** kolom `peran` = `auditee` dan kolom `cabang` = kode cabang (mis. `SRG`, boleh beberapa dipisah koma). Kolom `cabang` ditambahkan otomatis saat `setup()` dijalankan ulang.

- **Cover** (form **Buat dokumen audit**, dan tombol **Cover** di halaman dokumen): periode audit (tanggal mulai dan selesai), periode yang dicakup, departemen, jabatan dan nama kepala departemen (dropdown, pilih **Lainnya…** untuk mengetik sendiri), Branch Head (nama dan email), lead auditor (pilihan dari auditor aktif), anggota auditor, dan **Index SOP** yang terisi dari audit sebelumnya di cabang yang sama. SOP bisa dicentang, atau ditambah bila belum pernah diaudit. Hanya lead dan anggota auditor yang bisa mengisi dokumen.
- **Persetujuan jadwal oleh Branch Head**: saat **Buat dokumen** ditekan, aplikasi menampilkan **pratinjau email** (penerima, CC, subjek, isi) dan belum mengirim apa pun. CC awalnya berisi lead dan anggota auditor, bisa diubah (maks. 10 alamat). Email terkirim dan dokumen dibuat setelah **Kirim notifikasi dan buat dokumen** ditekan. Email berisi tombol **Tinjau dan setujui jadwal audit** yang membuka halaman persetujuan (`?a=setuju&d=<id dokumen>`). Di sana Branch Head menekan **Setujui jadwal**, atau **Tolak / minta jadwal ulang** dengan alasan (auditor diberi tahu lewat email, mengubah Cover, lalu **Kirim ulang notifikasi**). Persetujuan hanya sah dari akun Google yang emailnya sama dengan email Branch Head di cover, dan dicatat bersama waktunya. Dokumen tidak bisa dikunci sebelum jadwal disetujui. Branch Head harus punya baris di PENGGUNA (`peran` = `auditee`, `cabang` terisi) supaya tugasnya muncul di daftar.
- **PIC auditee per service**: diisi auditor di dalam dokumen, di bagian atas halaman tiap service. Audit sebelumnya di cabang yang sama ditampilkan sebagai riwayat, dengan tombol **Pakai nama ini**.
- **Berita Acara**: tombol **Berita Acara** di halaman Ringkasan (tidak ada untuk arsip). Bagian I–VII mengikuti template docx dan terisi dari cover, ringkasan, dan CAPA. Isian manual: nomor BA, temuan utama (ada tombol **Isi dari daftar NC**), serta nama dan **email** PIC Auditee Operation dan HSE. **Pengajuan hanya bisa setelah dokumen audit dikunci.**
  - **Persetujuan berjenjang, tanpa tanda tangan.** Urutan dari terbawah ke tertinggi: level 1 PIC Operation dan PIC HSE (paralel), level 2 Branch Head, level 3 Lead Auditor (selalu terakhir). Setelah **Kirim untuk persetujuan** (dengan pratinjau email dan CC), email hanya dikirim ke level 1. Setiap level baru menerima email setelah level sebelumnya selesai. Penyetuju membuka link di email (`?a=ba&d=<id>`), memeriksa BA, lalu menekan **Setujui** atau **Tolak** (alasan wajib). Akun yang menekan harus sama dengan email yang tercatat, dan tidak bisa mendahului levelnya.
  - Tempat tanda tangan di BA diganti keterangan **Disetujui secara elektronik** beserta nama, email, dan waktu. BA berstatus final setelah level 3 setuju, dan semua pihak menerima email pemberitahuan. BA yang belum final dicetak dengan tulisan DRAFT.
  - Selama diproses, isi BA terkunci. Auditor bisa **Kirim pengingat** atau **Tarik kembali** (semua persetujuan yang masuk dibatalkan). Penolakan membatalkan semua persetujuan dan memberi tahu tim auditor, lalu BA diperbaiki dan diajukan ulang. Urutan level diatur di konstanta `BA_ROLES` pada `Code.gs` dan `App.html`.
  - **Cetak / simpan PDF** memakai dialog cetak browser (A4).
- **Ringkasan**: status per departemen (Fully Compliant, Minor Issues, Significant Issues, Critical) dan **Category Summary** (SYS, DOC, OPS, COMP) mengikuti sheet SUMMARY dan CATEGORY SUMMARY. Total kategori adalah rata-rata % antar departemen. Status "Unacceptable" untuk skor di bawah 50% ditambahkan aplikasi karena rumus sheet menghasilkan error di rentang itu.

## Cara kerja data
- **DOKUMEN**: satu baris per kunjungan audit cabang. Nomor `FRM-OPS-001-xxxx` dimulai dari 0006 (0001–0005 dipakai audit Agustus–September).
- **CAPA**: satu baris per rekomendasi, lengkap dengan lampiran foto atau file dan PIC yang menerima email.
- **HASIL**: satu baris per dokumen × bagian × langkah. Mulai audit Desember 2026 hanya ada satu status, **Status Audit** (observasi lapangan), yang disimpan di kolom `status_lapangan` (COMPLY / NON-COMPLY / N/A). Kolom `status_dokumen` hanya terisi untuk arsip Juli–September. Ditambah temuan, pelaksana aktual, link foto, siapa yang mengubah, dan kapan.
- Simpan otomatis: isian dikirim sekitar 1 detik setelah diketuk. Kalau sinyal putus, isian disimpan dulu di HP lalu dikirim ulang.
- Dua auditor bisa mengisi layanan berbeda di dokumen yang sama. Penulisan memakai kunci antrean (LockService), jadi tidak saling menimpa.
- **Kunci dokumen** hanya bisa dilakukan bila Status Audit semua langkah sudah diisi dan semua NC punya temuan. Setelah dikunci, server menolak semua perubahan.
- **Ekspor JSON** menyimpan hasil satu dokumen ke folder Drive. File ini dipakai untuk mengarsipkan hasil ke repo dan membandingkan Agustus vs Desember di Gap Analysis.

## Batasan yang perlu diketahui
- Arsip Juli–September tidak punya cover, jadi tombol Cover dan Berita Acara tidak muncul. Draf lama tanpa Branch Head tidak memerlukan konfirmasi.
- Email memakai `MailApp` (kuota harian akun Google). Email notifikasi dan CAPA baru terkirim setelah deploy, tidak di pratinjau.
- Lampiran CAPA dan foto disimpan di Drive. Link hanya terbuka bagi yang punya akses ke folder, dan itu tidak diatur otomatis.
- Persetujuan lewat email adalah catatan persetujuan di sistem (akun, email, waktu), bukan tanda tangan digital tersertifikasi. Penyetuju harus membuka link dengan akun Google kantor yang sama dengan email tercatat. PIC Operation dan HSE yang bukan akun domain kantor tidak bisa menyetujui. Tidak ada pengingat otomatis, gunakan tombol kirim ulang.
- Alamat aplikasi berupa `script.google.com/a/macros/...`; domain sendiri tidak bisa dipakai.
- Tidak ada mode offline penuh. Halaman pertama harus dibuka saat ada sinyal.
- Foto diperkecil di HP (maks. 1600px) sebelum diunggah. Maksimal 3 foto per langkah.
- Pilihan CY Handling dan penarikan full container ditentukan saat dokumen dibuat dan tidak bisa diubah setelahnya.
- Cabang Medan memakai checklist SOP cabang Medan (template MDN: Export 57, Import 58, DC 55, CY 27 langkah). Cabang lain memakai SOP Utama (Head Office).
