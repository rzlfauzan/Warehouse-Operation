#!/usr/bin/env python3
"""Bangun data/audit_extra_v1.json: layanan tambahan form audit HP yang belum ada di audit_dataset_v3.json.
 - MULTIMODE (55 langkah, hasil Jul-Sep 2026 per cabang) dari sheet MULTIMODE tiap file audit cabang
 - TIMBANG (Jembatan Timbang, hanya Medan, 9 langkah) dari file audit Medan
 - MONITORING (Sistem Monitoring): satu langkah per sel penanda di sheet 'Matrix Implementasi Sistem - Per Customer'
   (file 'Warehouse Operation // Monitoring Implementasi KPI & Sistem - Operational Cabang'), tanpa hasil arsip per langkah.
Dibaca dari Google Sheets pada 2026-12-11. Jalankan: python3 scripts/make_extra_sheets.py"""
import json, pathlib
R = pathlib.Path(__file__).resolve().parents[1]

# ---------- MULTIMODE ----------
SEC = [  # id, nama, rujukan SOP
 ('M1', 'Penyiapan armada: penerimaan order dan validasi', 'SOP-TRA-OPS-001 §6.1 langkah 1-4'),
 ('M2', 'Penyiapan armada: ketersediaan dan penugasan armada', 'SOP-TRA-OPS-001 §6.1 langkah 5-8'),
 ('M3', 'Penyiapan armada: Journey Management Plan dan pemeriksaan kendaraan', 'SOP-TRA-OPS-001 §6.1 langkah 9-12'),
 ('M4', 'Penyiapan armada: uang jalan dan pemberian instruksi', 'SOP-TRA-OPS-001 §6.1 langkah 13-16'),
 ('M5', 'Pembersihan kendaraan: pra pengiriman', 'SOP-TRA-OPS-003 §6.1 langkah 1-3'),
 ('M6', 'Pembersihan kendaraan: pasca pengiriman', 'SOP-TRA-OPS-003 §6.1 langkah 5-6'),
 ('M7', 'Pengiriman barang: pra keberangkatan dan perjalanan', 'SOP-TRA-OPS-002 §6.1 langkah 1-6'),
 ('M8', 'Pengiriman barang: proses muat', 'SOP-TRA-OPS-002 §6.1 langkah 5-10'),
 ('M9', 'Pengiriman barang: perjalanan ke tujuan dan bongkar', 'SOP-TRA-OPS-002 §6.1 langkah 11-15'),
 ('M10', 'Pengiriman barang: serah terima dan pengembalian dokumen', 'SOP-TRA-OPS-002 §6.1 langkah 16-19'),
 ('M11', 'Aturan pengemudi: kelayakan kendaraan dan pengangkutan barang', 'SOP-TRA-OPS-004 §7a-7b'),
 ('M12', 'Aturan pengemudi: pemeriksaan harian dan waktu mengemudi', 'SOP-TRA-OPS-004 §7c-7d'),
 ('M13', 'Aturan pengemudi: keselamatan dan disiplin berkendara', 'SOP-TRA-OPS-004 §7e-7f'),
 ('M14', 'Aturan pengemudi: APD dan penanganan kerusakan di jalan', 'SOP-TRA-OPS-004 §7g-7h'),
]
S_OF = {}  # no -> id seksi
for no, sid in [(1,'M1'),(5,'M2'),(9,'M3'),(13,'M4'),(17,'M5'),(22,'M6'),(24,'M7'),(29,'M8'),(33,'M9'),(37,'M10'),(41,'M11'),(45,'M12'),(48,'M13'),(53,'M14')]:
    S_OF[no] = sid
cur = None
for n in range(1, 56):
    cur = S_OF.get(n, cur); S_OF[n] = cur
D, O, Y, C = 'DOC', 'OPS', 'SYS', 'COMP'
OP, PG, QH = 'Tim Operasional', 'Pengemudi', 'Tim Operasional & QHSE'
# (no, rujukan, kategori, kriteria, PIC)
MM = [
 (1,'SOP-OPS-008 6.1',D,'Pelanggan menyampaikan kebutuhan kendaraan kepada Tim Sales MKT melalui email resmi.','Admin/Sales'),
 (2,'SOP-OPS-008 6.1',Y,'Tim Sales membuat Job Order (JO) kepada Tim Operasional melalui aplikasi SFMS sesuai SOP-NBP-SLS-005.','Tim Sales'),
 (3,'SOP-OPS-008 6.1',O,'Tim Operasional melakukan validasi Job Order (JO) yang telah dirilis dari sistem.',OP),
 (4,'SOP-OPS-008 6.1',O,'Jika JO tidak valid, Tim Operasional menginformasikan ketidaksesuaian kepada Tim Sales untuk perbaikan.',OP),
 (5,'SOP-TRA-OPS-001 6.1',O,'Tim Operasional memeriksa ketersediaan armada (internal MKT atau vendor) sesuai kebutuhan/permintaan pelanggan.',OP),
 (6,'SOP-TRA-OPS-001 6.1',O,'Jika armada tidak tersedia, Tim Operasional memberikan konfirmasi kepada Tim Sales.',OP),
 (7,'SOP-TRA-OPS-001 6.1',C,'Apabila menggunakan armada vendor, vendor wajib terdaftar dalam Vendor Management System (VMS) dan memiliki rekomendasi Vendor High Risk (VHR) yang valid dari Corporate QHSE Samudera Indonesia.',OP),
 (8,'SOP-TRA-OPS-001 6.1',D,'Tim Operasional membuat Work Order (WO) sebagai bukti penunjukan dan perintah kerja kepada vendor yang dipilih.',OP),
 (9,'SOP-TRA-OPS-001 6.1',C,'Tim Operasional menyusun Journey Management Plan (JMP) bersama Tim QHSE mencakup: informasi kargo, rute, informasi armada, jadwal pengiriman, aturan K3L, road assessment, IBPR/JSEA, dan emergency plan.','Tim Operasional & QHSE'),
 (10,'SOP-TRA-OPS-001 6.1',D,'Untuk armada vendor: JMP disusun dan dikirimkan ke MKT untuk direview; untuk armada internal: JMP disusun bersama Tim QHSE.',OP),
 (11,'SOP-TRA-OPS-001 6.1',D,'Armada internal/vendor wajib diperiksa kelayakan, kebersihan, dan perlengkapan kendaraan menggunakan FRM-FAC-HSE-049 sebelum keberangkatan.','Tim Operasional & Pengemudi'),
 (12,'SOP-TRA-OPS-001 6.1',C,'Jika armada tidak layak, pengemudi (internal) melengkapi persyaratan; operasional (vendor) menginformasikan ke vendor untuk perbaikan.','Tim Operasional & Pengemudi'),
 (13,'SOP-TRA-OPS-001 6.1',O,'Setiap armada wajib dibersihkan terlebih dahulu mengacu pada SOP-TRA-OPS-003 Pembersihan Kendaraan sebelum digunakan.',OP),
 (14,'SOP-TRA-OPS-001 6.1',Y,'Tim Operasional melakukan entry data pada sistem untuk pencairan dana uang jalan sesuai tarif berdasarkan jenis kendaraan dan rute.',OP),
 (15,'SOP-TRA-OPS-001 6.1',Y,'Entry data dan persetujuan berjenjang dilakukan pada sistem bank MCM (Mandiri Cash Management) untuk transfer uang jalan ke rekening pengemudi.',OP),
 (16,'SOP-TRA-OPS-001 6.1',D,'Instruksi/perintah jalan kepada pengemudi disertai dengan Surat Jalan (SJ) sebagai bukti pengiriman barang.',OP),
 (17,'SOP-TRA-OPS-003 6.1',O,'Tim Operasional menyampaikan jadwal rencana pengiriman (jenis barang, tujuan, waktu, dan kebutuhan khusus) kepada Pengemudi sebelum pembersihan.',OP),
 (18,'SOP-TRA-OPS-003 6.1',O,'Pengemudi melakukan pembersihan kendaraan dengan prosedur: Sapu/bilas → Deterjen → Bilas → Keringkan; jika terindikasi ada bahan najis, pencucian dilakukan sesuai ketentuan syariat Islam.',PG),
 (19,'SOP-TRA-OPS-003 6.1',C,'Setiap bahan yang digunakan untuk pembersihan kendaraan wajib ter-register/teridentifikasi memenuhi kriteria Sistem Jaminan Produk Halal (SJPH).',OP),
 (20,'SOP-TRA-OPS-003 6.1',D,'Daftar periksa kebersihan kendaraan diisi dan dicatat dalam Logbook Pencucian Kendaraan (FRM-TRA-OPS-002) setiap kali pembersihan dilakukan.',PG),
 (21,'SOP-TRA-OPS-003 6.1',C,'Area pencucian kendaraan memenuhi aspek dampak lingkungan dengan mengelola limbah hasil pencucian.',OP),
 (22,'SOP-TRA-OPS-003 6.1',O,'Setelah pengiriman selesai dan kendaraan kembali ke pool/garasi, pengemudi melakukan pembersihan kendaraan kembali sesuai prosedur yang sama.',PG),
 (23,'SOP-TRA-OPS-003 6.1',D,'Hasil pembersihan pasca pengiriman dicatat dalam Logbook Pencucian Kendaraan dan dilaporkan ke Tim Operasional.',PG),
 (24,'SOP-TRA-OPS-002 6.1',D,'Tim Operasional menginstruksikan/memerintahkan jalan kepada pengemudi disertai Surat Jalan (SJ) sebagai bukti pengiriman barang.',OP),
 (25,'SOP-TRA-OPS-002 6.1',C,'Pengemudi memahami dan mematuhi semua aturan yang tercantum dalam Journey Management Plan (JMP) sebelum dan selama perjalanan.',PG),
 (26,'SOP-TRA-OPS-002 6.1',C,'Pengemudi mematuhi aturan keselamatan selama berkendara sesuai SOP-TRA-OPS-004 Aturan Pengemudi Angkutan Barang.',PG),
 (27,'SOP-TRA-OPS-002 6.1',O,'Tim Operasional memberikan update rutin posisi armada kepada Tim Sales selama perjalanan berlangsung.',OP),
 (28,'SOP-TRA-OPS-002 6.1',D,'Pengemudi mendokumentasikan kedatangan armada di lokasi muat dengan foto berdate stamp.',PG),
 (29,'SOP-TRA-OPS-002 6.1',O,'Pelanggan melakukan pemeriksaan kondisi armada di lokasi muat; jika tidak layak, Tim Operasional/Vendor melengkapi kebutuhan kelayakan & perlengkapan kendaraan.',OP),
 (30,'SOP-TRA-OPS-002 6.1',O,'Pengemudi mengawasi aktivitas muat dan menghitung jumlah barang berdasarkan Surat Jalan (SJ) dan/atau dokumen lainnya (DO, PO).',PG),
 (31,'SOP-TRA-OPS-002 6.1',D,'Pengemudi mendokumentasikan, menerima, dan memvalidasi dokumen Surat Jalan dari Pelanggan setelah proses muat selesai.',PG),
 (32,'SOP-TRA-OPS-002 6.1',D,'Pengemudi memasang seal pada pintu armada; nomor seal didokumentasikan dan dilaporkan kepada Tim Operasional melalui foto.',PG),
 (33,'SOP-TRA-OPS-002 6.1',O,'Pengemudi memberikan update kedatangan armada di lokasi tujuan kepada Tim Operasional.',PG),
 (34,'SOP-TRA-OPS-002 6.1',O,'Pengemudi mengawasi kesesuaian aktivitas bongkar di lokasi tujuan berdasarkan Surat Jalan (SJ) dan/atau dokumen lainnya.',PG),
 (35,'SOP-TRA-OPS-002 6.1',C,'Apabila ditemukan ketidaksesuaian saat aktivitas bongkar, pengemudi segera melaporkan kondisi detail kepada Tim Operasional dan/atau Vendor.',PG),
 (36,'SOP-TRA-OPS-002 6.1',C,'Tim Operasional dan/atau Vendor melakukan penelusuran penyebab ketidaksesuaian dan membuat Berita Acara yang dikomunikasikan ke Tim Sales.',OP),
 (37,'SOP-TRA-OPS-002 6.1',D,'Berita Acara Serah Terima Barang (BAST) ditandatangani oleh Tim Operasional, Pengemudi, dan Pelanggan.','Tim Operasional & Pengemudi'),
 (38,'SOP-TRA-OPS-002 6.1',D,'Dokumen fisik (hardcopy) BAST dan dokumen lainnya diserahkan kepada Tim Operasional MKT.',PG),
 (39,'SOP-TRA-OPS-002 6.1',O,'Pengemudi kembali ke pool dan menyerahkan seluruh dokumen pengiriman kepada Tim Operasional.',PG),
 (40,'SOP-TRA-OPS-002 6.1',C,'Berita Acara Ketidaksesuaian (jika ada) disampaikan ke Tim QHSE untuk dibuatkan Laporan Tindakan Perbaikan dan Pencegahan.',QH),
 (41,'SOP-TRA-OPS-004 7a',C,'Kendaraan yang digunakan memenuhi standar kelayakan dan peraturan perundangan yang berlaku; dilakukan pemeriksaan kelayakan secara rutin.','Tim Operasional & Pengemudi'),
 (42,'SOP-TRA-OPS-004 7a',C,'Kendaraan dengan kerusakan pada sistem kemudi, sistem pengereman, atau sistem sabuk pengaman pengemudi dilarang dioperasikan (out of service).',OP),
 (43,'SOP-TRA-OPS-004 7b',C,'Barang tidak diperkenankan memuat melebihi kapasitas sehingga pintu tidak dapat ditutup; barang di bak belakang diikat kuat agar tidak bergeser atau terlempar.',PG),
 (44,'SOP-TRA-OPS-004 7b',C,'Jenis kendaraan pengangkut sesuai dengan ukuran dan berat barang; kelebihan mutu/dimensi berkoordinasi dengan pihak terkait dan dilakukan pengawalan.',OP),
 (45,'SOP-TRA-OPS-004 7c',D,'Pengemudi melakukan pemeriksaan harian kendaraan sebelum dioperasikan dan mencatat hasilnya dalam form pemeriksaan kendaraan.',PG),
 (46,'SOP-TRA-OPS-004 7d',C,'Waktu kerja pengemudi saat mengemudi maksimal 8 jam sehari dengan pengaturan waktu istirahat.',OP),
 (47,'SOP-TRA-OPS-004 7d',C,'Pengemudi wajib beristirahat minimal 30 menit setelah mengemudi selama 4 jam berturut-turut.',PG),
 (48,'SOP-TRA-OPS-004 7e',C,'Pengemudi memiliki SIM yang sesuai dengan jenis kendaraan yang dikemudikan (SIM A/BI/BII/C/D sesuai ketentuan).',OP),
 (49,'SOP-TRA-OPS-004 7e',C,'Pengemudi dilarang merokok di kabin, menggunakan handphone, mengonsumsi obat terlarang, atau alkohol saat mengemudi.',PG),
 (50,'SOP-TRA-OPS-004 7e',C,'Pengemudi mengikuti pelatihan keselamatan mengemudi dan mengimplementasikannya saat mengemudikan kendaraan (Berita Acara Pelatihan tersedia).',OP),
 (51,'SOP-TRA-OPS-004 7f',C,'Pengemudi wajib menggunakan sabuk keselamatan, memperhatikan batas kecepatan, menjaga jarak aman, dan mematuhi rambu lalu lintas.',PG),
 (52,'SOP-TRA-OPS-004 7f',C,'Jika cuaca buruk mengurangi jarak pandang kurang dari 50 meter, pengemudi wajib menghentikan kendaraan.',PG),
 (53,'SOP-TRA-OPS-004 7g',C,'Pengemudi mematuhi aturan APD di lokasi bongkar/muat: helm keselamatan, rompi/seragam dengan reflektor, dan sepatu keselamatan.',PG),
 (54,'SOP-TRA-OPS-004 7h',C,'Apabila kendaraan rusak di jalan: parkir sempurna di tempat aman, nyalakan lampu hazard, pasang segitiga pengaman/traffic cone, ganjal roda dengan wheel chock.',PG),
 (55,'SOP-TRA-OPS-004 7h',C,'Kerusakan kendaraan di jalan dilaporkan kepada Operasional, Maintenance, dan QHSSE; kendaraan yang sudah diperbaiki dipastikan baik sebelum dioperasikan kembali.',PG),
]

# Hasil: satu string per langkah "dg" lalu temuan. d = status dokumen, g = status lapangan (genba). Kode: C, N (NC), A (N/A), - (kosong).
def parse(rows):
    out = []
    for r in rows:
        code, _, f = r.partition('|'); code = code.ljust(2, code[0])
        m = {'C': 'C', 'N': 'NC', 'A': 'NA', '-': None}
        out.append((m[code[0]], m[code[1]], f.replace('\\n', '\n')))
    assert len(out) == 55, len(out)
    return out

# JKT: satu kolom status (dipakai sebagai status lapangan)
JKT_ST = {1: 'A', 29: 'A', **{n: 'N' for n in (7, 10, 11, 12, 13, 30, 40)}}
JKT_F = {3: 'Validasi di Sistem SILOG untuk JO yang dikirimkan ke Tim Ops',
         4: 'Jika JO tidak valid maka diberikan kelonggaran H+1 setelah kegiatan untuk pembuatan atau revisi JO',
         7: 'Unit Non Project / non ODOL tidak dilakukan VHR, diskusikan dengan HSE untuk meeting kendala Ops',
         8: 'JO: belum tuntas 100% sehingga tidak bisa dibuat WO',
         10: 'Non Project belum ada JMP Local',
         11: '1. Dilakukan inspeksi online oleh tim Ops\\n2. Memintakan P2H vendor jika ada\\n3. Membuat Google Form yang diisi manual vendor',
         12: 'Masih dilakukan untuk project Kimia Farma',
         13: 'Khusus Fleet: diisi di logbook pembersihan armada',
         30: 'Belum adanya BAST yang menjamin barang yang termuat sesuai jumlah dan Surat Jalan',
         31: 'Jika memakai armada MKT wajib pakai segel; vendor pihak ketiga perlu standarisasi segel',
         40: 'Ketidaksesuaian belum disampaikan kepada tim QHSE'}
JKT = parse([JKT_ST.get(n, 'C') + '|' + JKT_F.get(n, '') for n in range(1, 56)])
# C=comply N=noncomply A=n/a ; setiap kode dua huruf = (dokumen, lapangan)
def mk(codes, finds):  # codes: {no: 'dg'} selain 'CC'; finds: {no: temuan}
    return parse([codes.get(n, 'CC') + '|' + finds.get(n, '') for n in range(1, 56)])
rng = lambda a, b, c: {n: c for n in range(a, b + 1)}
SUB = mk({n: 'NN' for n in (1,3,4,7,8,9,10,11,12,13,14,15,18,19,20,21,22,23,29,37,38,40)},
 {1: 'ELNUSA: WA > shipment jalan sampai selesai > input Google Form > dapat BAPP > dapat Service Acceptance > Fin MKT Billing > E-Vendor upload invoice. DNX: ada email (Pickup Order). APM: via WA (SPK)',
  2: 'JO dibuat di tanggal pickup', 3: 'Akun Reza, tapi yang input Dina. Tidak dilakukan validasi di tanggal kegiatan berjalan',
  4: 'Tidak dilakukan validasi di tanggal kegiatan berjalan', 7: 'Keterbatasan vendor di Surabaya', 8: 'Belum dilakukan pembuatan WO di hari yang sama dengan kegiatan',
  9: 'JMP Own Truk sudah ada, JMP pakai vendor belum ada', 10: 'JMP Own Truk sudah ada, JMP pakai vendor belum ada',
  **{n: 'Tidak ada pembersihan' for n in range(18, 24)}, 37: 'Belum ada BAST', 38: 'Belum ada BAST',
  40: 'Belum ada rekap apabila terjadi ketidaksesuaian pengiriman barang'})
MKS = mk({9: 'NN', 10: 'NN', 13: 'AN', 14: 'AA', 15: 'AA', **rng(17, 23, 'AN'), 29: 'NN', 40: 'NN', 54: 'NN', 55: 'NN'},
 {3: 'Tim VM melakukan validasi JO di dalam SILOG', 4: 'Apabila tidak sesuai akan di-follow up langsung via WA Grup',
  5: 'VM mencari nominasi vendor kemudian diinfokan kepada tim OPS untuk tindak lanjut', 6: 'Apabila tidak tersedia akan diinfokan ke tim Komersial via WAG',
  7: 'VHR dilakukan sebelum pekerjaan untuk per JO', 9: 'Tidak dilakukan JMP untuk shipment rute dekat maupun jauh', 10: 'Tidak dilakukan JMP untuk shipment rute dekat maupun jauh',
  11: 'Dilakukan saat VHR (H-1 sebelum kegiatan)', 13: 'Belum dilakukan pembersihan kering kepada kendaraan dan dicatat ke dalam logbook',
  14: 'Plotting uang jalan diberikan langsung untuk lumpsum pembelian solar', 15: 'Tidak melalui MCM namun menggunakan BS Operasional',
  17: 'Belum dilakukan pengelolaan Own Truk dengan baik', 18: 'Sudah dilakukan pembersihan basah namun pada area yang kurang tepat',
  19: 'Sudah dilakukan pembersihan basah namun pada area yang kurang tepat', 20: 'Belum dilakukan pencatatan logbook untuk pembersihan kering maupun basah',
  21: 'Area pencucian kendaraan belum memenuhi aspek lingkungan', 22: 'Setelah pekerjaan belum dilakukan pembersihan yang dilakukan di garasi',
  23: 'Belum dilakukan pencatatan logbook untuk pembersihan kering maupun basah', 29: 'Tidak dilakukan pemeriksaan kondisi armada di lokasi muat',
  40: 'Berita acara tidak dilaporkan kepada HSE apabila ada temuan',
  54: 'Apabila kendaraan rusak, pengaturan penanganan dilakukan oleh vendor', 55: 'Apabila kendaraan rusak, pengaturan penanganan dilakukan oleh vendor'})
SRG = mk({1: 'NN', 2: 'NN', 3: 'CN', 4: 'NN', 7: 'NN', 9: 'NN', 10: 'NN', 11: 'NN', 12: 'NN', **rng(13, 23, 'AA'), 25: 'NN', 26: 'NN', 29: 'CN',
          37: 'NN', 38: 'NN', **rng(45, 52, 'AA'), 53: 'CA', 54: 'CA', 55: 'CA'},
 {1: 'Order dari customer via WA maupun email. Rekomendasi: semua order dimintakan via email', 2: 'Sales tidak melakukan email order ke Tim Ops',
  3: 'JO dibuat setelah kegiatan dilakukan', 4: 'Sudah dilakukan namun bukan tim OPS yang melakukan validasi',
  7: 'Form checklist kelayakan armada, JMP lokal, dan rekomendasi VHR belum dilakukan', 8: 'Sudah membuat WO tapi tidak dilakukan sesuai dengan tanggal kegiatan',
  9: 'Belum melakukan JMP untuk kegiatan non WHS', 10: 'Belum melakukan JMP untuk kegiatan non WHS',
  11: 'Belum melakukan pemeriksaan kelayakan armada sebelum pemuatan', 12: 'Belum melakukan pemeriksaan kelayakan armada sebelum pemuatan',
  24: 'Customer Seven Seas meminta tidak perlu ada surat jalan MKT. Rekomendasi: seven seas mengirim email ke MKT',
  25: 'Belum melakukan JMP untuk kegiatan non WHS', 26: 'Belum melakukan JMP untuk kegiatan non WHS', 29: 'Tidak dilakukan pemeriksaan sebelum kegiatan berjalan',
  32: 'Wajib difoto: foto seal sebelum berangkat dan sebelum bongkar', 37: 'Tidak dilakukan pembuatan BAST', 38: 'Tidak dilakukan pembuatan BAST'})
MDN = mk({**rng(1, 4, 'CN'), 7: 'CN', **rng(9, 11, 'CN'), 12: 'NC', 13: 'NC', 14: 'NC', 15: 'NN', 16: 'NC', **rng(17, 20, 'NC'), 21: 'AC', 22: 'NN', 23: 'NN',
          24: 'NC', 26: 'NC', 29: 'NC', 30: 'NC', **rng(34, 36, 'NC'), 37: 'NN', 38: 'NN', 40: 'NN', **rng(45, 47, 'NC'), 50: 'NN'}, {})
RES = {'JKT': JKT, 'SUB': SUB, 'MKS': MKS, 'SRG': SRG, 'MDN': MDN}
# JKT hanya punya satu kolom status: dipakai sebagai status lapangan, tanpa status dokumen
RES['JKT'] = [(None, g, f) for (d, g, f) in JKT]

# ---------- JEMBATAN TIMBANG (Medan) ----------
TM_SEC = [('J1', 'Permintaan timbang kontainer', 'SOP-OPS-BLW-JT-001 §6.1'),
          ('J2', 'Get in kontainer dan pembayaran', 'SOP-OPS-BLW-JT-001 §6.2'),
          ('J3', 'Penimbangan kontainer', 'SOP-OPS-BLW-JT-001 §6.3')]
TM = [
 (1,'J1','SOP-OPS-BLW-JT-001 §6.1',O,'Pelanggan menyampaikan pra informasi kebutuhan timbang container kepada AO melalui email dan pesan telepon.','Pelanggan / AO','CC'),
 (2,'J1','SOP-OPS-BLW-JT-001 §6.1',Y,'Pelanggan melapor kepada AO dengan menyerahkan bon pengantar yang berisi nomor container dan nomor seal; AO membuat WO, ACC surat jalan, dan memberi remark di WIMS.','AO','NC'),
 (3,'J1','SOP-OPS-BLW-JT-001 §6.1',D,'Pelanggan melapor kepada gate officer dengan membawa bon pengantar yang sudah di-stampel AO beserta kwitansi pembayaran.','Gate Officer','NC'),
 (4,'J2','SOP-OPS-BLW-JT-001 §6.2',Y,'Gate Officer melakukan gate in container pada aplikasi WIMS; input activity type (weight), jenis container (full/empty), dan jenis pembayaran (KW atau ND) sesuai WO.','Gate Officer','NC'),
 (5,'J2','SOP-OPS-BLW-JT-001 §6.2',D,'Jika jenis pembayaran ND (Nota Debet), Gate Officer memberikan tiket menuju timbangan kepada pelanggan.','Gate Officer','NA'),
 (6,'J2','SOP-OPS-BLW-JT-001 §6.2',O,'Jika jenis pembayaran KW (Kwitansi), kasir melakukan pembayaran menggunakan EDC dan menyerahkan kwitansi pembayaran serta tiket timbang kepada pelanggan.','Kasir','NC'),
 (7,'J3','SOP-OPS-BLW-JT-001 §6.3',D,'Pelanggan menyerahkan tiket timbangan dan kwitansi pembayaran (jika pembayaran KW) kepada scale officer.','Scale Officer','NC'),
 (8,'J3','SOP-OPS-BLW-JT-001 §6.3',O,'Scale Officer melakukan penimbangan container empty/full dan menerbitkan struk timbang.','Scale Officer','NC'),
 (9,'J3','SOP-OPS-BLW-JT-001 §6.3',D,'Scale Officer menyerahkan bon hasil penimbangan (struk timbang) kepada pelanggan.','Scale Officer','CC'),
]
# kode TM: huruf pertama = status dokumen, kedua = lapangan; di sini ditulis "dokumen lapangan" lewat peta di bawah
TM_RES = {1:('C','C'),2:('NC','C'),3:('NC','C'),4:('NC','C'),5:('NC','NA'),6:('NC','C'),7:('NC','C'),8:('NC','C'),9:('C','C')}

# ---------- MONITORING: customer dari Matrix Implementasi Sistem ----------
# kolom matriks: I = LCL Export WIMS, J = LCL Export WMS, K = LCL Import WIMS, L = FCL Handling WIMS,
#                M = Distribution WMS MKT, N = Distribution WMS Customer, O = CY Handling WIMS
COLS = {'I': ('S1', 'LCL Export', 'WiMS'), 'J': ('S1', 'LCL Export', 'WMS'), 'K': ('S2', 'LCL Import', 'WiMS'),
        'L': ('S3', 'FCL Handling', 'WiMS'), 'M': ('S4', 'Distribution Center', 'WMS MKT'),
        'N': ('S4', 'Distribution Center', 'WMS Customer'), 'O': ('S5', 'CY Handling', 'WiMS')}
MON_SEC = [('S1', 'LCL Export'), ('S2', 'LCL Import'), ('S3', 'FCL Handling'), ('S4', 'Distribution Center'), ('S5', 'CY Handling')]
MATRIX = {
'SRG': """AGRINDO|M
BINA GLOBAL TRANSPORT|IJ
BINA GUNA KIMIA|IJ
CENTURY DISTRIBUTION SYSTEMS INDONESIA|IJ
CNL LOGISTICS INDONESIA|IJ
DEPOT HUB INDONESIA|O
DGL EXPEDISI INDONESIA|IJ
DSV TRANSPORT INDONESIA|IJ
ECU WORLDWIDE INDONESIA|IJ
EFL GLOBAL INDONESIA|IJ
GEODIS FREIGHT FORWARDING INDONESIA|IJ
HONOUR LANE SHIPPING|IJ
INDO NANSHIN EXPRESS|IJ
INTAN SEGARA|IJ
INTEGRA LINE INDONESIA|IJ
INTEGRAL MULIA CIPTA|IJ
INTER ORIENT LOGISTICS|IJ
MACOLINE INDONESIA|IJ
MANUPORT LOGISTICS INDONESIA|IJ
PENANSHIN NUSANTARA JAYA|IJ
PT. TRANSPORTAMA JASATRANS LOGISTIK|O
PT. YUSEN LOGISTICS INDONESIA|IJ
PT.ASIA GROW LOGISTICS|IJ
PT.DHL GLOBAL FORWADING|IJ
PT.Expeditors Indonesia|IJ
PT.JAS WORLDWIDE INDONESIA|IJ
PT.SHIPCO TRANSPORT INDONESIA|IJK
PT.WELGROW INDOPERSADA|IJ
SCHENKER LOGISTICS INDONESIA|IJ
SEVEN SEAS LOGISTICS|IJ
SPIL TOLL INDONESIA|IJ""",
'SUB': """HEMPEL INDONESIA|N
BAHANA ANDALAN PASTI|M
PT.Expeditors Indonesia|IJ
ECU WORLDWIDE INDONESIA|IJK
PT.SHIPCO TRANSPORT INDONESIA|IJK
DSV TRANSPORT INDONESIA|IJK
DHL GLOBAL FORWARDING INDONESIA|IJ
CAMINO INDUSTRIAL INDONESIA|IJ
DNX INDONESIA|M""",
'MKS': """Agrindo|M
Anugrah Lubrindo Raya|M
Bahana Andalan Pasti|M
Bsa Logistic Indonesia|M
Continent Energy Indonesia|M
Makassar Jaya Samudera|M
Repsol|M
Robert Bosch|N
Samudera Pasific Maju|M
Sanyo Trading Indonesia|M
Yusen Logistics Interlink Indonesia, PT|N
Yossava|M""",
'JKT': """AIRROWES GLOBAL LOGISTIK|K
CEVA AIR OCEAN INDONESIA|IJK
CRANE WORLDWIDE LOGISTICS INDONESIA|IJK
DAMAR ANGKASA SINERGI|K
EFL GLOBAL INDONESIA|IJK
PRIMANATA JASA PERSADA|K
PT. ECU WORLDWIDE INDONESIA|IJK
PT. YUSEN LOGISTICS|IJK
PT.DSV TRANSPORT INDONESIA|IJK
PT.Expeditors Indonesia|IJK
PT.GEODIS FREIGHT FORWARDING INDONESIA|IJK
PT.JAS WORLDWIDE INDONESIA|IJK
PT.LOGWIN AIR AND OCEAN INDONESIA|IJKO
PT.NYK LINE INDONESIA|K
PT.SHIPCO TRANSPORT INDONESIA|IJK
PT.SILKARGO INDONESIA|M
SCHENKER LOGISTICS INDONESIA|IJK
WORLD STAR SHIPPING|K
YTC LOGISTIK INDONESIA|IJK
PT.CEVA FREIGHT INDONESIA|IJK
PT CLARE EKSPRES CARAKA|IJ
CNL LOGISTICS INDOINESIA|IJ
COMBI LOGISTICS INDONESIA|IJ
CAHAYA TEGUH EXPEDISI|IJ
DACHSER INDONESIA|IJK
DGL EXPEDISI INDONESIA|IJ
PT.DHL GLOBAL FORWARDING INDONESIA|IJM
DTL GLOBAL FREIGHT INDONESIA|IJ
EUSU LOGISTICS INDONESIA|IJK
FUKUYAMA TRANSPORTING INDONESIA|IJK
M+R FORWARDING INDONESIA|IJ
PT.ORIENT STAR SHIPPING|IJ
BAHARI EKA NUSANTARA|IJ
UNIQUE LOGISTICS INTERNATIONAL INDONESIA|IJ
TAGAYA FLORINDO INTERNATIONAL|IJ
PT.FIRSTINDO EXPRESS|IJK
OKI DOKI INDONESIA|IJ
PT.ON TIME EXPRESS|IJ
SAVINO DEL BENE|IJ
BOLLORE LOGISTIC INDONESIA|IJM
AERO GLOBALINDO LOGISTIK|M
BAHARI CAHAYA RAYA INDONESIA|M
BARUTAMA|M
BEN LINE|M
IOL|N
JULONG LOGISTIC|M
MST|M""",
'MDN': """BUANA MAS CITRA LESTARI|IJK
VANGUARD LOGISTICS INDONESIA|IJK
ECU WORLDWIDE INDONESIA|IJK
BAHTERA SARANA KARGO|O
BENUA LAUTAN CARGO|LO
BERLIAN TRANSTAR ABADI|O
EKSPEDISI MUATAN KAPAL LAUT BANDAR JAYA MURNI|LO
ENERSIA PERMATA ABADI|O
EWAY ALLIANCE INDONESIA|O
GALAXY TRANSPORT INDO|O
GOLDEN TRANS LOGISTIK|O
HANJAYA BAHARI LOGISTIK|L
KENCANA HIJAU BINALESTARI|LO
LANDSEAIR TRANSPORT|LO
LINTAS SAMUDERA JAYA|LO
MASAJI TATANAN KONTAINER INDONESIA|O
NEERA SEJAHTERA ABADI|O
OLEOCHEM & SOAP INDUSTRI|O
PACIFIC MEDAN INDUSTRI|O
RAHMAT KURNIA LOGISTIK INDONESIA|LO
SAMUDERA PERDANA CAB.MEDAN|O
SARANA INDUSTAMA PERKASA|O
SILKARGO INDONESIA|LO
SINAR JAYA TEROES|O
TRI SAMUDERA MAKMUR|O
SAMUDERA LAUTAN PERSADA|LO
AMAN TRANSPORT|O
DOMAS AGROINTI PRIMA|LO
SARANA UTAMA NUSA TRANS|O
BRIDGESTONE SUMATERA RUBBER ESTATE|O
MULIA SAKTIPERKASA|O
PRIMA|O
GLOBAL TRANSPORT|O
GUCIMAS PRATAMA|O
TOBATOTAL TRANSINDO|LO
BENUA SAMUDERA KARGO|LO
HADI IRWAN|O
SARI INCOFOOD CORPORATION|O
ANUGERAH MAKMUR TRANSPORINDO|LO
MARITIM ERA SUKSES|O
CIPTA PRIMA INTERWOODS DEVELOPMENT INDUSTRY|O
MERIDIAN MAKMUR MANDIRI|O
ALLIANCE CONSUMER PRODUCTS INDONESIA|O
PUTRA INDONESIA SEJAHTERA|O
SINAR MAS AGRO RESOURCES AND TECHNOLOGY TBK (SMART TBK)|O
GLOBAL TRANS NUSA|LO
TRANSPAC LOGISTICS|LO
TRITON NUSANTARA TANGGUH|O
CHANGYUN INDONESIA|O
MAHESA SAMUDERA KARGO|O
BDP INDONESIA|O
SAMUDERA INTERNATIONAL LOGISTICS|LO
FREIGHT EXPRESS MEDAN|LO
CARSURINDO SIPERKASA|O
DELI JAYA SAMUDERA|KLO
DWIKA NOVRI LYANDA|O
MANDIRI SOLID PERKASA|O
SARANA TRANS SUMATERA|O
HW AUTO TRANS|O
BAHARI SUKSES SEJATI|O
SAMUDERA JAYA CARGO|O
LINTAS USAHA INTI SAMUDERA|KO
CITRA ANUGERAH BAHARI|KO
SOCI MAS|O
FRANSISKA THERESIA|O
FREIGHT LINER MEDAN|KO
MUSTIKA TRIMEGAH LOGISTIC|O
DAMAI PRATAMA EURASIA|O
SINAR MAS AGRO RESOURCES AND TECHNOLOGY TBK|O
MANTAP JAYA|O
SURYA CEMERLANG LOGISTIK|K
MCL TRANS INDONESIA|IJKL
FM GLOBAL LOGISTICS|KLO
LOGISTIC INTERNASIONAL CARGO|K
MCA LOGISTIK INDONESIA|K
QYAMOYA TRANS GEMILANG|K
MILANO TUNGGAL LOGISTIK|K
RHENUS LOGISTICS INDONESIA|KL
VARUNA LINTAS SARANA LOGISTIK|K
BASIC INTERNATIONAL SUMATERA|KL
HAIDILAO INDONESIA RESTAURANT|K
SILKARGO ALL COSMOS|M
BAHAL WIRA|M
BRAID GROUP INDONESIA|M
OOCL-EVONIK|M
YUSEN ROBERT BOSCH|M
TECSIA|M
NOUSINDO NUSANTARA AGRI|M
PERFETTI VAN MELLE|MN
YOSSAVA|M
MOSTRANS GLOBAL DIGILOG|M
SATORIA ANEKA INDUSTRI|M
TIRTA SARI SURYA|M
VERTIKAL LOGISTICS INDONESIA|LO
BSA LOGISTICS INDONESIA|L
SAMUDERA RIAU LOGISTIK|L
BERKAT TAGU SEJAHTERA|LO
BUT. MEDITERRANEAN SHIPPING COMPANY SA|L
CMA CGM SA|L
EVERGREEN SHIPPING AGENCY INDONESIA|L
GATHANA JAYA MANDIRI|L
GUNUNG SEWU JAYA|LO
HAPAG LLOYD|L
KEMASINDO CEPAT MEDAN|L
KIRANA MEGATARA GROUP (PALLET)|L
KOALISI NUSANTARA|L
LUMBUNG JAYA LOGISTIC|L
MAERSK LINE A/S|L
OCEAN NETWORK EXPRES INDONESIA|L
ORIENT OVERSEAS CONTAINER LINE|L
POLYKENCANA RAYA|LO
REZEKI BERKAH BERSAMA|L
SAMOEDRA JAYA TRANSINDO|LO
TRANSLINDO MALAKA EXP LINE|L
WIPOLIMEX RAYA|L
COSCO SHIPPING LINES INDONESIA|L
PRIMA MULTI TRANS|L
SUREA ABEL LOGISTIK|L
ENSEVAL PUTERA MEGATRADING TBK|M
RUBBER HOCK LIE|L
JABA BARU LOGISTIK MEDAN|L
KAPUAS BESAR|L
SUNLIE GLOBAL LOGISTIC|O
EKSIL MANDIRI LOGISTIK|L
TRISULA TEGUH BERJAYA|L
ANUGERAH ADIA LOGISTIK|L
INOVASI CIPTA PRESTASI|L
CHINA TRADING INDONESIA|L
MITRA BINTANG CARGOTAMA|O
INFINITI INTERNATIONAL LOGISTIC|L
SURYA SUMATERA INDAH SEJAHTERA|L
MAYO INDONESIA|L
BERKATNUGRAHA SINAR LESTARI|L
KARYA MANDIRI|L
MULTITEC GLOBAL ENGINEERING|L
SAMUDERA BANJARMASIN LOGISTIK|L
MITRA BINTANG SAMUDERA|L
BETUAH SARANA LOGISTIK|L
KHAIRUL ACHMAN LUBIS|L
CAHAYA ANUGERAH BAHARI|O
SOCFIN INDONESIA|L
BELAWAN TRANSCARGO PRATAMA|L
ORIENTAL LOGISTICS INDONESIA|L
SAMUDERA DEWATA LOGISTIK|L""",
}

def build():
    out = {'_note': __doc__, 'multimode': {'sections': [{'id': i, 'name': n, 'sop': s, 'opt': False} for i, n, s in SEC],
           'items': [{'n': n, 's': S_OF[n], 'k': k, 'c': c, 'a': a, 'r': r} for n, r, k, c, a in MM], 'results': {}},
           'timbang': {'sections': [{'id': i, 'name': n, 'sop': s, 'opt': False} for i, n, s in TM_SEC],
           'items': [{'n': n, 's': s, 'k': k, 'c': c, 'a': a, 'r': r} for n, s, r, k, c, a, _ in TM], 'results': {}},
           'monitoring': {'sections': [{'id': i, 'name': 'Sistem Monitoring: ' + n, 'sop': 'WMS & WiMS', 'opt': False} for i, n in MON_SEC], 'items': {}}}
    for site, rows in RES.items():
        out['multimode']['results'][site] = [{'d': d, 'g': g, 'f': f} for d, g, f in rows]
    out['timbang']['results']['MDN'] = [{'d': TM_RES[n][0], 'g': TM_RES[n][1], 'f': ''} for n in range(1, 10)]
    for site, txt in MATRIX.items():
        items, n = [], 0
        for sid, _ in MON_SEC:  # urut per layanan, lalu per customer
            for line in txt.splitlines():
                name, cols = line.split('|')
                for col in 'IJKLMNO':
                    if col in cols and COLS[col][0] == sid:
                        n += 1
                        items.append({'n': n, 's': sid, 'k': 'SYS', 'c': f'{name.strip()}: apakah {COLS[col][2]} digunakan untuk {COLS[col][1]}?',
                                      'a': 'AO', 'r': 'WMS & WiMS'})
        out['monitoring']['items'][site] = items
    return out

if __name__ == '__main__':
    o = build()
    for s, rows in RES.items():
        cnt = {k: sum(1 for r in rows if r[1] == k) for k in ('C', 'NC', 'NA')}
        print('MULTIMODE', s, cnt)
    for s, it in o['monitoring']['items'].items():
        print('MONITORING', s, len(it), 'langkah')
    (R / 'data/audit_extra_v1.json').write_text(json.dumps(o, ensure_ascii=False, indent=1))
    print('ok')
