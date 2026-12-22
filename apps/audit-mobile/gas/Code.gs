/**
 * MKT Audit SOP — web app form audit di HP.
 * Data: Google Sheets (DOKUMEN, HASIL, PENGGUNA, MASTER_LANGKAH). Foto & ekspor: folder Google Drive.
 * Master langkah ada di Data.html (dibangun dari repo: apps/audit-mobile/build_gas.py). Jangan edit Data.html manual.
 *
 * Pertama kali: jalankan setup() dari editor Apps Script, lalu Deploy > New deployment > Web app.
 */
var APP_TITLE = 'MKT Audit SOP';
var FORM_PREFIX = 'FRM-OPS-001-';
var FIRST_NO = 6; // 0001–0005 dipakai audit Agustus–September 2026
var COLS = {
  DOKUMEN: ['id', 'no_formulir', 'cabang', 'tanggal', 'lead_email', 'lead_nama', 'pendamping', 'ikut_cy', 'ikut_full',
            'status', 'dibuat', 'diubah', 'dikunci', 'dikunci_oleh',
            'tanggal_akhir', 'periode', 'departemen', 'kepala_jabatan', 'kepala_nama', 'branch_nama', 'branch_email', 'pic_auditee', 'catatan',
            'anggota', 'sop', 'konfirmasi_oleh', 'konfirmasi_waktu', 'notif_waktu', 'notif_cc', 'pic_layanan', 'berita_acara', 'tolak_alasan', 'tolak_waktu'],
  HASIL: ['key', 'doc_id', 'no_formulir', 'cabang', 'bagian', 'layanan', 'unit', 'tahap', 'no_langkah',
          'status_dokumen', 'status_lapangan', 'temuan', 'pelaksana_aktual', 'foto', 'diubah', 'diubah_oleh', 'foto_meta'],
  PENGGUNA: ['email', 'nama', 'peran', 'aktif', 'cabang'],
  CAPA: ['id', 'doc_id', 'no_formulir', 'cabang', 'no', 'prioritas', 'owner', 'issue', 'rekomendasi', 'refs', 'mulai', 'target', 'selesai',
         'status', 'progres', 'hasil', 'komentar', 'dibuat_oleh', 'dibuat', 'diubah', 'diubah_oleh', 'auditee_oleh', 'auditee_waktu',
         'pic_email', 'notif_waktu', 'notif_dibaca', 'sebelum', 'sesudah'],
  MASTER_LANGKAH: ['cabang', 'layanan', 'tahap', 'nama_tahap', 'sop_tahap', 'disiapkan_belum_diaudit', 'no', 'kategori',
                   'kriteria', 'pic', 'ref_sop', 'sebelumnya_dokumen', 'sebelumnya_lapangan', 'sebelumnya_temuan']
};
var CODE2TXT = { C: 'COMPLY', NC: 'NON-COMPLY', NA: 'N/A' };
var TXT2CODE = { 'COMPLY': 'C', 'NON-COMPLY': 'NC', 'N/A': 'NA' };

/* ================= web app ================= */
function doGet(e) {
  var t = HtmlService.createTemplateFromFile('Index');
  t.appUrl = ScriptApp.getService().getUrl();
  var p = (e && e.parameter) || {}, boot = {};
  if ((p.a === 'setuju' || p.a === 'ba') && /^[A-Za-z0-9-]{4,40}$/.test(String(p.d || ''))) { boot.a = p.a; boot.d = String(p.d); }
  t.boot = JSON.stringify(boot).replace(/</g, '\\u003c');
  return t.evaluate()
    .setTitle(APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}
/** Hak lihat dokumen. Auditor/admin: semua. Selain itu: hanya cabangnya sendiri, dokumen yang ia jadi PIC CAPA-nya, atau tempat ia tercatat sebagai Branch Head, lead, atau PIC Berita Acara. */
function picDocsOf_(u) {
  var e = String(u.email).toLowerCase(), out = {};
  rows_('CAPA').forEach(function (r) { if (String(r.pic_email || '').toLowerCase() === e) out[String(r.doc_id)] = 1; });
  return out;
}
function canSeeDoc_(u, doc, picDocs) {
  if (isAuditor_(u)) return true;
  var e = String(u.email).toLowerCase(), b = doc.ba || {};
  if (bolehCabang_(u, doc.site) || (picDocs && picDocs[String(doc.id)])) return true;
  return [doc.bhEmail, doc.lead, b.picOpsEmail, b.picHseEmail].some(function (x) { return String(x || '').toLowerCase() === e; });
}
function mustSee_(u, doc) {
  if (!canSeeDoc_(u, doc, isAuditor_(u) ? null : picDocsOf_(u))) throw new Error('Akun Anda tidak punya akses ke dokumen ini. Anda hanya bisa melihat dokumen cabang Anda sendiri.');
}
/** Data master dikirim ke browser. Non-auditor hanya menerima cabang yang boleh ia lihat, sehingga cabang lain tidak ada di halaman sama sekali. */
function dataJs_() {
  var u = null; try { u = user_(); } catch (e) {}
  if (u && isAuditor_(u)) return include('Data');
  var ok = {};
  if (u) {
    String(u.cabang || '').toUpperCase().split(/[\s,;]+/).forEach(function (c) { if (c) ok[c] = 1; });
    var pd = picDocsOf_(u);
    rows_('DOKUMEN').map(docFromRow_).forEach(function (d) { if (canSeeDoc_(u, d, pd)) ok[String(d.site).toUpperCase()] = 1; });
  }
  var D = JSON.parse(JSON.stringify(getData_()));
  D.sites = D.sites.filter(function (s) { return ok[String(s.code).toUpperCase()]; });
  D.sheets = D.sheets.filter(function (s) { return ok[String(s.site).toUpperCase()]; });
  return '<script>\nconst DATA = ' + JSON.stringify(D).replace(/</g, '\\u003c') + ';\n</script>\n';
}
function include(name) { return HtmlService.createHtmlOutputFromFile(name).getContent(); }

/* ================= setup (jalankan sekali dari editor) ================= */
function setup() {
  var p = PropertiesService.getScriptProperties();
  var ss = p.getProperty('SS_ID') ? SpreadsheetApp.openById(p.getProperty('SS_ID')) : null;
  if (!ss) { ss = SpreadsheetApp.create('MKT Audit SOP – Data'); p.setProperty('SS_ID', ss.getId()); }
  Object.keys(COLS).forEach(function (n) {
    var sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, COLS[n].length).setValues([COLS[n]]).setFontWeight('bold').setBackground('#FFFBEB').setFontColor('#461902');
      sh.setFrozenRows(1);
    }
  });
  Object.keys(COLS).forEach(function (n) { ensureCols_(ss.getSheetByName(n), COLS[n]); }); // sheet lama: tambah kolom baru di ujung (mis. PENGGUNA.cabang)
  ss.getSheetByName('DOKUMEN').getRange('D:D').setNumberFormat('@');
  ['mulai', 'target', 'selesai'].forEach(function (k) { var j = COLS.CAPA.indexOf(k) + 1; ss.getSheetByName('CAPA').getRange(1, j, ss.getSheetByName('CAPA').getMaxRows(), 1).setNumberFormat('@'); });
  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (def && ss.getSheets().length > 1) ss.deleteSheet(def);
  if (!p.getProperty('FOLDER_ID')) p.setProperty('FOLDER_ID', DriveApp.createFolder('MKT Audit SOP – Foto & Ekspor').getId());
  if (!p.getProperty('NEXT_NO')) p.setProperty('NEXT_NO', String(FIRST_NO));
  var me = Session.getEffectiveUser().getEmail();
  var u = ss.getSheetByName('PENGGUNA');
  var emails = u.getLastRow() > 1 ? u.getRange(2, 1, u.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).toLowerCase(); }) : [];
  if (emails.indexOf(me.toLowerCase()) < 0) u.appendRow([me, 'Admin', 'admin', true]);
  writeMaster_(ss);
  importHistory_(ss);
  Logger.log('Spreadsheet data: ' + ss.getUrl());
  Logger.log('Folder Drive: ' + DriveApp.getFolderById(p.getProperty('FOLDER_ID')).getUrl());
}
/** Tulis ulang sheet MASTER_LANGKAH dari Data.html (untuk dibaca manusia / dashboard). */
function writeMaster_(ss) {
  var D = getData_(), rows = [];
  D.sheets.forEach(function (s) {
    var secs = {}; s.sections.forEach(function (x) { secs[x.id] = x; });
    s.items.forEach(function (i) {
      var x = secs[i.s], pv = i.p.g !== undefined ? i.p : (i.p.semper || {});
      rows.push([s.site, s.sheet, i.s, x.name, x.sop, x.opt ? 'YA' : '', i.n, i.k, i.c, i.a, i.r,
                 CODE2TXT[pv.d] || (pv.d === 'P' ? 'PENDING' : ''), CODE2TXT[pv.g] || (pv.g === 'P' ? 'PENDING' : ''), pv.f || '']);
    });
  });
  var sh = ss.getSheetByName('MASTER_LANGKAH');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, COLS.MASTER_LANGKAH.length).clearContent();
  sh.getRange(2, 1, rows.length, COLS.MASTER_LANGKAH.length).setValues(rows);
}

/** Cek nama file di project. Jalankan dari editor bila muncul "No HTML file named ... was found". */
function cekPemasangan() {
  ['Index', 'App', 'Data'].forEach(function (n) {
    try { HtmlService.createHtmlOutputFromFile(n); Logger.log('OK      ' + n + '.html'); }
    catch (e) { Logger.log('HILANG  ' + n + '.html  -> buat file HTML bernama persis "' + n + '" (huruf besar-kecil berpengaruh, tanpa .html)'); }
  });
  var p = PropertiesService.getScriptProperties();
  Logger.log('SS_ID: ' + (p.getProperty('SS_ID') || 'belum ada, jalankan setup()'));
}

/** Masukkan hasil audit Juli–September 2026 (FRM-OPS-001-0001 s.d. 0005) sebagai dokumen final. Aman diulang. */
function importHistory_(ss) {
  var D = getData_(), have = rows_('DOKUMEN').map(function (r) { return String(r.id); });
  var shD = ss.getSheetByName('DOKUMEN'), shH = ss.getSheetByName('HASIL'), W = COLS.HASIL.length;
  var keys = {}; if (shH.getLastRow() > 1) shH.getRange(2, 1, shH.getLastRow() - 1, 1).getValues().forEach(function (r) { keys[r[0]] = true; });
  D.sites.forEach(function (s) {
    var id = 'hist-' + s.code, exists = have.indexOf(id) >= 0; // dokumen lama: hanya tambah langkah yang belum ada (mis. Area Terbatas)
    var cy = D.sheets.some(function (x) { return x.site === s.code && x.sheet === 'CY' && x.items.some(function (i) { return i.p.g && i.p.g !== 'P'; }); });
    var doc = { id: id, site: s.code, cy: cy, full: false };
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s.date), when = m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : new Date();
    var rows = [];
    partsOf_(doc).forEach(function (p) {
      itemsOf_(doc, p).forEach(function (i) {
        var pv = p.unit ? (i.p[p.unit.toLowerCase()] || {}) : i.p;
        if (!pv.g || pv.g === 'P' || keys[id + '|' + p.key + '|' + i.n]) return;
        rows.push([id + '|' + p.key + '|' + i.n, id, s.audit_no, s.code, p.key, p.sheet, p.unit || '', i.s, i.n,
                   CODE2TXT[pv.d] || '', CODE2TXT[pv.g] || '', pv.f || '', pv.aa || '', '', when, 'impor data audit 2026', '[]']);
      });
    });
    if (!exists) shD.appendRow([id, s.audit_no, s.code, s.date, '', s.lead || D.lead || '', '', cy, false, 'final', when, when, when, 'impor data audit 2026']);
    if (rows.length) shH.getRange(shH.getLastRow() + 1, 1, rows.length, W).setValues(rows);
  });
}

/* ================= helper ================= */
var DATA_CACHE_ = null;
function getData_() {
  if (DATA_CACHE_) return DATA_CACHE_;
  var c = HtmlService.createHtmlOutputFromFile('Data').getContent();
  DATA_CACHE_ = JSON.parse(c.slice(c.indexOf('{'), c.lastIndexOf('}') + 1));
  return DATA_CACHE_;
}
function ensureCols_(sh, cols) {
  var last = Math.max(1, sh.getLastColumn()), head = sh.getRange(1, 1, 1, last).getValues()[0].map(String);
  cols.forEach(function (k) {
    if (head.indexOf(k) >= 0) return;
    head.push(k); sh.getRange(1, head.length).setValue(k).setFontWeight('bold').setBackground('#FFFBEB').setFontColor('#461902');
  });
}
function ss_() {
  var id = PropertiesService.getScriptProperties().getProperty('SS_ID');
  if (!id) throw new Error('Aplikasi belum disiapkan. Admin perlu menjalankan setup() di editor Apps Script.');
  return SpreadsheetApp.openById(id);
}
function sheet_(n) { return ss_().getSheetByName(n); }
function rows_(n) {
  var sh = sheet_(n), v = sh.getDataRange().getValues(), h = v.shift();
  return v.map(function (r, ix) { var o = { _row: ix + 2 }; h.forEach(function (k, j) { o[k] = r[j]; }); return o; });
}
function ms_(v) { return v instanceof Date ? v.getTime() : (v ? Number(v) || null : null); }
function user_() {
  var email = Session.getActiveUser().getEmail();
  if (!email) throw new Error('Email akun tidak terbaca. Buka aplikasi dengan akun Google kantor.');
  var u = rows_('PENGGUNA').filter(function (r) { return String(r.email).toLowerCase() === email.toLowerCase(); })[0];
  var active = u && (u.aktif === true || String(u.aktif).toUpperCase() === 'TRUE');
  return { email: email, nama: (u && u.nama) || email.split('@')[0], peran: active ? String(u.peran || 'auditor').toLowerCase() : 'viewer', cabang: active ? String(u.cabang || '') : '' };
}
function mustWrite_(u) {
  if (u.peran !== 'admin' && u.peran !== 'auditor')
    throw new Error('Akun ' + u.email + ' belum terdaftar sebagai auditor. Minta admin menambahkan email ini di sheet PENGGUNA.');
}
function isMember_(u, doc) { // hanya lead auditor dan anggota auditor pada cover yang boleh mengisi dokumen
  var e = String(u.email).toLowerCase();
  return String(doc.lead || '').toLowerCase() === e || (doc.members || []).some(function (m) { return String(m.email).toLowerCase() === e; });
}
function mustEdit_(u, doc) {
  mustWrite_(u);
  if (!isMember_(u, doc)) throw new Error('Dokumen ' + doc.no + ' hanya bisa diisi oleh lead auditor dan anggota auditor yang tercatat di cover. Minta lead auditor menambahkan akun ' + u.email + '.');
}
function sendMail_(to, subject, html) {
  try { MailApp.sendEmail({ to: to, name: APP_TITLE, subject: subject, htmlBody: html }); return true; } catch (e) { Logger.log('sendMail_: ' + e); return false; }
}
function esc_(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function docFromRow_(r) {
  var tgl = r.tanggal instanceof Date ? Utilities.formatDate(r.tanggal, 'Asia/Jakarta', 'yyyy-MM-dd') : String(r.tanggal);
  var akhir = r.tanggal_akhir ? dstr_(r.tanggal_akhir) : '';
  if (akhir && akhir !== tgl) tgl = tgl + '/' + akhir;
  return { id: String(r.id), no: r.no_formulir, site: r.cabang, date: tgl, lead: r.lead_email, leadName: r.lead_nama,
    periode: r.periode || '', dept: r.departemen || '', kepJab: r.kepala_jabatan || '', kepNama: r.kepala_nama || '', bhName: r.branch_nama || '', bhEmail: String(r.branch_email || ''),
    pic: r.pic_auditee || '', note: r.catatan || '', members: jlist_(r.anggota), sop: jlist_(r.sop), conf: ms_(r.konfirmasi_waktu), confBy: r.konfirmasi_oleh || '', notifAt: ms_(r.notif_waktu), cc: String(r.notif_cc || ''), picSvc: jobj_(r.pic_layanan), rejReason: String(r.tolak_alasan || ''), rejAt: ms_(r.tolak_waktu), ba: jobj_(r.berita_acara),
    partner: r.pendamping, cy: r.ikut_cy === true || r.ikut_cy === 'TRUE', full: r.ikut_full === true || r.ikut_full === 'TRUE',
    status: r.status, created: ms_(r.dibuat), upd: ms_(r.diubah), locked: ms_(r.dikunci), lockedBy: r.dikunci_oleh, _row: r._row };
}
function findDoc_(id) {
  var r = rows_('DOKUMEN').filter(function (x) { return String(x.id) === String(id); })[0];
  if (!r) throw new Error('Dokumen tidak ditemukan.');
  return docFromRow_(r);
}
function ansFromRow_(r) {
  var meta = []; try { meta = r.foto_meta ? JSON.parse(r.foto_meta) : []; } catch (e) {}
  return { d: TXT2CODE[r.status_dokumen] || null, g: TXT2CODE[r.status_lapangan] || null, f: r.temuan || '', a: r.pelaksana_aktual || '',
           ph: meta, t: ms_(r.diubah), by: r.diubah_oleh || '' };
}
function partsOf_(doc) {
  var D = getData_(), s = D.sites.filter(function (x) { return x.code === doc.site; })[0], out = [];
  s.sheets.forEach(function (sh) {
    if (sh === 'CY' && !doc.cy) return;
    if (sh === 'MONITORING' && String(doc.id).indexOf('hist-') === 0) return; // arsip: tanpa hasil per langkah
    var units = (s.units || {})[sh];
    if (units && units.length) units.forEach(function (u) { out.push({ key: sh + '|' + u, sheet: sh, unit: u }); });
    else out.push({ key: sh, sheet: sh, unit: null });
  });
  return out;
}
function itemsOf_(doc, p) {
  var D = getData_(), sh = D.sheets.filter(function (x) { return x.site === doc.site && x.sheet === p.sheet; })[0], ids = {};
  sh.sections.forEach(function (x) { if (!(x.opt && !(p.sheet === 'CY' ? doc.cy : doc.full))) ids[x.id] = true; });
  return sh.items.filter(function (i) { return ids[i.s]; });
}
function summarize_(doc, ans) {
  var t = { total: 0, done: 0, C: 0, NC: 0, NA: 0, need: 0, ncd: 0 };
  partsOf_(doc).forEach(function (p) {
    itemsOf_(doc, p).forEach(function (i) {
      var a = (ans[p.key] || {})[i.n] || {};
      t.total++; if (a.g) t.done++; // satu status: observasi lapangan
      if (a.g === 'C') t.C++; if (a.g === 'NC') t.NC++; if (a.g === 'NA') t.NA++; if (a.d === 'NC') t.ncd++;
      if (a.g === 'NC' && !String(a.f || '').trim() && String(doc.id).indexOf('hist-') !== 0) t.need++;
    });
  });
  return t;
}
function answersOf_(docId, all) {
  var ans = {};
  (all || rows_('HASIL')).forEach(function (r) {
    if (String(r.doc_id) !== String(docId)) return;
    (ans[r.bagian] = ans[r.bagian] || {})[r.no_langkah] = ansFromRow_(r);
  });
  return ans;
}
function withLock_(fn) {
  var l = LockService.getScriptLock();
  if (!l.tryLock(20000)) throw new Error('Server sedang sibuk. Coba lagi beberapa detik lagi.');
  try { return fn(); } finally { l.releaseLock(); }
}

/* ================= API untuk halaman ================= */
function apiBootstrap() {
  var u = user_(), all = rows_('HASIL');
  var pd = isAuditor_(u) ? null : picDocsOf_(u);
  var docs = rows_('DOKUMEN').map(docFromRow_).filter(function (d) { return canSeeDoc_(u, d, pd); }).map(function (d) { d.sum = summarize_(d, answersOf_(d.id, all)); delete d._row; return d; });
  var staff = isAuditor_(u) ? rows_('PENGGUNA').filter(function (r) { return r.aktif === true || String(r.aktif).toUpperCase() === 'TRUE'; })
    .map(function (r) { return { nama: String(r.nama || r.email), email: String(r.email), peran: String(r.peran || '').toLowerCase(), cabang: String(r.cabang || '') }; }) : [];
  return { user: u, docs: docs, staff: staff, nextNo: FORM_PREFIX + ('000' + (PropertiesService.getScriptProperties().getProperty('NEXT_NO') || FIRST_NO)).slice(-4) };
}
function apiGetDoc(id) {
  var u = user_(), d = findDoc_(id); mustSee_(u, d); delete d._row;
  return { doc: d, ans: answersOf_(id) };
}
/** Rapikan isian cover dari form. Lempar error bila ada yang kurang. */
function coverFields_(f, doc, me) {
  var D = getData_(), out = {}, rx = /^\d{4}-\d{2}-\d{2}$/;
  out.site = doc ? doc.site : String(f.site || '');
  if (!D.sites.some(function (s) { return s.code === out.site; })) throw new Error('Cabang tidak dikenal.');
  if (!rx.test(f.date || '')) throw new Error('Tanggal mulai audit belum diisi.');
  out.date = f.date; out.end = rx.test(f.end || '') ? f.end : f.date;
  if (out.end < out.date) throw new Error('Tanggal selesai audit tidak boleh sebelum tanggal mulai.');
  var t = function (k, n) { return String(f[k] == null ? '' : f[k]).trim().slice(0, n || 200); };
  out.periode = t('periode'); out.dept = t('dept'); out.kepJab = t('kepJab'); out.kepNama = t('kepNama'); out.note = t('note', 1000);
  if (!out.kepNama) throw new Error('Nama kepala departemen belum diisi.');
  out.bhName = t('bhName'); out.bhEmail = t('bhEmail').toLowerCase();
  if (!out.bhName) throw new Error('Nama Branch Head belum diisi.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.bhEmail)) throw new Error('Email Branch Head belum benar. Email dipakai untuk notifikasi dan konfirmasi.');
  var okAud = {}, okNama = {}; rows_('PENGGUNA').forEach(function (r) {
    var on = r.aktif === true || String(r.aktif).toUpperCase() === 'TRUE', pr = String(r.peran || '').toLowerCase();
    if (on && (pr === 'auditor' || pr === 'admin')) okAud[String(r.email).toLowerCase()] = String(r.nama || r.email);
  });
  var lead = t('lead').toLowerCase() || (doc ? String(doc.lead).toLowerCase() : String(me.email).toLowerCase());
  if (!okAud[lead]) throw new Error('Lead auditor harus akun auditor aktif di sheet PENGGUNA.');
  out.leadEmail = lead; out.leadNama = okAud[lead];
  var seen = {}; out.members = [];
  (f.members || []).forEach(function (e) {
    e = String(e || '').toLowerCase(); if (!okAud[e] || seen[e] || e === lead) return; seen[e] = 1; out.members.push({ email: e, nama: okAud[e] });
  });
  out.sop = (f.sop || []).slice(0, 40).map(function (x) {
    return { no: String(x.no || '').trim().slice(0, 40), judul: String(x.judul || '').trim().slice(0, 200), sheet: String(x.sheet || '').trim().slice(0, 60),
             rev: String(x.rev || '').trim().slice(0, 10), tgl: String(x.tgl || '').trim().slice(0, 20), ya: !!x.ya, extra: !!x.extra, pic: String(x.pic || '').trim().slice(0, 200) };
  }).filter(function (x) { return x.no || x.judul; });
  var pics = {}; out.pic = '';
  out.sop.forEach(function (x) { if (x.ya && x.pic) x.pic.split(/\s*[,;]\s*/).forEach(function (n) { if (n && !pics[n.toLowerCase()]) { pics[n.toLowerCase()] = 1; out.pic += (out.pic ? ', ' : '') + n; } }); });
  out.cc = []; var ccSeen = {};
  String(f.cc || '').split(/[\s,;]+/).forEach(function (e) {
    e = e.trim().toLowerCase(); if (!e || ccSeen[e]) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Email CC "' + e + '" belum benar.');
    ccSeen[e] = 1; out.cc.push(e);
  });
  if (out.cc.length > 10) throw new Error('CC maksimal 10 alamat.');
  if (!out.sop.some(function (x) { return x.ya; })) throw new Error('Pilih minimal satu SOP yang diaudit.');
  return out;
}
function idDate_(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); if (!m) return String(iso || '');
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return Number(m[3]) + ' ' + BLN[Number(m[2]) - 1] + ' ' + m[1];
}
function fmtRange_(d) {
  var a = String(d.date).split('/'), s = a[0], e = a[1] || '';
  return e && e !== s ? idDate_(s) + ' s.d. ' + idDate_(e) : idDate_(s);
}
function btn_(url, params, label) { // tombol link ke aplikasi (email tidak bisa menjalankan aksi langsung)
  if (!url) return '';
  var q = params ? '?' + Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&') : '';
  return '<p style="margin:16px 0"><a href="' + url + q + '" style="background:#1769e0;color:#fff;text-decoration:none;padding:11px 20px;border-radius:8px;font-weight:bold;display:inline-block">' + esc_(label) + '</a></p>';
}
function parseCc_(txt) {
  var seen = {}, out = [];
  String(txt || '').split(/[\s,;]+/).forEach(function (e) {
    e = e.trim().toLowerCase(); if (!e) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Email CC "' + e + '" belum benar.');
    if (!seen[e]) { seen[e] = 1; out.push(e); }
  });
  if (out.length > 10) throw new Error('CC maksimal 10 alamat.');
  return out;
}
function notifHtml_(doc, lead, members) { // isi email ke Branch Head (dipakai pratinjau di aplikasi dan pengiriman)
  var url = ScriptApp.getService().getUrl(), esc = esc_;
  var sop = (doc.sop || []).filter(function (x) { return x.ya; }).map(function (x) {
    return '<tr><td style="padding:4px 10px 4px 0">' + esc(x.no) + '</td><td style="padding:4px 0">' + esc(x.judul) + '</td></tr>';
  }).join('');
  var who = [lead].concat((members || []).map(function (m) { return m.nama; })).join(', ');
  return { subject: '[Audit SOP] Mohon konfirmasi jadwal audit ' + doc.no + ' · ' + doc.site,
    html: '<p>Yth. ' + esc(doc.bhName) + ',</p><p>Audit SOP Operasional dijadwalkan di cabang Anda.</p>' +
    '<p><b>No. formulir:</b> ' + esc(doc.no) + '<br><b>Cabang:</b> ' + esc(doc.site) + '<br><b>Tanggal audit:</b> ' + esc(fmtRange_(doc)) + '<br><b>Periode dicakup:</b> ' + esc(doc.periode || '-') +
    '<br><b>Departemen diaudit:</b> ' + esc(doc.dept || '-') + '<br><b>' + esc(doc.kepJab || 'Kepala departemen') + ':</b> ' + esc(doc.kepNama || '-') + '<br><b>Tim auditor:</b> ' + esc(who) + '</p>' +
    (sop ? '<p><b>SOP yang diaudit:</b></p><table style="border-collapse:collapse;font-size:13px"><tr style="text-align:left;color:#555"><th style="padding:4px 10px 4px 0">No. SOP</th><th style="padding:4px 0">Judul</th></tr>' + sop + '</table>' : '') +
    '<p>Sebagai Branch Head Anda <b>wajib menyetujui</b> jadwal audit on-site ini. Tombol di bawah membuka halaman persetujuan: periksa jadwal, lalu tekan <b>Setujui</b>, atau <b>Tolak</b> disertai alasan bila jadwal perlu diubah. Audit baru bisa dikunci setelah Anda menyetujui.</p>' +
    btn_(url, doc.id ? { a: 'setuju', d: doc.id } : null, 'Tinjau dan setujui jadwal audit') +
    '<p style="color:#666;font-size:12px">Buka dengan akun Google kantor yang sama dengan email ini. Persetujuan tercatat atas nama akun dan waktu penekanan tombol.</p>' };
}
function notifyBranchHead_(doc, lead, members, cc) {
  var m = notifHtml_(doc, lead, members), o = { to: doc.bhEmail, name: APP_TITLE, subject: m.subject, htmlBody: m.html };
  if (cc && cc.length) o.cc = cc.join(',');
  try { MailApp.sendEmail(o); return true; } catch (e) { Logger.log('notifyBranchHead_: ' + e); return false; }
}
function defaultCc_(doc, leadEmail, members) { // usulan CC: lead dan anggota auditor
  var seen = {}, out = [], bh = String(doc.bhEmail || '').toLowerCase();
  [leadEmail].concat((members || []).map(function (m) { return m.email; })).forEach(function (e) { e = String(e || '').toLowerCase(); if (e && e !== bh && !seen[e]) { seen[e] = 1; out.push(e); } });
  return out;
}
/** Pratinjau email notifikasi sebelum dikirim. f = isian form (dokumen baru) atau null + docId (kirim ulang). */
function apiPreviewNotif(f, docId) {
  var u = user_(); mustWrite_(u);
  if (docId && !f) {
    var d0 = findDoc_(docId);
    return { to: d0.bhEmail, cc: d0.cc ? d0.cc.split(',') : defaultCc_(d0, d0.lead, d0.members), subject: notifHtml_(d0, d0.leadName, d0.members).subject, html: notifHtml_(d0, d0.leadName, d0.members).html };
  }
  var cur = docId ? findDoc_(docId) : null, c = coverFields_(f, cur, u);
  var pseudo = { no: cur ? cur.no : FORM_PREFIX + ('000' + (PropertiesService.getScriptProperties().getProperty('NEXT_NO') || FIRST_NO)).slice(-4), site: c.site, date: c.date + (c.end !== c.date ? '/' + c.end : ''),
    periode: c.periode, dept: c.dept, kepJab: c.kepJab, kepNama: c.kepNama, bhName: c.bhName, bhEmail: c.bhEmail, sop: c.sop };
  var m = notifHtml_(pseudo, c.leadNama, c.members);
  return { to: c.bhEmail, cc: c.cc.length ? c.cc : defaultCc_(pseudo, c.leadEmail, c.members), subject: m.subject, html: m.html };
}
function apiCreateDoc(f) {
  var u = user_(); mustWrite_(u);
  var c = coverFields_(f, null, u);
  if (u.peran !== 'admin' && c.leadEmail !== u.email.toLowerCase() && !c.members.some(function (m) { return m.email === u.email.toLowerCase(); }))
    throw new Error('Anda harus menjadi lead auditor atau anggota auditor pada dokumen yang Anda buat.');
  return withLock_(function () {
    var p = PropertiesService.getScriptProperties(), n = Number(p.getProperty('NEXT_NO') || FIRST_NO);
    var no = FORM_PREFIX + ('000' + n).slice(-4), id = Utilities.getUuid().slice(0, 8), now = new Date();
    var rec = { id: id, no_formulir: no, cabang: c.site, tanggal: c.date, lead_email: c.leadEmail, lead_nama: c.leadNama, pendamping: c.members.map(function (m) { return m.nama; }).join(', '),
      ikut_cy: !!f.cy, ikut_full: !!f.full, status: 'draft', dibuat: now, diubah: now, dikunci: '', dikunci_oleh: '', tanggal_akhir: c.end, periode: c.periode, departemen: c.dept,
      kepala_jabatan: c.kepJab, kepala_nama: c.kepNama, branch_nama: c.bhName, branch_email: c.bhEmail, pic_auditee: c.pic, catatan: c.note,
      anggota: JSON.stringify(c.members), sop: JSON.stringify(c.sop), konfirmasi_oleh: '', konfirmasi_waktu: '', notif_waktu: '', notif_cc: c.cc.join(',') };
    sheet_('DOKUMEN').appendRow(COLS.DOKUMEN.map(function (k) { return rec[k]; }));
    p.setProperty('NEXT_NO', String(n + 1));
    var doc = findDoc_(id), ok = notifyBranchHead_(doc, c.leadNama, c.members, c.cc);
    if (ok) sheet_('DOKUMEN').getRange(doc._row, COLS.DOKUMEN.indexOf('notif_waktu') + 1).setValue(now);
    var r = apiGetDoc(id);
    r.notice = ok ? 'Notifikasi dikirim ke Branch Head ' + c.bhName + '. Menunggu konfirmasi.' : 'Dokumen dibuat, tetapi email ke Branch Head gagal terkirim. Gunakan tombol Kirim ulang di cover.';
    return r;
  });
}
/** Ubah cover (lead auditor atau admin, selama dokumen belum dikunci). Ganti Branch Head = notifikasi dan konfirmasi diulang. */
function apiUpdateCover(docId, f) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId);
    if (doc.status === 'final') throw new Error('Dokumen sudah dikunci.');
    if (String(doc.lead).toLowerCase() !== u.email.toLowerCase() && u.peran !== 'admin') throw new Error('Cover hanya bisa diubah oleh lead auditor atau admin.');
    var c = coverFields_(f, doc, u), sh = sheet_('DOKUMEN'), now = new Date();
    var set = { lead_email: c.leadEmail, lead_nama: c.leadNama, tanggal: c.date, tanggal_akhir: c.end, periode: c.periode, departemen: c.dept, kepala_jabatan: c.kepJab, kepala_nama: c.kepNama, branch_nama: c.bhName, branch_email: c.bhEmail,
      pic_auditee: c.pic, catatan: c.note, anggota: JSON.stringify(c.members), sop: JSON.stringify(c.sop), pendamping: c.members.map(function (m) { return m.nama; }).join(', '),
      ikut_cy: !!f.cy, diubah: now };
    var newBh = c.bhEmail.toLowerCase() !== String(doc.bhEmail).toLowerCase();
    if (newBh) { set.konfirmasi_oleh = ''; set.konfirmasi_waktu = ''; }
    Object.keys(set).forEach(function (k) { sh.getRange(doc._row, COLS.DOKUMEN.indexOf(k) + 1).setValue(set[k]); });
    var notice = '';
    if (newBh) {
      var d2 = findDoc_(docId), ok = notifyBranchHead_(d2, d2.leadName, c.members, c.cc);
      if (ok) { sh.getRange(doc._row, COLS.DOKUMEN.indexOf('notif_waktu') + 1).setValue(now); sh.getRange(doc._row, COLS.DOKUMEN.indexOf('notif_cc') + 1).setValue(c.cc.join(',')); }
      notice = ok ? 'Cover tersimpan. Notifikasi baru dikirim ke ' + c.bhName + '.' : 'Cover tersimpan, tetapi email ke Branch Head gagal terkirim.';
    }
    var r = apiGetDoc(docId); r.notice = notice; return r;
  });
}
/** Branch Head menekan Konfirmasi. Hanya akun dengan email yang sama dengan email Branch Head di cover. */
function apiConfirmDoc(docId) {
  var u = user_();
  return withLock_(function () {
    var doc = findDoc_(docId);
    if (!doc.bhEmail || doc.bhEmail.toLowerCase() !== u.email.toLowerCase()) throw new Error('Konfirmasi hanya bisa dilakukan oleh Branch Head yang tercatat di cover (' + (doc.bhName || '-') + ').');
    if (doc.conf) return apiGetDoc(docId);
    var sh = sheet_('DOKUMEN'), now = new Date();
    sh.getRange(doc._row, COLS.DOKUMEN.indexOf('konfirmasi_oleh') + 1).setValue(u.email);
    sh.getRange(doc._row, COLS.DOKUMEN.indexOf('konfirmasi_waktu') + 1).setValue(now);
    sh.getRange(doc._row, COLS.DOKUMEN.indexOf('tolak_alasan') + 1, 1, 2).setValues([['', '']]);
    if (doc.lead) sendMail_(doc.lead, '[Audit SOP] Branch Head mengonfirmasi ' + doc.no + ' · ' + doc.site,
      '<p>' + esc_(u.nama) + ' (Branch Head ' + esc_(doc.site) + ') telah mengonfirmasi jadwal audit <b>' + esc_(doc.no) + '</b> pada ' + Utilities.formatDate(now, 'Asia/Jakarta', 'd MMM yyyy HH:mm') + '.</p>');
    return apiGetDoc(docId);
  });
}
/** Branch Head menolak jadwal dan meminta jadwal ulang. Alasan wajib. Auditor diberi tahu lewat email. */
function apiRejectDoc(docId, alasan) {
  var u = user_();
  return withLock_(function () {
    var doc = findDoc_(docId);
    if (!doc.bhEmail || doc.bhEmail.toLowerCase() !== u.email.toLowerCase()) throw new Error('Penolakan hanya bisa dilakukan oleh Branch Head yang tercatat di cover (' + (doc.bhName || '-') + ').');
    if (doc.conf) throw new Error('Jadwal sudah Anda setujui.');
    var why = String(alasan || '').trim().slice(0, 1000);
    if (why.length < 5) throw new Error('Tulis alasan penolakan atau jadwal yang diusulkan (minimal 5 huruf).');
    var now = new Date();
    sheet_('DOKUMEN').getRange(doc._row, COLS.DOKUMEN.indexOf('tolak_alasan') + 1, 1, 2).setValues([[why, now]]);
    var to = [doc.lead].concat((doc.members || []).map(function (m) { return m.email; })).filter(Boolean);
    sendMail_(to.join(','), '[Audit SOP] Branch Head meminta jadwal ulang ' + doc.no + ' · ' + doc.site,
      '<p>' + esc_(u.nama) + ' (Branch Head ' + esc_(doc.site) + ') <b>belum menyetujui</b> jadwal audit <b>' + esc_(doc.no) + '</b> (' + esc_(fmtRange_(doc)) + ').</p><p><b>Alasan:</b><br>' + esc_(why).replace(/\n/g, '<br>') + '</p><p>Ubah jadwal di Cover, lalu kirim ulang notifikasi.</p>' +
      btn_(ScriptApp.getService().getUrl(), { a: 'setuju', d: doc.id }, 'Buka dokumen'));
    var r = apiGetDoc(docId); r.notice = 'Penolakan terkirim ke tim auditor.'; return r;
  });
}
/** Kirim ulang notifikasi ke Branch Head (lead auditor atau admin). */
function apiResendConfirm(docId, ccTxt) {
  var u = user_(); mustWrite_(u);
  var doc = findDoc_(docId);
  if (String(doc.lead).toLowerCase() !== u.email.toLowerCase() && u.peran !== 'admin') throw new Error('Hanya lead auditor atau admin yang bisa mengirim ulang.');
  if (!doc.bhEmail) throw new Error('Email Branch Head belum ada di cover.');
  var cc = coverFields_({ site: doc.site, date: String(doc.date).split('/')[0], kepNama: doc.kepNama || 'x', bhName: doc.bhName, bhEmail: doc.bhEmail, sop: doc.sop.length ? doc.sop : [{ no: 'x', ya: true }], lead: doc.lead, cc: ccTxt }, doc, u).cc;
  if (!notifyBranchHead_(doc, doc.leadName, doc.members, cc)) throw new Error('Email gagal terkirim. Cek izin email aplikasi.');
  sheet_('DOKUMEN').getRange(doc._row, COLS.DOKUMEN.indexOf('notif_waktu') + 1).setValue(new Date());
  sheet_('DOKUMEN').getRange(doc._row, COLS.DOKUMEN.indexOf('notif_cc') + 1).setValue(cc.join(','));
  sheet_('DOKUMEN').getRange(doc._row, COLS.DOKUMEN.indexOf('tolak_alasan') + 1, 1, 2).setValues([['', '']]);
  var r = apiGetDoc(docId); r.notice = 'Notifikasi dikirim ulang ke ' + doc.bhName + '.'; return r;
}
/** list: [{part, no, d, g, f, a, ph}] — hanya field yang dikirim yang diubah. */
function apiSave(docId, list) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc);
    if (doc.status === 'final') throw new Error('Dokumen ' + doc.no + ' sudah dikunci.');
    var sh = sheet_('HASIL'), last = sh.getLastRow(), now = new Date(), W = COLS.HASIL.length;
    var keys = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
    var parts = {}; partsOf_(doc).forEach(function (p) { parts[p.key] = p; });
    var appends = [];
    list.forEach(function (x) {
      var p = parts[x.part]; if (!p) return;
      var item = itemsOf_(doc, p).filter(function (i) { return String(i.n) === String(x.no); })[0]; if (!item) return;
      var key = docId + '|' + x.part + '|' + x.no, ix = keys.indexOf(key), row;
      if (ix >= 0) row = sh.getRange(ix + 2, 1, 1, W).getValues()[0];
      else { var pend = appends.filter(function (a) { return a[0] === key; })[0];
        row = pend || [key, docId, doc.no, doc.site, x.part, p.sheet, p.unit || '', item.s, item.n, '', '', '', '', '', '', '', '']; }
      if ('d' in x) row[9] = CODE2TXT[x.d] || '';
      if ('g' in x) row[10] = CODE2TXT[x.g] || '';
      if ('f' in x) row[11] = String(x.f || '').slice(0, 2000);
      if ('a' in x) row[12] = String(x.a || '').slice(0, 200);
      if ('ph' in x) { var ph = (x.ph || []).slice(0, 3); row[13] = ph.map(function (q) { return q.url; }).join('\n'); row[16] = JSON.stringify(ph); }
      row[14] = now; row[15] = u.email;
      if (ix >= 0) sh.getRange(ix + 2, 1, 1, W).setValues([row]);
      else if (appends.indexOf(row) < 0) appends.push(row);
    });
    if (appends.length) sh.getRange(sh.getLastRow() + 1, 1, appends.length, W).setValues(appends);
    sheet_('DOKUMEN').getRange(doc._row, COLS.DOKUMEN.indexOf('diubah') + 1).setValue(now);
    return { t: now.getTime() };
  });
}
function apiUploadPhoto(docId, part, no, dataUrl, thumb) {
  var u = user_(); mustWrite_(u);
  var doc = findDoc_(docId); mustEdit_(u, doc);
  if (doc.status === 'final') throw new Error('Dokumen sudah dikunci.');
  var root = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID'));
  var it = root.getFoldersByName(doc.no), folder = it.hasNext() ? it.next() : root.createFolder(doc.no);
  var b64 = String(dataUrl).split(',')[1];
  var name = [doc.no, part.replace('|', '-'), 'langkah' + no, Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd-HHmmss')].join('_') + '.jpg';
  var file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', name));
  return { id: file.getId(), url: file.getUrl(), th: String(thumb || '').slice(0, 20000) };
}
function apiLock(docId) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc);
    if (doc.status === 'final') return apiGetDoc(docId);
    if (doc.bhEmail && !doc.conf) throw new Error('Belum bisa dikunci: Branch Head (' + doc.bhName + ') belum mengonfirmasi notifikasi audit.');
    var t = summarize_(doc, answersOf_(docId));
    var why = [];
    if (t.need) why.push(t.need + ' langkah NC belum ada temuan');
    if (t.done < t.total) why.push((t.total - t.done) + ' langkah belum lengkap');
    if (why.length) throw new Error('Belum bisa dikunci: ' + why.join('; ') + '.');
    var sh = sheet_('DOKUMEN'), now = new Date();
    sh.getRange(doc._row, COLS.DOKUMEN.indexOf('status') + 1).setValue('final');
    sh.getRange(doc._row, COLS.DOKUMEN.indexOf('diubah') + 1, 1, 3).setValues([[now, now, u.email]]);
    return apiGetDoc(docId);
  });
}
/** Simpan hasil dokumen sebagai JSON di Drive (untuk diarsipkan ke repo Warehouse-Operation). */
function apiExport(docId) {
  var u = user_(); mustWrite_(u);
  var doc = findDoc_(docId), ans = answersOf_(docId), out = []; mustEdit_(u, doc);
  partsOf_(doc).forEach(function (p) {
    itemsOf_(doc, p).forEach(function (i) {
      var a = (ans[p.key] || {})[i.n] || {};
      out.push({ part: p.key, sheet: p.sheet, unit: p.unit, section: i.s, no: i.n, criterion: i.c, actor: i.a, sop_ref: i.r,
        doc_status: CODE2TXT[a.d] || null, status: CODE2TXT[a.g] || null, finding: a.f || '', actor_actual: a.a || '',
        photos: (a.ph || []).map(function (q) { return q.url; }), updated_by: a.by || '' });
    });
  });
  delete doc._row;
  var json = JSON.stringify({ exported: new Date().toISOString(), exported_by: u.email, doc: doc, summary: summarize_(doc, ans), items: out }, null, 1);
  var root = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID'));
  var f = root.createFile(doc.no + '_' + doc.site + '.json', json, 'application/json');
  return { url: f.getUrl(), name: f.getName() };
}


/* ================= CAPA (rekomendasi atas temuan NC) =================
   Issue = langkah NC pada dokumen audit (turun otomatis dari HASIL). Auditor mengelompokkan beberapa issue menjadi satu rekomendasi.
   Auditee (peran "auditee", kolom cabang di sheet PENGGUNA) mengisi status, progres, dan hasil tindak lanjut. */
var CAPA_ST = ['Open', 'In Progress', 'Closed'];
function isAuditor_(u) { return u.peran === 'admin' || u.peran === 'auditor'; }
function bolehCabang_(u, site) {
  return isAuditor_(u) || (u.peran === 'auditee' && String(u.cabang || '').toUpperCase().split(/[\s,;]+/).indexOf(String(site).toUpperCase()) >= 0);
}
function isPic_(u, c) { return !!c.picEmail && c.picEmail.toLowerCase() === u.email.toLowerCase(); }
function canFollow_(u, doc, c) { return bolehCabang_(u, doc.site) || isPic_(u, c); }
function peopleOf_(site) { // akun auditee aktif untuk cabang ini (saran nama PIC)
  return rows_('PENGGUNA').filter(function (r) {
    var on = r.aktif === true || String(r.aktif).toUpperCase() === 'TRUE';
    return on && String(r.peran).toLowerCase() === 'auditee' && String(r.cabang || '').toUpperCase().split(/[\s,;]+/).indexOf(String(site).toUpperCase()) >= 0;
  }).map(function (r) { return { nama: String(r.nama || r.email), email: String(r.email) }; });
}
function resolvePic_(txt) { // nama (atau email) yang diketik auditor -> akun PENGGUNA aktif
  var q = String(txt || '').trim().toLowerCase(); if (!q) return null;
  var hit = rows_('PENGGUNA').filter(function (r) {
    var on = r.aktif === true || String(r.aktif).toUpperCase() === 'TRUE';
    return on && (String(r.nama || '').trim().toLowerCase() === q || String(r.email || '').trim().toLowerCase() === q);
  });
  return hit.length === 1 ? { nama: String(hit[0].nama || hit[0].email), email: String(hit[0].email) } : null;
}
function notifyPic_(doc, c, pic, by) { // email ke PIC; kembalikan true bila terkirim
  try {
    var url = ScriptApp.getService().getUrl(), esc = function (x) { return String(x || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    MailApp.sendEmail({ to: pic.email, name: APP_TITLE, subject: '[CAPA] Action plan untuk Anda: ' + doc.no + ' · ' + doc.site,
      htmlBody: '<p>Halo ' + esc(pic.nama) + ',</p><p>' + esc(by.nama) + ' menunjuk Anda sebagai penanggung jawab (PIC) action plan hasil audit <b>' + esc(doc.no) + '</b> (' + esc(doc.site) + ').</p>' +
        '<p><b>Prioritas:</b> ' + esc(c.prio) + '<br><b>Target selesai:</b> ' + esc(c.target || '-') + '<br><b>Rekomendasi:</b><br>' + esc(c.rec).replace(/\n/g, '<br>') + '</p>' +
        '<p>Buka menu CAPA di aplikasi untuk mengisi status, progres, hasil tindak lanjut, dan lampiran foto atau file.</p>' + (url ? '<p><a href="' + url + '">Buka ' + esc(APP_TITLE) + '</a></p>' : '') });
    return true;
  } catch (e) { Logger.log('notifyPic_: ' + e); return false; }
}
function dstr_(v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd') : String(v || ''); }
function capaFromRow_(r) {
  var refs = []; try { refs = r.refs ? JSON.parse(r.refs) : []; } catch (e) {}
  return { id: String(r.id), doc: String(r.doc_id), no: Number(r.no) || 0, prio: r.prioritas || 'Medium', owner: r.owner || '', issue: r.issue || '',
    rec: r.rekomendasi || '', refs: refs, start: dstr_(r.mulai), target: dstr_(r.target), end: dstr_(r.selesai), status: r.status || 'Open',
    pct: Number(r.progres) || 0, result: r.hasil || '', comment: r.komentar || '', by: r.dibuat_oleh || '', upd: ms_(r.diubah),
    ab: r.auditee_oleh || '', at: ms_(r.auditee_waktu), picEmail: String(r.pic_email || ''), notif: ms_(r.notif_waktu), seen: ms_(r.notif_dibaca),
    before: jlist_(r.sebelum), after: jlist_(r.sesudah), _row: r._row };
}
function jobj_(v) { try { var o = v ? JSON.parse(v) : {}; return o && typeof o === 'object' && !(o instanceof Array) ? o : {}; } catch (e) { return {}; } }
function jlist_(v) { try { var a = v ? JSON.parse(v) : []; return a instanceof Array ? a : []; } catch (e) { return []; } }
function capaSum_(items) {
  var s = { items: items.length, open: 0, prog: 0, closed: 0, issues: 0, pct: null }, sum = 0;
  items.forEach(function (c) {
    if (c.status === 'Closed') s.closed++; else if (c.status === 'In Progress') s.prog++; else s.open++;
    s.issues += c.refs.length; sum += c.pct;
  });
  if (items.length) s.pct = Math.round(sum / items.length * 10) / 10;
  return s;
}
function ncKeys_(doc) { // {"bagian|no": temuan} untuk semua langkah NC di dokumen
  var ans = answersOf_(doc.id), out = {};
  partsOf_(doc).forEach(function (p) {
    itemsOf_(doc, p).forEach(function (i) { var a = (ans[p.key] || {})[i.n] || {}; if (a.g === 'NC') out[p.key + '|' + i.n] = a.f || ''; });
  });
  return out;
}
function apiCapaOverview() {
  var u = user_(), by = {}, out = {}, ok = null;
  if (!isAuditor_(u)) { ok = {}; var pd = picDocsOf_(u); rows_('DOKUMEN').map(docFromRow_).forEach(function (d) { if (canSeeDoc_(u, d, pd)) ok[d.id] = 1; }); }
  rows_('CAPA').map(capaFromRow_).filter(function (c) { return !ok || ok[c.doc]; }).forEach(function (c) { (by[c.doc] = by[c.doc] || []).push(c); });
  Object.keys(by).forEach(function (k) { out[k] = capaSum_(by[k]); });
  return out;
}
function apiCapaMine() { // tugas CAPA yang ditunjuk ke akun ini (belum Closed)
  var u = user_(), docs = {}; rows_('DOKUMEN').forEach(function (r) { docs[String(r.id)] = docFromRow_(r); });
  return rows_('CAPA').map(capaFromRow_).filter(function (c) { return isPic_(u, c) && c.status !== 'Closed' && docs[c.doc]; })
    .map(function (c) { var d = docs[c.doc]; return { doc: c.doc, no: d.no, site: d.site, n: c.no, id: c.id, prio: c.prio, issue: c.issue, rec: c.rec, target: c.target, status: c.status, pct: c.pct, isNew: !c.seen }; });
}
function apiCapaList(docId) {
  var u = user_(), doc = findDoc_(docId); mustSee_(u, doc); delete doc._row;
  var all = rows_('CAPA').map(capaFromRow_), mine = all.filter(function (c) { return c.doc === String(docId) && (isAuditor_(u) || bolehCabang_(u, doc.site) || isPic_(u, c)); }).sort(function (a, b) { return a.no - b.no; });
  var sh = sheet_('CAPA'), jn = COLS.CAPA.indexOf('notif_dibaca') + 1;
  mine.forEach(function (c) { if (isPic_(u, c) && !c.seen) { var t = new Date(); sh.getRange(c._row, jn).setValue(t); c.seen = t.getTime(); } delete c._row; });
  var others = rows_('DOKUMEN').map(docFromRow_).filter(function (d) { return d.site === doc.site && d.id !== doc.id && d.id.indexOf('hist-') !== 0; })
    .map(function (d) { var s = capaSum_(all.filter(function (c) { return c.doc === d.id; })); return { id: d.id, no: d.no, date: d.date, items: s.items, pct: s.pct }; })
    .filter(function (o) { return o.items > 0; });
  var nc = ncKeys_(doc);
  if (!isAuditor_(u)) { var keep = {}; mine.forEach(function (c) { c.refs.forEach(function (k) { keep[k] = 1; }); }); Object.keys(nc).forEach(function (k) { if (!keep[k]) delete nc[k]; }); }
  return { doc: doc, items: mine, nc: nc, others: others, user: u, people: isAuditor_(u) ? peopleOf_(doc.site) : [] };
}
function apiCapaSave(docId, f) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc);
    if (String(doc.id).indexOf('hist-') === 0) throw new Error('Dokumen arsip tidak memakai CAPA di aplikasi ini.');
    var nc = ncKeys_(doc), refs = (f.refs || []).filter(function (k) { return Object.prototype.hasOwnProperty.call(nc, k); });
    if (!refs.length) throw new Error('Pilih minimal satu issue NC untuk rekomendasi ini.');
    if (!String(f.rec || '').trim()) throw new Error('Rekomendasi belum diisi.');
    var all = rows_('CAPA').filter(function (r) { return String(r.doc_id) === String(docId); }), taken = {}, cur = null, maxNo = 0;
    all.forEach(function (r) {
      var c = capaFromRow_(r); maxNo = Math.max(maxNo, c.no);
      if (f.id && c.id === String(f.id)) { cur = r; return; }
      c.refs.forEach(function (k) { taken[k] = true; });
    });
    refs.forEach(function (k) { if (taken[k]) throw new Error('Ada issue yang sudah masuk rekomendasi lain. Muat ulang halaman lalu coba lagi.'); });
    if (f.id && !cur) throw new Error('Rekomendasi tidak ditemukan.');
    var prio = ['High', 'Medium', 'Low'].indexOf(f.prio) >= 0 ? f.prio : 'Medium', now = new Date(), sh = sheet_('CAPA');
    var ownerTxt = String(f.owner || '').slice(0, 200), pic = resolvePic_(ownerTxt), notice = '', curPic = cur ? String(cur.pic_email || '') : '';
    if (pic) ownerTxt = pic.nama;
    var picNew = pic && pic.email.toLowerCase() !== curPic.toLowerCase();
    var set = function (row, k, v) { sh.getRange(row, COLS.CAPA.indexOf(k) + 1).setValue(v); };
    if (cur) {
      var o = { prioritas: prio, owner: ownerTxt, pic_email: pic ? pic.email : '', issue: String(f.issue || '').slice(0, 2000), rekomendasi: String(f.rec).slice(0, 4000),
                refs: JSON.stringify(refs), target: String(f.target || ''), diubah: now, diubah_oleh: u.email };
      Object.keys(o).forEach(function (k) { set(cur._row, k, o[k]); });
    } else {
      var rec = { id: 'cp' + now.getTime().toString(36), doc_id: doc.id, no_formulir: doc.no, cabang: doc.site, no: maxNo + 1, prioritas: prio,
        owner: ownerTxt, pic_email: pic ? pic.email : '', issue: String(f.issue || '').slice(0, 2000), rekomendasi: String(f.rec).slice(0, 4000), refs: JSON.stringify(refs),
        mulai: dstr_(now), target: String(f.target || ''), selesai: '', status: 'Open', progres: 0, hasil: '', komentar: '', dibuat_oleh: u.email, dibuat: now,
        diubah: now, diubah_oleh: u.email, auditee_oleh: '', auditee_waktu: '', notif_waktu: '', notif_dibaca: '', sebelum: '[]', sesudah: '[]' };
      sh.appendRow(COLS.CAPA.map(function (k) { return rec[k]; }));
      cur = rows_('CAPA').filter(function (r) { return String(r.id) === rec.id; })[0];
    }
    if (!ownerTxt) notice = '';
    else if (!pic) notice = 'PIC "' + ownerTxt + '" belum terdaftar di sheet PENGGUNA, jadi notifikasi tidak terkirim. Pakai nama persis seperti di sheet PENGGUNA.';
    else if (picNew) {
      var cc = { prio: prio, target: String(f.target || ''), rec: String(f.rec) };
      if (notifyPic_(doc, cc, pic, u)) { set(cur._row, 'notif_waktu', now); set(cur._row, 'notif_dibaca', ''); notice = 'Notifikasi dikirim ke ' + pic.nama + '.'; }
      else notice = 'Rekomendasi tersimpan, tetapi email ke ' + pic.nama + ' gagal terkirim. PIC tetap melihat tugas di menu CAPA.';
    }
    var res = apiCapaList(docId); res.notice = notice; return res;
  });
}
function apiCapaDelete(docId, id) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    mustEdit_(u, findDoc_(docId));
    var r = rows_('CAPA').filter(function (x) { return String(x.doc_id) === String(docId) && String(x.id) === String(id); })[0];
    if (!r) throw new Error('Rekomendasi tidak ditemukan.');
    sheet_('CAPA').deleteRow(r._row);
    return apiCapaList(docId);
  });
}
function apiCapaUpdate(docId, id, f) { // diisi auditee (atau auditor): status, progres, hasil tindak lanjut
  var u = user_(), doc = findDoc_(docId);
  return withLock_(function () {
    var r = rows_('CAPA').filter(function (x) { return String(x.doc_id) === String(docId) && String(x.id) === String(id); })[0];
    if (!r) throw new Error('Rekomendasi tidak ditemukan.');
    if (!canFollow_(u, doc, capaFromRow_(r))) throw new Error('Akun ' + u.email + ' bukan PIC atau auditee cabang ' + doc.site + '. Minta admin mengisi kolom cabang di sheet PENGGUNA.');
    var st = CAPA_ST.indexOf(f.status) >= 0 ? f.status : 'Open', pct = Math.max(0, Math.min(100, Math.round(Number(f.pct) || 0)));
    if (st === 'Closed') pct = 100; else if (st === 'Open') pct = 0; else if (pct <= 0 || pct >= 100) pct = 50;
    var end = st === 'Closed' ? (String(f.end || '') || dstr_(new Date())) : '', now = new Date(), sh = sheet_('CAPA');
    var o = { status: st, progres: pct, selesai: end, hasil: String(f.result || '').slice(0, 4000), komentar: String(f.comment || '').slice(0, 2000),
              auditee_oleh: u.email, auditee_waktu: now, diubah: now, diubah_oleh: u.email };
    Object.keys(o).forEach(function (k) { sh.getRange(r._row, COLS.CAPA.indexOf(k) + 1).setValue(o[k]); });
    return apiCapaList(docId);
  });
}

/** Kirim ulang email ke PIC (auditor). */
function apiCapaNotify(docId, id) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc); var r = rows_('CAPA').filter(function (x) { return String(x.doc_id) === String(docId) && String(x.id) === String(id); })[0];
    if (!r) throw new Error('Rekomendasi tidak ditemukan.');
    var pic = resolvePic_(r.pic_email || r.owner);
    if (!pic) throw new Error('PIC belum terdaftar di sheet PENGGUNA. Isi nama PIC sesuai sheet PENGGUNA lalu simpan.');
    var c = capaFromRow_(r);
    if (!notifyPic_(doc, { prio: c.prio, target: c.target, rec: c.rec }, pic, u)) throw new Error('Email gagal terkirim. Cek izin email aplikasi.');
    var sh = sheet_('CAPA'); sh.getRange(r._row, COLS.CAPA.indexOf('notif_waktu') + 1).setValue(new Date()); sh.getRange(r._row, COLS.CAPA.indexOf('pic_email') + 1).setValue(pic.email);
    var res = apiCapaList(docId); res.notice = 'Notifikasi dikirim ke ' + pic.nama + '.'; return res;
  });
}

/* ---- lampiran CAPA: foto atau file, slot "sebelum" (auditor) dan "sesudah" (PIC/auditee/auditor) ---- */
var CAPA_MAXFILES = 5, CAPA_MAXBYTES = 8 * 1024 * 1024;
function slotCol_(slot) { if (slot !== 'sebelum' && slot !== 'sesudah') throw new Error('Slot lampiran tidak dikenal.'); return slot; }
function slotAllowed_(u, doc, c, slot) { return slot === 'sebelum' ? (isAuditor_(u) && isMember_(u, doc)) : (isAuditor_(u) || canFollow_(u, doc, c)); }
function apiCapaUpload(docId, id, slot, name, mime, dataUrl, thumb) {
  var u = user_(); slotCol_(slot);
  return withLock_(function () {
    var doc = findDoc_(docId), r = rows_('CAPA').filter(function (x) { return String(x.doc_id) === String(docId) && String(x.id) === String(id); })[0];
    if (!r) throw new Error('Rekomendasi tidak ditemukan.');
    if (!slotAllowed_(u, doc, capaFromRow_(r), slot)) throw new Error('Akun ini tidak boleh menambah lampiran "' + slot + '".');
    var list = jlist_(r[slot]); if (list.length >= CAPA_MAXFILES) throw new Error('Maksimal ' + CAPA_MAXFILES + ' lampiran per bagian.');
    var b64 = String(dataUrl).split(',')[1] || '', bytes = Utilities.base64Decode(b64);
    if (bytes.length > CAPA_MAXBYTES) throw new Error('File terlalu besar (maks 8 MB).');
    var root = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID'));
    var it = root.getFoldersByName(doc.no), f1 = it.hasNext() ? it.next() : root.createFolder(doc.no);
    var it2 = f1.getFoldersByName('CAPA'), folder = it2.hasNext() ? it2.next() : f1.createFolder('CAPA');
    var clean = String(name || 'lampiran').replace(/[^\w.\- ]+/g, '_').slice(0, 80), ct = String(mime || 'application/octet-stream').slice(0, 100);
    var file = folder.createFile(Utilities.newBlob(bytes, ct, doc.no + '_CAPA' + r.no + '_' + slot + '_' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd-HHmmss') + '_' + clean));
    var th = String(thumb || ''); if (th.length > 5000) th = '';
    list.push({ id: file.getId(), url: file.getUrl(), name: clean, mime: ct, th: th, by: u.email });
    sheet_('CAPA').getRange(r._row, COLS.CAPA.indexOf(slot) + 1).setValue(JSON.stringify(list));
    return { list: list };
  });
}
function apiCapaFileDel(docId, id, slot, fileId) {
  var u = user_(); slotCol_(slot);
  return withLock_(function () {
    var doc = findDoc_(docId), r = rows_('CAPA').filter(function (x) { return String(x.doc_id) === String(docId) && String(x.id) === String(id); })[0];
    if (!r) throw new Error('Rekomendasi tidak ditemukan.');
    if (!slotAllowed_(u, doc, capaFromRow_(r), slot)) throw new Error('Akun ini tidak boleh mengubah lampiran "' + slot + '".');
    var list = jlist_(r[slot]).filter(function (q) { if (q.id !== fileId) return true; try { DriveApp.getFileById(q.id).setTrashed(true); } catch (e) {} return false; });
    sheet_('CAPA').getRange(r._row, COLS.CAPA.indexOf(slot) + 1).setValue(JSON.stringify(list));
    return { list: list };
  });
}

/** PIC auditee per service (diisi auditor di dalam dokumen saat membuka service). */
function apiSetPic(docId, part, nama) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc);
    if (doc.status === 'final') throw new Error('Dokumen sudah dikunci.');
    if (!partsOf_(doc).some(function (p) { return p.key === part; })) throw new Error('Service tidak dikenal.');
    var m = doc.picSvc || {}, v = String(nama || '').trim().slice(0, 200);
    if (v) m[part] = v; else delete m[part];
    sheet_('DOKUMEN').getRange(doc._row, COLS.DOKUMEN.indexOf('pic_layanan') + 1).setValue(JSON.stringify(m));
    return { picSvc: m };
  });
}

/* ================= persetujuan Berita Acara (berjenjang, dari terbawah ke tertinggi) ================= */
/* Level 1: PIC Auditee Operation dan HSE (paralel) -> level 2: Branch Head -> level 3: Lead Auditor (selalu terakhir). Ubah urutan di sini. */
var BA_ROLES = [
  { k: 'ops', lvl: 1, label: 'PIC Auditee Departemen Operation' },
  { k: 'hse', lvl: 1, label: 'PIC Auditee Departemen HSE' },
  { k: 'lead', lvl: 3, label: 'Lead Auditor' },
  { k: 'bh', lvl: 2, label: 'Branch Head' }
];
function baOf_(doc) {
  var b = doc.ba || {};
  return { no: b.no || '', temuan: b.temuan || '', picOps: b.picOps || '', picOpsEmail: b.picOpsEmail || '', picHse: b.picHse || '', picHseEmail: b.picHseEmail || '',
    st: b.st || 'draft', lvl: b.lvl || 1, ap: b.ap || {}, rej: b.rej || null, cc: b.cc || '', sentAt: b.sentAt || null, sentBy: b.sentBy || '', finalAt: b.finalAt || null };
}
function baWho_(doc, ba, k) {
  if (k === 'ops') return { nama: ba.picOps, email: ba.picOpsEmail };
  if (k === 'hse') return { nama: ba.picHse, email: ba.picHseEmail };
  if (k === 'lead') return { nama: doc.leadName, email: doc.lead };
  return { nama: doc.bhName, email: doc.bhEmail };
}
function baRolesAt_(lvl) { return BA_ROLES.filter(function (r) { return r.lvl === lvl; }); }
function baMaxLvl_() { return BA_ROLES.reduce(function (m, r) { return Math.max(m, r.lvl); }, 1); }
function baWrite_(doc, ba) { sheet_('DOKUMEN').getRange(doc._row, COLS.DOKUMEN.indexOf('berita_acara') + 1).setValue(JSON.stringify(ba)); }
function baAtTxt_(ms) { return Utilities.formatDate(new Date(ms), 'Asia/Jakarta', 'd MMM yyyy HH:mm') + ' WIB'; }
function baEmailsAt_(doc, ba, lvl, onlyPending) {
  var seen = {}, out = [];
  baRolesAt_(lvl).forEach(function (r) { if (onlyPending && ba.ap[r.k]) return; var e = String(baWho_(doc, ba, r.k).email || '').toLowerCase(); if (e && !seen[e]) { seen[e] = 1; out.push(e); } });
  return out;
}
function baCheck_(doc, ba) {
  if (doc.status !== 'final') throw new Error('Kunci dokumen audit dulu. Berita Acara baru bisa diajukan setelah angka final.');
  if (!doc.bhEmail) throw new Error('Email Branch Head belum ada di cover.');
  if (!ba.no) throw new Error('Isi Nomor BA.');
  [['picOps', 'picOpsEmail', 'PIC Operation'], ['picHse', 'picHseEmail', 'PIC HSE']].forEach(function (x) {
    if (!ba[x[0]]) throw new Error('Isi nama ' + x[2] + '.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ba[x[1]])) throw new Error('Email ' + x[2] + ' belum benar. Email dipakai untuk mengirim permintaan persetujuan.');
  });
}
function baMail_(doc, ba, lvl, kind) { // {subject, html}: permintaan persetujuan untuk level lvl
  var url = ScriptApp.getService().getUrl(), esc = esc_, t = summarize_(doc, answersOf_(doc.id));
  var pct = (t.C + t.NC) ? (t.C / (t.C + t.NC) * 100).toFixed(1).replace('.', ',') + '%' : '-';
  var chain = BA_ROLES.map(function (r) {
    var w = baWho_(doc, ba, r.k), a = ba.ap[r.k];
    var st = a ? 'Disetujui ' + baAtTxt_(a.at) : (r.lvl === lvl ? '<b>Menunggu persetujuan</b>' : (r.lvl < lvl ? 'Menunggu' : 'Menunggu level sebelumnya'));
    return '<tr><td style="padding:3px 12px 3px 0;color:#555">Level ' + r.lvl + '</td><td style="padding:3px 12px 3px 0">' + esc(r.label) + '</td><td style="padding:3px 12px 3px 0">' + esc(w.nama || '-') + '</td><td style="padding:3px 0">' + st + '</td></tr>';
  }).join('');
  var head = kind === 'remind' ? 'Pengingat: Berita Acara berikut menunggu persetujuan Anda.' : 'Berita Acara Audit SOP berikut menunggu persetujuan Anda.';
  var names = baRolesAt_(lvl).map(function (r) { return baWho_(doc, ba, r.k).nama; }).filter(Boolean).join(' / ');
  return { subject: '[Audit SOP] Persetujuan Berita Acara ' + ba.no + ' · ' + doc.site,
    html: '<p>Yth. ' + esc(names) + ',</p><p>' + head + '</p>' +
    '<p><b>Nomor BA:</b> ' + esc(ba.no) + '<br><b>No. formulir:</b> ' + esc(doc.no) + '<br><b>Cabang:</b> ' + esc(doc.site) + '<br><b>Tanggal audit:</b> ' + esc(fmtRange_(doc)) +
    '<br><b>Lead auditor:</b> ' + esc(doc.leadName) + '<br><b>Hasil:</b> ' + pct + ' compliance, ' + t.NC + ' temuan Non-Comply</p>' +
    '<p><b>Alur persetujuan (dari level terbawah ke tertinggi):</b></p><table style="border-collapse:collapse;font-size:13px">' + chain + '</table>' +
    '<p>Persetujuan lewat tombol di bawah <b>menggantikan tanda tangan</b> pada Berita Acara. Periksa isinya di aplikasi, lalu tekan <b>Setujui</b>, atau <b>Tolak</b> disertai alasan.</p>' +
    btn_(url, { a: 'ba', d: doc.id }, 'Tinjau dan setujui Berita Acara') +
    '<p style="color:#666;font-size:12px">Buka dengan akun Google kantor yang sama dengan email ini. Persetujuan tercatat atas nama akun dan waktu penekanan tombol.</p>' };
}
function baSend_(doc, ba, lvl, ccList, kind) {
  var m = baMail_(doc, ba, lvl, kind), to = baEmailsAt_(doc, ba, lvl, true);
  if (!to.length) return true;
  var o = { to: to.join(','), name: APP_TITLE, subject: m.subject, htmlBody: m.html };
  var cc = (ccList || []).filter(function (e) { return to.indexOf(e) < 0; }); if (cc.length) o.cc = cc.join(',');
  try { MailApp.sendEmail(o); return true; } catch (e) { Logger.log('baSend_: ' + e); return false; }
}
function baDefaultCc_(doc, ba, lvl) { // usulan CC: anggota auditor dan pihak lain di alur, selain penerima email ini
  var to = baEmailsAt_(doc, ba, lvl, true), seen = {}, out = [];
  (doc.members || []).map(function (m) { return m.email; }).concat(BA_ROLES.map(function (r) { return baWho_(doc, ba, r.k).email; })).forEach(function (e) {
    e = String(e || '').toLowerCase(); if (e && to.indexOf(e) < 0 && !seen[e]) { seen[e] = 1; out.push(e); } });
  return out;
}
function apiSaveBA(docId, f) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc);
    var ba = baOf_(doc);
    if (ba.st === 'review' || ba.st === 'final') throw new Error('Berita Acara sedang diproses persetujuan' + (ba.st === 'final' ? ' dan sudah final' : '. Tarik kembali dulu bila perlu mengubah isinya') + '.');
    f = f || {};
    var cl = function (v, n) { return String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, n); };
    var mail = function (v) { v = cl(v, 120).toLowerCase(); if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Error('Email "' + v + '" belum benar.'); return v; };
    ba.no = cl(f.no, 60); ba.temuan = cl(f.temuan, 4000); ba.picOps = cl(f.picOps, 120); ba.picHse = cl(f.picHse, 120);
    ba.picOpsEmail = mail(f.picOpsEmail); ba.picHseEmail = mail(f.picHseEmail);
    baWrite_(doc, ba);
    return { ba: ba };
  });
}
/** Pratinjau email permintaan persetujuan (level pertama, atau level berjalan bila sedang diproses). */
function apiBAPreview(docId) {
  var u = user_(); mustWrite_(u);
  var doc = findDoc_(docId); mustEdit_(u, doc);
  var ba = baOf_(doc); baCheck_(doc, ba);
  if (ba.st === 'final') throw new Error('Berita Acara sudah disetujui lengkap.');
  var lvl = ba.st === 'review' ? ba.lvl : 1, m = baMail_(doc, ba, lvl, ba.st === 'review' ? 'remind' : 'new');
  return { to: baEmailsAt_(doc, ba, lvl, true).join(', '), cc: ba.st === 'review' && ba.cc ? ba.cc.split(',') : baDefaultCc_(doc, ba, lvl), subject: m.subject, html: m.html };
}
/** Ajukan Berita Acara: kirim email ke penyetuju level 1. */
function apiBASubmit(docId, ccTxt) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc);
    var ba = baOf_(doc);
    if (ba.st === 'review' || ba.st === 'final') throw new Error('Berita Acara sudah diajukan.');
    baCheck_(doc, ba);
    var cc = parseCc_(ccTxt);
    ba.st = 'review'; ba.lvl = 1; ba.ap = {}; ba.rej = null; ba.cc = cc.join(','); ba.sentAt = Date.now(); ba.sentBy = u.email;
    if (!baSend_(doc, ba, 1, cc, 'new')) throw new Error('Email gagal terkirim. Cek izin email aplikasi.');
    baWrite_(doc, ba);
    var r = apiGetDoc(docId); r.notice = 'Berita Acara diajukan. Email persetujuan dikirim ke ' + baRolesAt_(1).map(function (x) { return baWho_(doc, ba, x.k).nama; }).join(' dan ') + '.'; return r;
  });
}
/** Kirim ulang pengingat ke penyetuju level berjalan. */
function apiBARemind(docId, ccTxt) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc);
    var ba = baOf_(doc);
    if (ba.st !== 'review') throw new Error('Berita Acara tidak sedang menunggu persetujuan.');
    var cc = parseCc_(ccTxt);
    if (!baSend_(doc, ba, ba.lvl, cc, 'remind')) throw new Error('Email gagal terkirim. Cek izin email aplikasi.');
    ba.cc = cc.join(','); baWrite_(doc, ba);
    var r = apiGetDoc(docId); r.notice = 'Pengingat dikirim.'; return r;
  });
}
/** Tarik kembali pengajuan (atau setelah ditolak) supaya isi bisa diubah. Semua persetujuan yang sudah masuk dibatalkan. */
function apiBAWithdraw(docId) {
  var u = user_(); mustWrite_(u);
  return withLock_(function () {
    var doc = findDoc_(docId); mustEdit_(u, doc);
    var ba = baOf_(doc);
    if (ba.st === 'final') throw new Error('Berita Acara sudah disetujui lengkap dan tidak bisa ditarik.');
    if (ba.st === 'review') {
      var to = baEmailsAt_(doc, ba, ba.lvl, true);
      if (to.length) sendMail_(to.join(','), '[Audit SOP] Berita Acara ' + ba.no + ' ditarik kembali', '<p>Berita Acara <b>' + esc_(ba.no) + '</b> (' + esc_(doc.site) + ') ditarik kembali oleh ' + esc_(u.nama) + ' untuk diperbaiki. Persetujuan Anda belum diperlukan. Email baru akan dikirim saat diajukan ulang.</p>');
    }
    ba.st = 'draft'; ba.lvl = 1; ba.ap = {}; ba.rej = null; baWrite_(doc, ba);
    var r = apiGetDoc(docId); r.notice = 'Berita Acara ditarik kembali. Isi bisa diubah.'; return r;
  });
}
function baMine_(doc, ba, u) { // peran akun ini pada level yang sedang berjalan dan belum menyetujui
  var e = String(u.email).toLowerCase();
  return baRolesAt_(ba.lvl).filter(function (r) { return !ba.ap[r.k] && String(baWho_(doc, ba, r.k).email || '').toLowerCase() === e; });
}
function baWhyNot_(doc, ba, u) {
  var e = String(u.email).toLowerCase(), mine = BA_ROLES.filter(function (r) { return String(baWho_(doc, ba, r.k).email || '').toLowerCase() === e; });
  if (!mine.length) return 'Akun ' + u.email + ' tidak tercatat sebagai penyetuju Berita Acara ini.';
  if (mine.every(function (r) { return ba.ap[r.k]; })) return 'Anda sudah menyetujui Berita Acara ini.';
  var cur = baRolesAt_(ba.lvl).filter(function (r) { return !ba.ap[r.k]; }).map(function (r) { return r.label; }).join(' dan ');
  return 'Belum giliran Anda. Persetujuan berjalan dari level terbawah ke tertinggi, saat ini menunggu: ' + cur + '.';
}
/** Penyetuju menekan Setujui. Tercatat atas akun yang login, lalu giliran naik ke level berikutnya. */
function apiBAApprove(docId) {
  var u = user_();
  return withLock_(function () {
    var doc = findDoc_(docId), ba = baOf_(doc);
    if (ba.st !== 'review') throw new Error(ba.st === 'final' ? 'Berita Acara sudah disetujui lengkap.' : 'Berita Acara ini tidak sedang menunggu persetujuan.');
    var mine = baMine_(doc, ba, u);
    if (!mine.length) throw new Error(baWhyNot_(doc, ba, u));
    var now = Date.now();
    mine.forEach(function (r) { ba.ap[r.k] = { nama: baWho_(doc, ba, r.k).nama, email: u.email, at: now }; });
    var notice = 'Persetujuan Anda tercatat.';
    var left = baRolesAt_(ba.lvl).filter(function (r) { return !ba.ap[r.k]; });
    if (!left.length) {
      var cc = ba.cc ? ba.cc.split(',') : [];
      if (ba.lvl < baMaxLvl_()) {
        ba.lvl++;
        var ok = baSend_(doc, ba, ba.lvl, cc, 'new');
        notice += ok ? ' Permintaan persetujuan diteruskan ke level berikutnya.' : ' Email ke level berikutnya gagal terkirim, minta auditor mengirim pengingat.';
      } else {
        ba.st = 'final'; ba.finalAt = now;
        var all = [], seen = {};
        BA_ROLES.forEach(function (r) { var e = String(baWho_(doc, ba, r.k).email || '').toLowerCase(); if (e && !seen[e]) { seen[e] = 1; all.push(e); } });
        var rows = BA_ROLES.map(function (r) { var a = ba.ap[r.k]; return '<tr><td style="padding:3px 12px 3px 0">' + esc_(r.label) + '</td><td style="padding:3px 12px 3px 0">' + esc_(a.nama) + '</td><td style="padding:3px 0">' + baAtTxt_(a.at) + '</td></tr>'; }).join('');
        try { MailApp.sendEmail({ to: all.join(','), cc: cc.filter(function (e) { return !seen[e]; }).join(','), name: APP_TITLE, subject: '[Audit SOP] Berita Acara ' + ba.no + ' disetujui lengkap · ' + doc.site,
          htmlBody: '<p>Berita Acara <b>' + esc_(ba.no) + '</b> (' + esc_(doc.site) + ', ' + esc_(fmtRange_(doc)) + ') telah <b>disetujui oleh semua pihak</b>.</p><table style="border-collapse:collapse;font-size:13px">' + rows + '</table>' + btn_(ScriptApp.getService().getUrl(), { a: 'ba', d: doc.id }, 'Buka dan cetak Berita Acara') }); } catch (e) { Logger.log('final mail: ' + e); }
        notice = 'Berita Acara disetujui lengkap.';
      }
    }
    baWrite_(doc, ba);
    var r = apiGetDoc(docId); r.notice = notice; return r;
  });
}
/** Penyetuju menolak. Semua persetujuan dibatalkan; auditor memperbaiki lalu mengajukan ulang. */
function apiBAReject(docId, alasan) {
  var u = user_();
  return withLock_(function () {
    var doc = findDoc_(docId), ba = baOf_(doc);
    if (ba.st !== 'review') throw new Error('Berita Acara ini tidak sedang menunggu persetujuan.');
    var mine = baMine_(doc, ba, u);
    if (!mine.length) throw new Error(baWhyNot_(doc, ba, u));
    var why = String(alasan || '').trim().slice(0, 1000);
    if (why.length < 5) throw new Error('Tulis alasan penolakan (minimal 5 huruf).');
    ba.st = 'rejected'; ba.ap = {}; ba.lvl = 1; ba.rej = { role: mine[0].label, nama: baWho_(doc, ba, mine[0].k).nama, email: u.email, alasan: why, at: Date.now() };
    baWrite_(doc, ba);
    var to = [doc.lead].concat((doc.members || []).map(function (m) { return m.email; })).filter(Boolean);
    sendMail_(to.join(','), '[Audit SOP] Berita Acara ' + ba.no + ' ditolak · ' + doc.site,
      '<p>' + esc_(ba.rej.nama) + ' (' + esc_(ba.rej.role) + ') <b>menolak</b> Berita Acara <b>' + esc_(ba.no) + '</b>.</p><p><b>Alasan:</b><br>' + esc_(why).replace(/\n/g, '<br>') + '</p><p>Semua persetujuan yang sudah masuk dibatalkan. Perbaiki isinya, lalu ajukan ulang.</p>' +
      btn_(ScriptApp.getService().getUrl(), { a: 'ba', d: doc.id }, 'Buka Berita Acara'));
    var r = apiGetDoc(docId); r.notice = 'Penolakan terkirim ke tim auditor.'; return r;
  });
}
