# FAT (uji penerimaan) – Form Audit SOP di HP

Cara pakai: kerjakan berurutan, ronde 1 sampai 3. Beri tanda **L** (lulus) atau **G** (gagal) di kolom hasil. Kalau ada yang gagal, catat ID, langkah, dan tangkapan layar, lalu kirim ke saya.

Semua email di uji ini **benar-benar terkirim**. Pakai akun uji atau rekan yang sudah diberi tahu.

---

## 0. Persiapan (sekali saja)

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| P1 | Di Apps Script, pastikan Code.gs, App.html, Index.html, Data.html sudah versi terbaru (sudah saya tempel). | Tidak ada error simpan. | |
| P2 | Jalankan fungsi `setup` (Run). | Execution log selesai tanpa error. Sheet DOKUMEN punya kolom baru `notif_cc`, `pic_layanan`, `berita_acara`, `tolak_alasan`, `tolak_waktu`. | |
| P3 | **Deploy › Manage deployments › Edit › Version: New version › Deploy.** Akses: *Execute as: Me*, *Who has access: Anyone within domain*. | "Deployment successfully updated". | |
| P4 | Pakai **link domain** `https://script.google.com/a/macros/samudera.id/s/.../exec` (bukan `/macros/s/...`). Di HP: buka lewat Chrome, pilih **Tambahkan ke layar utama**. | Aplikasi terbuka, nama akun tampil di pojok kanan atas. | |
| P5 | Siapkan akun (semua akun domain kantor), tambahkan di sheet **PENGGUNA** dengan `aktif` = TRUE: | | |

Akun yang dibutuhkan (boleh akun rekan, minimal 4 orang berbeda):

| Kode | Peran di PENGGUNA | Fungsi |
|---|---|---|
| **A** | `admin` atau `auditor` | Lead auditor (akun Anda) |
| **B** | `auditor` | Anggota auditor |
| **BH** | `auditee`, kolom `cabang` = cabang uji | Branch Head |
| **OPS** | `auditee`, `cabang` = cabang uji | PIC Auditee Operation |
| **HSE** | `auditee`, `cabang` = cabang uji | PIC Auditee HSE |
| **X** | tidak ada di PENGGUNA | Akun tak terdaftar (uji negatif) |

Tips HP: akun berbeda di satu HP, pakai **profil Chrome berbeda** atau tab penyamaran + login akun lain. Atau minta rekan membuka di HP masing-masing.

Cabang uji: pakai satu cabang, misalnya **SRG**. Isi **Catatan** cover dengan `[UJI FAT]` agar mudah dibersihkan.

**Jalan pintas FAT** (hanya untuk uji): kunci dokumen butuh semua langkah terisi (±270 ketukan). Untuk uji Berita Acara tanpa mengisi semuanya, buka sheet DOKUMEN, ubah kolom `status` dokumen uji menjadi `final`. Pengujian kunci yang sebenarnya ada di ronde 3 (F-3).

---

## Ronde 1 – Alur normal (happy path)

### 1A. Buat dokumen dan cover (akun A, HP)

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-101 | Buka aplikasi, menu **Dokumen audit**, tekan **Buat dokumen audit**. | Form cover tampil. Lead auditor berisi akun A. | |
| F-102 | Pilih cabang SRG. | Kepala departemen, Branch Head, dan Index SOP terisi dari audit sebelumnya. | |
| F-103 | Buka dropdown **Jabatan kepala departemen**. | Muncul daftar pilihan, bukan kolom ketik. Pilihan terakhir **Lainnya…**. | |
| F-104 | Pilih **Lainnya…**. | Kolom untuk mengetik jabatan muncul. Ketik "Operational Manager". | |
| F-105 | Ganti **Lead auditor** ke akun B lalu kembali ke A. | Daftar berisi semua auditor aktif. Akun yang jadi lead tidak bisa dicentang sebagai anggota. | |
| F-106 | Centang akun B sebagai anggota. | Tercentang. | |
| F-107 | Isi tanggal mulai 15 Des dan selesai 16 Des. Isi **Branch Head**: nama dan email akun **BH**. | Tanggal tampil sebagai periode. | |
| F-108 | Di Index SOP, centang/hilangkan satu SOP, tekan **tambah SOP** dan isi satu SOP baru. | SOP tambahan muncul dengan label "ditambahkan manual" dan bisa dihapus. | |
| F-109 | Kosongkan email Branch Head lalu tekan **Buat dokumen**. | Muncul pesan error jelas, tidak ada email terkirim. Isi lagi emailnya. | |
| F-110 | Tekan **Buat dokumen**. | Popup **Pratinjau notifikasi email**: Kepada = email BH, CC = A dan B, subjek, isi email lengkap. **Belum ada email terkirim dan dokumen belum dibuat.** | |
| F-111 | Tekan **Kembali ke form**. | Form masih terisi, tidak ada dokumen baru di daftar. | |
| F-112 | Buat dokumen lagi, di popup tambahkan satu email CC (ketik atau tekan nama), lalu **Kirim notifikasi dan buat dokumen**. | Dokumen dibuat (nomor FRM-OPS-001-xxxx), toast "Notifikasi dikirim". Status **Menunggu persetujuan**. | |
| F-113 | Cek kotak masuk BH dan CC. | Email masuk, ada tombol biru **Tinjau dan setujui jadwal audit**, jadwal dan tim auditor benar. | |

### 1B. Persetujuan jadwal (akun BH)

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-121 | Akun **BH**: tekan tombol di email (di HP). | Aplikasi terbuka langsung di halaman **Persetujuan jadwal audit**. | |
| F-122 | Periksa isi halaman. | Tanggal, periode, departemen, kepala departemen, tim auditor, tabel SOP sesuai cover. | |
| F-123 | Tekan **Setujui jadwal**. | Muncul kotak hijau "Jadwal sudah disetujui oleh … pada …". | |
| F-124 | Akun A: cek email dan buka dokumen. | Ada email "Branch Head mengonfirmasi". Cover menampilkan **Disetujui**. | |
| F-125 | Akun BH: buka menu **Dokumen audit**. | Banner "menunggu persetujuan" tidak ada lagi. | |

### 1C. Isi audit dan PIC per service (akun A dan B)

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-131 | Akun A: buka dokumen, pilih satu service (mis. Distribution Center). | Di atas daftar langkah ada kartu **PIC auditee yang diaudit di service ini**. | |
| F-132 | Ketik nama PIC, pindah kolom. | Toast "PIC auditee tersimpan". Keluar lalu masuk lagi: nama masih ada. Nama tampil di kartu service. | |
| F-133 | Isi 5 langkah: 2 **C**, 2 **NC**, 1 **N/A**. Pada NC isi temuan dan pelaksana, tambahkan 1 foto dari kamera HP. | Tersimpan ("Tersimpan jam …"), foto muncul sebagai thumbnail dan terbuka di Drive. | |
| F-134 | Matikan data seluler/Wi-Fi, isi 2 langkah lagi, nyalakan kembali. | Isian tertahan lalu terkirim otomatis setelah sinyal kembali. Tidak ada yang hilang. | |
| F-135 | Akun B: buka dokumen yang sama, isi satu langkah di service lain. | Tersimpan. Isian A dan B tidak saling menimpa. | |
| F-136 | Tekan **Lihat ringkasan**. | Total, Comply, NC, N/A sesuai hitungan manual. **% Compliance = C ÷ (C+NC)**. Tabel **Ringkasan per kategori** (SYS/DOC/OPS/COMP) tampil. | |

### 1D. CAPA (akun A, OPS)

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-141 | Akun A: tekan **CAPA**, pilih NC, buat rekomendasi: isi prioritas, target, **PIC (email akun OPS)**. Lampirkan foto "sebelum" dan satu file PDF. | Tersimpan. | |
| F-142 | Tekan notifikasi ke PIC (atau otomatis saat simpan). | OPS menerima email. | |
| F-143 | Akun OPS: buka menu **CAPA** (bagian "Tugas untuk Anda"). | Tugas tampil. | |
| F-144 | OPS: ubah status ke **In Progress**, progres 50%, unggah foto "sesudah". | Tersimpan. Akun A melihat perubahan. | |
| F-145 | OPS: ubah ke **Closed**. | Status Closed, % Avg. Progress di halaman CAPA ikut berubah. | |

### 1E. Kunci dan Berita Acara berjenjang

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-151 | Akun A: tekan **Kunci dokumen** saat masih ada langkah kosong. | Tombol nonaktif atau pesan "Belum bisa dikunci: … langkah belum diisi". | |
| F-152 | Pakai jalan pintas: ubah `status` jadi `final` di sheet DOKUMEN. Muat ulang aplikasi. | Dokumen berstatus **Final, terkunci**. Isian langkah tidak bisa diubah. | |
| F-153 | Akun A: **Lihat ringkasan › Berita Acara**. Isi Nomor BA, tekan **Isi dari daftar NC**, ringkas temuan. Isi nama dan **email** OPS dan HSE. Tekan **Simpan isian**. | Tersimpan. Pratinjau dokumen di bawah ikut berubah. Tertulis **DRAFT** di atas dokumen. | |
| F-154 | Kosongkan email HSE lalu tekan **Kirim untuk persetujuan**. | Pesan "Email PIC HSE belum benar". Isi lagi. | |
| F-155 | Tekan **Kirim untuk persetujuan**. | Popup pratinjau email: Kepada = OPS dan HSE saja (level 1). **BH dan Lead belum menerima email.** Urutan persetujuan: level 1 OPS dan HSE, level 2 BH, level 3 Lead Auditor (selalu terakhir). | |
| F-156 | Kirim. | Toast "Berita Acara diajukan". Panel **Alur persetujuan**: OPS dan HSE "Menunggu", BH dan Lead "Antre". Tombol **Cetak / simpan PDF** di bawah dokumen terkunci (ikon gembok). Form isian terkunci. | |
| F-157 | Akun OPS: buka tombol di email. | Terbuka halaman Berita Acara tampilan cabang: kartu kuning **Giliran Anda** dengan **Setujui** dan **Tolak** paling atas, tiga langkah bulat (PIC, Branch Head, Lead Auditor), lalu **Baca Berita Acara** (tertutup). Tidak ada kalimat deskripsi. | |
| F-158 | OPS tekan **Setujui**. | Status OPS "Disetujui jam …". Di bawah tertulis "Disetujui secara elektronik" di kolom PIC Operation. **BH dan Lead belum menerima email** (HSE belum setuju). | |
| F-159 | Akun HSE: buka link, **Setujui**. | Toast "diteruskan ke level berikutnya". **BH** menerima email level 2. Lead belum. | |
| F-160 | Akun BH: buka link, **Setujui**. | Akun A (lead) menerima email level 3. | |
| F-161 | Akun A (lead): buka link, **Setujui** (terakhir). | Banner hijau **Disetujui lengkap**. Tulisan DRAFT hilang. Keempat kolom persetujuan terisi nama, email, waktu. | |
| F-162 | Cek email semua pihak. | Semua menerima email "disetujui lengkap" berisi tabel persetujuan. | |
| F-163 | Tombol **Cetak / simpan PDF** (di bawah dokumen) kini aktif tanpa gembok. Tekan. | Dialog cetak terbuka. Hasil PDF: A4, hanya isi BA (tanpa menu dan footer), tabel tidak terpotong jelek, bagian VII muat. | |

---

## Ronde 2 – Uji negatif dan alur penolakan

Gunakan dokumen uji **baru** (atau dokumen kedua), supaya hasil ronde 1 tetap utuh.

### 2A. Penolakan jadwal

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-201 | Buat dokumen baru (Branch Head = BH). Akun BH: buka link email, tekan **Tolak / minta jadwal ulang**, tulis alasan 3 huruf, kirim. | Ditolak oleh sistem: "minimal 5 huruf". | |
| F-202 | Tulis alasan lengkap ("Gudang libur, usul 12–13 Januari"), kirim. | Halaman menampilkan "Anda menolak jadwal ini". | |
| F-203 | Akun A dan B: cek email. | Email "Branch Head meminta jadwal ulang" berisi alasan. | |
| F-204 | Akun A: buka dokumen. | Ada kotak peringatan merah berisi alasan penolakan. Tombol **Kunci dokumen** tidak aktif (belum disetujui). | |
| F-205 | Akun A: **Cover**, ubah tanggal, simpan. Tekan **Kirim ulang notifikasi**, cek pratinjau, kirim. | Email baru terkirim ke BH. Peringatan penolakan hilang. | |
| F-206 | Akun BH: buka link, **Setujui jadwal**. | Disetujui. | |
| F-207 | Akun BH: tekan lagi tombol di email lama. | Halaman menampilkan "Jadwal sudah disetujui", tidak ada tombol. Tidak ada persetujuan ganda. | |

### 2B. Siapa yang boleh dan tidak boleh

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-211 | Akun **X** (tidak terdaftar) buka link persetujuan jadwal dari email BH. | Halaman terbuka tapi tidak ada tombol, tertulis menunggu persetujuan Branch Head. | |
| F-212 | Akun **OPS** (auditee) buka link jadwal. | Sama dengan F-211, tidak bisa menyetujui. | |
| F-213 | Akun **X** buka dokumen, coba isi langkah audit. | Ditolak: akun belum terdaftar sebagai auditor. | |
| F-214 | Akun **auditor lain yang bukan anggota** (bukan A/B) buka dokumen, coba isi langkah. | Pesan "hanya bisa diisi oleh lead dan anggota auditor". | |
| F-215 | Akun OPS (auditee) coba buka dokumen dan isi langkah audit. | Tidak bisa mengisi. Menu CAPA hanya menampilkan tugas dan cabangnya. | |
| F-216 | Buka link `…/exec?a=ba&d=kodengawur`. | Pesan "Dokumen tidak ditemukan", aplikasi tidak rusak. | |
| F-217 | Akun BH coba mengonfirmasi dokumen **cabang lain** (ganti id di link dengan dokumen cabang berbeda). | Ditolak: bukan Branch Head yang tercatat. | |

### 2C. Berita Acara: penolakan, urutan, tarik kembali

Siapkan dokumen uji dengan `status` = `final` (jalan pintas), jadwal disetujui, dan isian BA lengkap.

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-221 | Ajukan BA. **Sebelum OPS dan HSE menyetujui**, akun BH buka link BA dan tekan Setujui (jika tombol tidak muncul, coba lewat link). | Tidak ada tombol, atau pesan "Belum giliran Anda … menunggu PIC Operation dan HSE". | |
| F-222 | Akun A (lead) mencoba menyetujui sebelum level 1 dan BH selesai. | Sama: belum giliran. Lead hanya bisa setuju paling akhir, setelah BH. | |
| F-223 | OPS menyetujui, lalu OPS menekan setujui lagi. | "Anda sudah menyetujui". Level 2 belum jalan karena HSE belum. | |
| F-224 | Akun A coba **Simpan isian** saat BA diproses. | Form terkunci. Tidak bisa diubah. | |
| F-225 | HSE menekan **Tolak**, alasan pendek (3 huruf), kirim. | Ditolak: minimal 5 huruf. | |
| F-226 | HSE tolak dengan alasan lengkap. | Status BA **Ditolak**, alasan tampil, **persetujuan OPS yang sudah masuk ikut dibatalkan**. | |
| F-227 | Akun A dan B: cek email. | Email "Berita Acara ditolak" berisi alasan. | |
| F-228 | Akun A: perbaiki temuan, **Tarik kembali untuk diubah** bila perlu, simpan, ajukan ulang. | Pengajuan baru, level 1 menunggu lagi dari nol. | |
| F-229 | Setelah OPS dan HSE setuju, akun A tekan **Tarik kembali untuk diubah** (klik dua kali: konfirmasi). | Semua persetujuan hilang, status Draft, isi bisa diubah. OPS dan HSE menerima email "ditarik kembali". | |
| F-230 | Ajukan ulang, lalu tekan **Kirim pengingat**. | Pratinjau email, email pengingat ke penyetuju level berjalan saja. | |
| F-231 | Selesaikan semua level sampai final. Lalu coba **Tarik kembali** atau ubah isian. | Ditolak: BA sudah final. | |
| F-232 | Ajukan BA pada dokumen yang **belum final** (tanpa jalan pintas). | Tombol **Kirim untuk persetujuan** nonaktif, ada petunjuk "Kunci dokumen audit dulu". | |

### 2D. Validasi lain

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-241 | Cover: isi email CC dengan alamat salah ("abc"). | Pesan "Email CC … belum benar". | |
| F-242 | Cover: isi CC lebih dari 10 alamat. | Pesan "CC maksimal 10 alamat". | |
| F-243 | Cover: tanggal selesai lebih awal dari tanggal mulai. | Ditolak dengan pesan jelas. | |
| F-244 | Akun B (anggota, bukan lead) tekan **Cover** lalu simpan perubahan. | Ditolak: cover hanya bisa diubah lead atau admin. | |
| F-245 | Buat dokumen dengan lead = akun lain dan Anda bukan anggota. | Ditolak: "Anda harus menjadi lead atau anggota". | |

---

## Ronde 3 – Regresi, kondisi khusus, dan HP

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-301 | **Ganti Branch Head**: pada dokumen yang sudah disetujui, ubah email BH di Cover. | Muncul pratinjau email. Setelah kirim, persetujuan lama hilang dan BH baru menerima email. | |
| F-302 | **Ganti lead auditor** lewat Cover. | Lead baru bisa mengisi. Lead lama yang tidak jadi anggota tidak bisa lagi mengisi. | |
| F-303 | **Penguncian nyata**: pada satu dokumen, isi semua langkah (pakai N/A untuk percepatan), pastikan semua NC punya temuan, tekan **Kunci dokumen**. | Berhasil. Setelah itu server menolak perubahan isian. Pesan penghambat sebelumnya hilang. | |
| F-304 | **Ekspor**: di Ringkasan tekan **Simpan JSON ke Drive**. | Link file di Drive muncul dan bisa dibuka. | |
| F-305 | Dokumen **Medan (MDN)** atau cabang lain: buat dokumen dan buka cover. | Kepala departemen, Branch Head, dan SOP terisi sesuai cabang. Jumlah langkah sesuai (MDN memakai checklist Medan). | |
| F-306 | Dokumen dengan **CY** dan **Full container** dicentang. | Bagian CY Handling muncul. Index SOP dan cover tidak error. | |
| F-307 | **Arsip Jul–Sep**: buka salah satu dokumen arsip (nomor 0001–0005). | Hanya bisa dibaca. Ringkasan dan Category Summary sesuai sheet resmi. Tombol Cover dan Berita Acara tidak ada. | |
| F-308 | **Dashboard**: buka Konsol dan Per cabang, periode Audit baru dan Arsip. | Angka tampil, tidak error. Dokumen uji ikut terhitung pada "Audit baru". | |
| F-309 | **Draf lama** (dokumen sebelum fitur cover, jika ada). | Tetap bisa dibuka dan diisi, tidak minta persetujuan jadwal. | |
| F-310 | Dua akun mengisi dokumen yang sama bersamaan, 5 menit. | Tidak ada data hilang atau tertimpa. | |

### Khusus HP

| ID | Langkah | Harapan | Hasil |
|---|---|---|---|
| F-321 | Buka dari **ikon layar utama**. | Aplikasi terbuka tanpa error "Email akun tidak terbaca". | |
| F-322 | Buka dari **link di email** lewat aplikasi Gmail di HP. | Terbuka di browser dan langsung ke halaman persetujuan. Bila diminta pilih akun, pilih akun kantor. | |
| F-323 | Putar layar ke mode lanjut (landscape) dan kembali. | Tata letak tetap rapi, header dan bar bawah tidak menimpa konten saat scroll. | |
| F-324 | Isi form cover dengan keyboard HP. | Kolom aktif tidak tertutup keyboard. Popup pratinjau email bisa di-scroll sampai tombol kirim. | |
| F-325 | Foto dari kamera: ambil foto langkah dan foto lampiran CAPA. | Terunggah dan thumbnail tampil. Ukuran wajar (diperkecil). | |
| F-326 | Halaman Berita Acara: preview dokumen di layar sempit. | Tampil seperti selembar A4 pas lebar layar. Tombol − dan + memperbesar (60%, 80%, 100%), bisa digeser. Tabel dan kolom tanda tangan tidak bertumpuk. | |
| F-327 | **Cetak BA dari HP**: menu cetak browser, pilih **Simpan sebagai PDF**. | Bila tidak bisa atau hasil jelek, catat. Cadangan: cetak dari laptop. | |
| F-328 | Sebelum semua menyetujui: lihat tombol **Cetak / simpan PDF** (di bawah dokumen) dan coba cetak lewat menu browser. | Tombol nonaktif dengan gembok. Hasil cetak kosong (isi BA tidak ikut tercetak). | |
| F-329 | **Akses cabang**: login akun auditee cabang A, lalu cek Dokumen, CAPA, Dashboard. | Hanya cabang sendiri yang tampil. Tidak ada dokumen, angka, atau CAPA cabang lain. | |
| F-330 | Akun auditee buka langsung tautan dokumen cabang lain (jika ada ID-nya). | Ditolak: "Akun Anda tidak punya akses ke dokumen ini". | |
| F-331 | Akun belum terdaftar di PENGGUNA (bukan BH dan PIC): buka aplikasi. | Tidak ada dokumen yang tampil. | |
| F-332 | Akun PIC: buka CAPA dan tugasnya. | Tampilan cabang: ringkasan "tugas menunggu" dengan hitung mundur, layar tugas dengan tombol progres (Belum mulai, 25%, 50%, 75%, Selesai). Selesai tanpa isi hasil ditolak. Tanpa deskripsi. | |
| F-333 | Navigasi bawah di HP. | Bar putih penuh dengan lekukan dan tombol + menonjol di tengah (auditor). Akun cabang: 4 menu tanpa tombol +. | |

---

## Pembersihan setelah FAT

1. Sheet **DOKUMEN**: hapus baris dokumen uji (catatan `[UJI FAT]`).
2. Sheet **HASIL**: hapus baris dengan `doc_id` dokumen uji. Sheet **CAPA**: hapus baris dengan `doc_id` yang sama.
3. Folder Drive **MKT Audit SOP – Foto & Ekspor**: hapus foto dan lampiran uji.
4. **Project Settings › Script properties › `NEXT_NO`**: kembalikan ke nomor berikutnya yang seharusnya, bila belum ada dokumen asli yang dibuat setelah uji.
5. Hapus akun uji dari sheet **PENGGUNA** (atau set `aktif` FALSE).

## Lembar temuan

| ID uji | Yang terjadi | Seharusnya | Perangkat/akun | Foto layar |
|---|---|---|---|---|
| | | | | |

Kriteria lulus: semua ID **L** pada ronde 1 dan 2, dan tidak ada **G** pada F-303, F-307, F-321, F-322. Hal lain yang gagal dicatat dan diperbaiki sebelum dipakai audit sungguhan.
