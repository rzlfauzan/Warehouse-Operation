---
title: "Instruksi Kerja Gudang: Inbound, Put Away, Picking, Outbound"
subtitle: "PT Masaji Kargosentra Tama · DC, Export, Import"
date: "2 Desember 2026"
lang: id
---

| Nomor dokumen | Revisi | Acuan |
|---|---|---|
| (belum ada) | Draf | SOP-OPS-002 R.03, SOP-OPS-003 R.02, SOP-OPS-004 R.03 |

# Ruang lingkup

Instruksi kerja ini menurunkan tiga SOP menjadi langkah kerja harian untuk inbound, put away, picking, dan outbound: DC (SOP-OPS-002 R.03, IK-01 sampai IK-04), Export (SOP-OPS-003 R.02, IK-05 sampai IK-08), dan Import (SOP-OPS-004 R.03, IK-09 sampai IK-12).

- Berlaku untuk operasional gudang DC, gudang ekspor (CFS ekspor), dan gudang impor (CFS impor) PT Masaji Kargosentra Tama.
- Penanganan barang tidak sesuai (rusak, kurang, lebih) mengikuti SOP-OPS-008 Penanganan Ketidaksesuaian Barang.
- Pemeriksaan kendaraan oleh Security mengikuti SOP-OPS-007 Area Terbatas Gudang.
- Dokumen ini panduan kerja, bukan checklist audit. Isinya tidak dimasukkan ke form Audit SOP Mobile.

| Peran | Tugas utama di instruksi ini |
|---|---|
| Admin | Terima info pelanggan, cek dokumen, buat order di WMS, paletisasi, siapkan Pallet ID |
| Security | Registrasi kendaraan, cek dokumen, pemeriksaan kabin |
| Checker | Cek kendaraan, awasi bongkar/muat, tally jumlah dan kondisi kargo |
| TKBM | Bongkar dan muat kargo |
| Operator Forklift / Put Away Staff / Picker | Put away, picking, scan lokasi dan barang |
| Ops Section Head | Periksa dan tanda tangani Good Receipt Report, Surat Jalan, Inbound/Outbound Confirmation Report, Delivery Order MKT |

# IK-01 DC: Inbound

Inbound selesai ketika Good Receipt Report dan Surat Jalan sudah ditandatangani dan barang siap dipaletisasi. Acuan: SOP-OPS-002 6.1 langkah 1 sampai 16.

1. Persiapan oleh Admin
    1. Terima informasi data pengiriman dari pelanggan melalui email resmi.
    2. Pastikan transporter yang datang adalah client transporter, yaitu transporter yang ditunjuk langsung oleh pelanggan.
2. Kedatangan kendaraan di pos Security
    1. Registrasi kendaraan yang datang.
    2. Periksa kelengkapan dokumen: Surat Jalan dan Packing List.
    3. Lakukan pemeriksaan kabin dan isi Form Pemeriksaan Kabin.
    4. Jika ada temuan, laporkan ke Manajemen MKT untuk ditindaklanjuti.
3. Pemeriksaan dokumen oleh Admin
    1. Periksa kembali Surat Jalan dan Packing List dari transporter.
    2. Jika dokumen tidak lengkap, konfirmasi ke pelanggan untuk melengkapinya.
    3. Jika transporter tiba setelah pukul 16:00, konfirmasi overtime ke pelanggan melalui email resmi.
4. Order inbound di WMS
    1. Buat order inbound (Job Information Inbound) di WMS MKT.
    2. Lakukan packing detail entry atau upload Template Inbound (Excel) ke WMS.
    3. Serahkan dokumen inbound (Packing List dan Surat Jalan) ke Checker.
5. Pemeriksaan kendaraan oleh Checker
    1. Periksa kelengkapan dan kelayakan kendaraan transporter memakai Form Pemeriksaan Kelengkapan & Kelayakan Kendaraan.
    2. Jika ada temuan, catat dan laporkan ke transporter untuk ditindaklanjuti.
6. Pembongkaran kargo
    1. Checker dan TKBM membongkar kargo.
    2. Catat dan dokumentasikan setiap aktivitas pembongkaran.
7. Tally oleh Checker
    1. Periksa jumlah dan kondisi kargo, lalu catat di Tally Report.
    2. Jika ada ketidaksesuaian, catat dan laporkan ke Manajemen. Tangani sesuai SOP-OPS-008.
8. Pengesahan dokumen
    1. Ops Section Head memeriksa dan menandatangani Good Receipt Report.
    2. Ops Section Head, Checker, dan transporter menandatangani Surat Jalan.

# IK-02 DC: Put Away

Put away selesai ketika semua pallet sudah di-scan di lokasi simpan dan Inbound Confirmation Report ditandatangani. Acuan: SOP-OPS-002 6.1 langkah 17 sampai 21.

1. Paletisasi oleh Admin
    1. Lakukan paletisasi barang di WMS berdasarkan hasil inbound.
    2. Cetak Pallet ID Label dan Put Away List.
    3. Serahkan Pallet ID Label ke Checker atau Put Away Staff.
2. Penempelan Pallet ID
    1. Tempel Pallet ID di pojok depan kanan bawah kargo.
    2. Pastikan nomor Pallet ID sesuai Put Away List.
3. Penyimpanan oleh Operator Forklift / Put Away Staff
    1. Pindahkan pallet ke lokasi simpan sesuai Put Away List.
    2. Scan Pallet ID dan lokasi penyimpanan memakai scanner.
    3. Pastikan hasil scan tercatat di WMS sebagai Put Away Report.
4. Pengesahan
    1. Ops Section Head memeriksa Put Away Report.
    2. Ops Section Head memeriksa dan menandatangani Inbound Confirmation Report.

# IK-03 DC: Picking

Picking selesai ketika semua barang di order sudah diambil dan di-scan sesuai Outbound Picking Report. Acuan: SOP-OPS-002 6.2 langkah 1 sampai 6.

1. Order outbound oleh Admin
    1. Terima informasi data pengeluaran dari pelanggan melalui email resmi.
    2. Buat Job Information Outbound di WMS MKT.
    3. Lakukan order detail entry atau upload Template Outbound (Excel) ke WMS.
    4. Cetak Outbound Picking Report dan serahkan ke Operator Forklift atau Picker Staff.
2. Pengambilan barang oleh Operator Forklift / Picker Staff
    1. Ambil barang dari lokasi yang tertera di Outbound Picking Report.
    2. Scan identitas barang memakai scanner saat diambil.
    3. Cocokkan item dan jumlah yang diambil dengan Outbound Picking Report.
3. Penyerahan ke area muat
    1. Bawa barang hasil picking ke area muat.
    2. Jika ada selisih atau barang tidak sesuai, catat dan laporkan ke Admin dan Manajemen. Tangani sesuai SOP-OPS-008.

# IK-04 DC: Outbound

Outbound selesai ketika kargo sudah dimuat dan Delivery Order MKT serta Outbound Confirmation Report ditandatangani Ops Section Head. Acuan: SOP-OPS-002 6.2 langkah 7 sampai 17.

1. Kedatangan kendaraan di pos Security
    1. Pastikan transporter adalah client transporter, yaitu transporter yang ditunjuk langsung oleh pelanggan.
    2. Registrasi kendaraan yang datang.
    3. Periksa kelengkapan dokumen: Delivery Order pelanggan dan Packing List.
    4. Lakukan pemeriksaan kabin dan isi Form Pemeriksaan Kabin.
    5. Jika ada temuan, laporkan ke Manajemen MKT untuk ditindaklanjuti.
2. Pemeriksaan dokumen oleh Admin
    1. Periksa kembali Delivery Order pelanggan dan Packing List dari transporter.
    2. Jika dokumen tidak lengkap, konfirmasi ke pelanggan untuk melengkapinya.
    3. Jika transporter tiba setelah pukul 16:00, konfirmasi overtime ke pelanggan melalui email resmi.
    4. Siapkan Delivery Order MKT untuk pengiriman ini.
3. Pemeriksaan kendaraan oleh Checker
    1. Periksa kelengkapan dan kelayakan kendaraan memakai Form Pemeriksaan Kelengkapan & Kelayakan Kendaraan.
    2. Jika ada temuan, catat dan laporkan ke transporter untuk ditindaklanjuti.
4. Pemuatan kargo
    1. Checker dan TKBM memuat kargo hasil picking ke kendaraan.
    2. Cocokkan kargo yang dimuat dengan Delivery Order pelanggan, Delivery Order MKT, dan Packing List.
    3. Catat dan dokumentasikan setiap aktivitas pemuatan.
5. Pengesahan dan pelepasan kendaraan
    1. Admin menyiapkan Outbound Confirmation Report dari WMS.
    2. Ops Section Head memeriksa dan menandatangani Delivery Order MKT dan Outbound Confirmation Report.
    3. Serahkan dokumen pengiriman ke transporter sebelum kendaraan keluar.

# IK-05 Export: Inbound

Inbound ekspor selesai ketika kargo sudah dibongkar, di-tally, dan setiap ketidaksesuaian sudah dibuatkan Berita Acara. Acuan: SOP-OPS-003 Operasional Ekspor R.02 (terbit 3 November 2025), 6.1 langkah 1 sampai 19.

1. Persiapan oleh Admin
    1. Terima informasi data pengiriman dari pelanggan melalui email resmi.
    2. Pastikan transporter adalah client transporter, yaitu transporter yang ditunjuk langsung oleh pelanggan.
2. Kedatangan kendaraan di pos Security
    1. Registrasi kendaraan dan periksa Surat Jalan serta Packing List.
    2. Lakukan pemeriksaan kabin serta kelayakan dan kelengkapan kendaraan memakai form pemeriksaan kendaraan.
    3. Tukar SIM pengemudi dengan ID Card Visitor.
    4. Jika ada temuan, laporkan ke Manajemen MKT untuk ditindaklanjuti.
3. Pemeriksaan dokumen oleh Admin
    1. Periksa kembali dokumen dari transporter: Booking Confirmation (jika ada), Surat Jalan, PEB, NPE, Packing List, Invoice.
    2. Jika tidak lengkap, minta pelanggan melengkapi melalui email.
    3. Jika transporter tiba setelah pukul 17:00, konfirmasi overtime ke pelanggan melalui email resmi.
    4. Buat order inbound (Job Information Inbound) di WMS MKT.
4. Serah terima dokumen
    1. Account Officer menyerahkan dokumen inbound ke Admin Warehouse.
    2. Admin Warehouse menyerahkan Packing List, Surat Jalan, dan draft Tally Sheet ke Admin Checker.
5. Pembongkaran oleh Checker dan TKBM
    1. Foto segel sebelum kontainer atau truk dibuka.
    2. Bongkar kargo memakai aplikasi WMS, catat dan dokumentasikan setiap aktivitas.
    3. Untuk kargo dari Kawasan Berikat, serahkan potongan segel dan sticker Bea Cukai ke Account Officer untuk disimpan.
    4. Scan Carton Barcode Label jika diminta pelanggan.
6. Tally dan ketidaksesuaian
    1. Periksa jumlah dan kondisi kargo, lalu catat di Tally Report.
    2. Jika ada ketidaksesuaian, Checker membuat Berita Acara dan menanganinya sesuai SOP-OPS-008.

# IK-06 Export: Put Away

Put away ekspor selesai ketika semua pallet di-scan di lokasi simpan dengan Pallet ID menghadap ke depan. Acuan: SOP-OPS-003 6.1 langkah 20 sampai 22.

1. Admin melakukan paletisasi di WMS dan membuat Pallet ID Label untuk Checker atau Labor.
2. Tempel Pallet ID di pojok depan kanan bawah kargo.
3. Operator Forklift atau Put Away Staff menyimpan pallet sesuai Put Away List dan scan lokasi penyimpanan memakai scanner.
4. Pastikan Pallet ID menghadap ke depan di lokasi penyimpanan.

# IK-07 Export: Picking

Picking ekspor selesai ketika barang sudah diambil sesuai CLP dan Picking Report. Acuan: SOP-OPS-003 6.2 langkah 1 sampai 6.

1. Account Officer menerima informasi pengeluaran dari pelanggan melalui email resmi.
2. Account Officer memastikan Container Load Plan (CLP) sesuai dengan Tally Report.
3. Account Officer menyerahkan CLP dan Tally Report ke Admin Warehouse.
4. Admin Warehouse menyerahkan copy CLP dan Picking Report ke Picker Staff.
5. Operator Forklift atau Picker Staff mengambil barang berdasarkan CLP dan Picking Report, lalu mencatat hasilnya di Outbound Picking Report.

# IK-08 Export: Outbound (Stuffing Kontainer)

Stuffing selesai ketika semua kargo dimuat, hasil scan lengkap, dan segel pelayaran serta segel Bea Cukai terpasang dan didokumentasikan. Acuan: SOP-OPS-003 6.2 langkah 8 sampai 20.

1. Pemeriksaan kontainer oleh Surveyor
    1. Terima copy CLP dan Tally Report dari Admin Warehouse.
    2. Periksa ulang kondisi kontainer berdasarkan pemeriksaan di depo (SOP-OPS-005).
    3. Jika ada ketidaksesuaian, buat Berita Acara dan informasikan ke Trucking Staff.
2. Persiapan barang oleh Checker / Labor
    1. Terima copy CLP dan Tally Report dari Admin Warehouse.
    2. Periksa, hitung fisik, dan beri marking barang berdasarkan CLP dan Tally Report.
3. Pemuatan
    1. Surveyor memeriksa dan menghitung ulang kargo, lalu scan Pallet ID sebelum kargo dimuat.
    2. Surveyor mendokumentasikan pemuatan minimal pada 25%, 50%, 75%, dan 100% kargo dimuat.
    3. Checker dan Surveyor melapor ke Admin Warehouse bahwa muat selesai.
4. Verifikasi oleh Admin Warehouse
    1. Periksa hasil scan Surveyor di WMS outbound report.
    2. Instruksikan Picker Staff memeriksa ulang.
    3. Jika hasil scan tidak lengkap, instruksikan Picker dan Checker menelusuri fisik barang yang kurang.
5. Penyegelan
    1. Admin Warehouse menyerahkan Segel Pelayaran dan Segel Bea Cukai ke Surveyor.
    2. Surveyor memasang segel di pintu kontainer.
    3. Surveyor mendokumentasikan penutupan pintu dan segel yang terpasang.

# IK-09 Import: Inbound (Pembongkaran Kontainer)

Inbound impor selesai ketika kargo sudah dibongkar, dicocokkan dengan manifest, diberi label per Master BL, dan laporan stripping terkirim ke pelanggan dalam 1x24 jam. Acuan: SOP-OPS-004 Operasional Impor R.03 (terbit 3 September 2026), 6.4.

1. Persiapan oleh Staff Operasional
    1. Terima lampiran surat izin stripping dari Account Officer.
    2. Serahkan izin stripping ke TPS dan cetak label impor.
    3. Pastikan surat izin stripping yang disetujui Bea Cukai sudah diterima sebelum bongkar.
2. Sebelum kontainer dibuka
    1. Foto segel dan sisi luar kontainer.
    2. Cocokkan data kontainer dengan manifest. Jika tidak sesuai, minta pelanggan melakukan perbaikan (redress, SOP-OPS-004 6.8).
3. Pembongkaran
    1. Foto atau video kontainer saat dibongkar.
    2. Identifikasi, hitung, dan beri marking barang sesuai manifest, lalu catat di Tally Sheet.
    3. Cek item barang: HBL, sticker DG, nama shipper, nomor PO, jumlah barang, nama consignee, jenis kemasan, alamat pengiriman, deskripsi barang.
    4. Beri label pada setiap Master BL.
    5. Jika barang tidak sesuai manifest, tangani sesuai SOP-OPS-008.
4. Pelaporan
    1. Kirim laporan stripping dan Berita Acara (ditandatangani Bea Cukai) ke pelanggan dalam 1x24 jam setelah kontainer selesai di-stripping.

# IK-10 Import: Put Away (Penyimpanan di Gudang)

Put away impor selesai ketika jumlah barang cocok dengan manifest atau tally dan lokasinya tercatat di WMS. Acuan: SOP-OPS-004 R.03, 6.6.

1. Pastikan jumlah barang sesuai manifest dan Tally Sheet.
2. Cek item barang dengan daftar cek yang sama seperti saat pembongkaran (HBL sampai deskripsi barang).
3. Instruksikan Operator Forklift menyimpan barang ke lokasi yang ditentukan.
4. Input lokasi barang di WMS.
5. Untuk barang DG (Dangerous Goods), OD (Over Dimension), dan OW (Over Weight), input dengan penanda khusus di WMS.
6. Siapkan barang yang akan diperiksa fisik oleh Bea Cukai.

# IK-11 Import: Picking

Picking impor selesai ketika barang sesuai dokumen pengeluaran sudah dipindahkan ke transit area. Acuan: SOP-OPS-004 R.03, 6.7.

1. Terima dan verifikasi dokumen pengeluaran: SPPB, DO, dan Surat Jalan.
2. Instruksikan Operator Forklift mengambil barang dari lokasi simpan ke transit area.
3. Cocokkan barang dengan dokumen pengeluaran memakai daftar cek item (HBL sampai deskripsi barang).

# IK-12 Import: Outbound (Pengeluaran Barang)

Outbound impor selesai ketika barang dimuat, armada disegel sesuai jenisnya, dan Surat Jalan ditandatangani saat serah terima. Acuan: SOP-OPS-004 R.03, 6.7.

1. Staff Operasional memeriksa kelayakan dan kelengkapan kendaraan.
2. TKBM dan Operator Forklift memuat kargo sesuai instruksi.
3. Dokumentasikan:
    1. Foto atau bukti fisik barang saat dimuat ke truk.
    2. Foto nomor segel yang terpasang. Catat nomor segel sebagai dokumen pendukung pengeluaran.
4. Pasang segel sesuai jenis armada:
    1. CDD: 1 segel.
    2. CDE: 2 segel.
    3. Truk terbuka: 1 segel.
    4. Wing Box: 3 segel.
5. Serah terima barang ke pelanggan dan tanda tangani Surat Jalan.

# Dokumen dan catatan

| Dokumen | Dipakai di | Dibuat / diisi oleh |
|---|---|---|
| Email resmi pelanggan (info pengiriman / pengeluaran) | IK-01, IK-03, IK-05, IK-07 | Pelanggan |
| Surat Jalan, Packing List | IK-01, IK-05 | Transporter; ditandatangani Ops Section Head, Checker, transporter |
| Form Pemeriksaan Kabin | IK-01, IK-04, IK-05 | Security |
| Form Pemeriksaan Kelengkapan & Kelayakan Kendaraan | IK-01, IK-04, IK-12 | Checker / Staff Operasional |
| Job Information Inbound, Template Inbound | IK-01, IK-05 | Admin (WMS) |
| Tally Report / Tally Sheet | IK-01, IK-05, IK-09 | Checker |
| Good Receipt Report | IK-01 | Ops Section Head (tanda tangan) |
| Pallet ID Label, Put Away List, Put Away Report | IK-02, IK-06 | Admin, Put Away Staff (WMS) |
| Inbound Confirmation Report | IK-02 | Ops Section Head (tanda tangan) |
| Job Information Outbound, Template Outbound | IK-03 | Admin (WMS) |
| Outbound Picking Report | IK-03, IK-07 | Picker (WMS) |
| PEB, NPE, Invoice, Booking Confirmation | IK-05 | Pelanggan |
| Container Load Plan (CLP), Picking Report | IK-07, IK-08 | Account Officer, Admin Warehouse |
| Surveyor Report, Segel Pelayaran, Segel Bea Cukai | IK-08 | Surveyor |
| Surat izin stripping, Manifest, laporan stripping | IK-09 | Account Officer, Staff Operasional |
| SPPB, DO, Surat Jalan (pengeluaran impor) | IK-11, IK-12 | Pelanggan |
| Delivery Order pelanggan, Delivery Order MKT | IK-04 | Pelanggan; DO MKT ditandatangani Ops Section Head |
| Outbound Confirmation Report | IK-04 | Ops Section Head (tanda tangan) |

Perlu dikonfirmasi pemilik SOP sebelum instruksi ini diterbitkan:

- Langkah berikut tidak tertulis eksplisit di SOP-OPS-002 dan ditambahkan sebagai langkah praktis: cetak Outbound Picking Report, cocokkan hasil picking dan muatan dengan dokumen, bawa barang ke area muat, siapkan DO MKT dan Outbound Confirmation Report, serahkan dokumen ke transporter.
- Batas overtime berbeda antar SOP: DC (SOP-OPS-002 R.03) pukul 16:00, Export (SOP-OPS-003 R.02) pukul 17:00. Instruksi ini mengikuti SOP masing-masing; checklist audit 2026 untuk DC masih memakai 17:00.
- Import: langkah aktivitas di PDF SOP-OPS-004 R.03 berupa gambar flowchart sehingga tidak terbaca. IK-09 sampai IK-12 disusun dari dokumen, daftar cek, aturan segel, dan batas 1x24 jam yang tertulis di R.03, ditambah kriteria checklist audit Impor 2026 (berbasis R.02). Mohon dicek dengan flowchart R.03.
- Import: dokumen pengeluaran di R.03 adalah SPPB, DO, dan Surat Jalan; Picking Report atau Outbound Confirmation Report tidak disebut, jadi tidak ditambahkan.
- Nomor dokumen IK, revisi, dan lembar pengesahan belum ada.

Sumber: SOP-OPS-002 Operasional Distribution Center R.03 (17 November 2025), SOP-OPS-003 Operasional Ekspor R.02 (3 November 2025), SOP-OPS-004 Operasional Impor R.03 (3 September 2026).
