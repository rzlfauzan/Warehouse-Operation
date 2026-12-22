/* HANYA untuk pratinjau lokal/Artifact: meniru google.script.run (Code.gs) dengan penyimpanan browser. Tidak dipakai di Apps Script. */
(function(){
  const K = 'mkt-audit-preview-v3';
  const T = {C:'COMPLY', NC:'NON-COMPLY', NA:'N/A'};
  let db = null; try { db = JSON.parse(localStorage.getItem(K)); } catch(e){}
  const save = () => { try { localStorage.setItem(K, JSON.stringify(db)); } catch(e){} };
  const user = {email:'auditor@kantor (contoh)', nama:'Auditor Contoh', peran:'auditor'};
  function parts(doc){ const s = DATA.sites.find(x => x.code === doc.site), out = [];
    s.sheets.forEach(sh => { if (sh === 'CY' && !doc.cy) return; if (sh === 'MONITORING' && doc.id.indexOf('hist-') === 0) return; const u = (s.units||{})[sh];
      if (u && u.length) u.forEach(x => out.push({key: sh+'|'+x, sheet: sh})); else out.push({key: sh, sheet: sh}); }); return out; }
  function items(doc, p){ const sh = DATA.sheets.find(x => x.site === doc.site && x.sheet === p.sheet), ids = {};
    sh.sections.forEach(x => { if (!(x.opt && !(p.sheet === 'CY' ? doc.cy : doc.full))) ids[x.id] = 1; }); return sh.items.filter(i => ids[i.s]); }
  function sum(doc){ const t = {total:0,done:0,C:0,NC:0,NA:0,need:0,ncd:0}, ans = db.res[doc.id] || {};
    parts(doc).forEach(p => items(doc,p).forEach(i => { const a = (ans[p.key]||{})[i.n] || {}; t.total++;
      if (a.g) t.done++; if (a.g) t[a.g]++; if (a.d === 'NC') t.ncd++; if (a.g==='NC' && !(a.f||'').trim() && doc.id.indexOf('hist-') !== 0) t.need++; })); return t; }
  function newDoc(site, date, partner, cy, full){ const no = 'FRM-OPS-001-' + String(db.next++).padStart(4,'0');
    const d = {id: Math.random().toString(36).slice(2,10), no, site, date, lead: user.email, leadName: user.nama, partner, cy, full, status:'draft', created: Date.now(), upd: Date.now()};
    db.docs.push(d); db.res[d.id] = {}; return d; }
  if (!db){ db = {docs:[], res:{}, next:6};
    // sama dengan importHistory_() di Code.gs: hasil audit Agustus–September jadi dokumen final
    DATA.sites.forEach(s => {
      const cy = DATA.sheets.some(x => x.site === s.code && x.sheet === 'CY' && x.items.some(i => i.p.g && i.p.g !== 'P'));
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s.date), when = m ? new Date(+m[1], +m[2]-1, +m[3], 12).getTime() : Date.now();
      const d = {id: 'hist-' + s.code, no: s.audit_no, site: s.code, date: s.date, lead: '', leadName: s.lead || DATA.lead || '', partner: '',
                 cy, full: false, status: 'final', created: when, upd: when, locked: when, lockedBy: 'impor data audit 2026'};
      db.docs.push(d); const res = db.res[d.id] = {};
      parts(d).forEach(p => items(d, p).forEach(i => { const u = p.key.split('|')[1], pv = u ? (i.p[u.toLowerCase()] || {}) : i.p;
        if (!pv.g || pv.g === 'P') return;
        (res[p.key] = res[p.key] || {})[i.n] = {d: pv.d || null, g: pv.g, f: pv.f || '', a: pv.aa || '', ph: [], t: when, by: 'impor data audit 2026'}; }));
    });
    save(); }
  const clone = o => JSON.parse(JSON.stringify(o));
  const staff = [{nama: 'Auditor Contoh', email: user.email, peran: 'auditor', cabang: ''}, {nama: 'Arief Ega Pratama', email: 'arief@mkt.test', peran: 'auditor', cabang: ''},
    {nama: 'M. Rizaldi Fauzan', email: 'rizaldi@mkt.test', peran: 'auditor', cabang: ''}, {nama: 'Budi Santoso', email: 'budi@mkt.test', peran: 'auditee', cabang: 'SRG'}];
  const mem = d => { if (d.lead !== user.email && !(d.members || []).some(m => m.email === user.email)) throw new Error('Dokumen ' + d.no + ' hanya bisa diisi oleh lead auditor dan anggota auditor yang tercatat di cover.'); };
  const cover = (f, cur) => { const rx = /^\d{4}-\d{2}-\d{2}$/; if (!rx.test(f.date || '')) throw new Error('Tanggal mulai audit belum diisi.'); const end = rx.test(f.end || '') ? f.end : f.date;
    if (end < f.date) throw new Error('Tanggal selesai audit tidak boleh sebelum tanggal mulai.'); if (!String(f.kepNama || '').trim()) throw new Error('Nama kepala departemen belum diisi.');
    if (!String(f.bhName || '').trim()) throw new Error('Nama Branch Head belum diisi.'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(f.bhEmail || '').trim())) throw new Error('Email Branch Head belum benar. Email dipakai untuk notifikasi dan konfirmasi.');
    if (!(f.sop || []).some(x => x.ya)) throw new Error('Pilih minimal satu SOP yang diaudit.');
    const leadS = staff.find(s => s.email === (f.lead || user.email) && s.peran !== 'auditee'); if (!leadS) throw new Error('Lead auditor harus akun auditor aktif di sheet PENGGUNA.');
    const cc = String(f.cc || '').split(/[\s,;]+/).filter(Boolean); cc.forEach(e => { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Email CC "' + e + '" belum benar.'); });
    const members = (f.members || []).map(e => staff.find(s => s.email === e && s.peran !== 'auditee')).filter(Boolean).map(s => ({email: s.email, nama: s.nama}));
    return {date: f.date, end, cc, lead: leadS, doc: {periode: f.periode || '', dept: f.dept || '', kepJab: f.kepJab || '', kepNama: f.kepNama.trim(), bhName: f.bhName.trim(), bhEmail: f.bhEmail.trim().toLowerCase(), pic: (f.sop || []).filter(x => x.ya && x.pic).map(x => x.pic).join(', '), note: f.note || '', members: members.filter(m => m.email !== leadS.email), sop: f.sop}}; };
  const BAR = [{k:'ops', lvl:1, label:'PIC Auditee Departemen Operation'}, {k:'hse', lvl:1, label:'PIC Auditee Departemen HSE'}, {k:'lead', lvl:3, label:'Lead Auditor'}, {k:'bh', lvl:2, label:'Branch Head'}];
  const baOf = d => Object.assign({no:'', temuan:'', picOps:'', picOpsEmail:'', picHse:'', picHseEmail:'', st:'draft', lvl:1, ap:{}, rej:null, cc:''}, d.ba || {});
  const baWho = (d, b, k) => k === 'ops' ? {nama: b.picOps, email: b.picOpsEmail} : k === 'hse' ? {nama: b.picHse, email: b.picHseEmail} : k === 'lead' ? {nama: d.leadName, email: d.lead} : {nama: d.bhName, email: d.bhEmail};
  const baTo = (d, b, lvl) => BAR.filter(r => r.lvl === lvl && !b.ap[r.k]).map(r => baWho(d, b, r.k).email);
  const baMine = (d, b) => BAR.filter(r => r.lvl === b.lvl && !b.ap[r.k] && String(baWho(d, b, r.k).email).toLowerCase() === user.email.toLowerCase());
  const baWhy = (d, b) => { const mine = BAR.filter(r => String(baWho(d, b, r.k).email).toLowerCase() === user.email.toLowerCase()); if (!mine.length) return 'Akun ' + user.email + ' tidak tercatat sebagai penyetuju Berita Acara ini.'; if (mine.every(r => b.ap[r.k])) return 'Anda sudah menyetujui Berita Acara ini.';
    return 'Belum giliran Anda. Persetujuan berjalan dari level terbawah ke tertinggi, saat ini menunggu: ' + BAR.filter(r => r.lvl === b.lvl && !b.ap[r.k]).map(r => r.label).join(' dan ') + '.'; };
  const baCheck = (d, b) => { if (d.status !== 'final') throw new Error('Kunci dokumen audit dulu. Berita Acara baru bisa diajukan setelah angka final.'); if (!b.no) throw new Error('Isi Nomor BA.'); if (!b.picOps || !b.picHse) throw new Error('Isi nama PIC Operation dan PIC HSE.');
    if (!b.picOpsEmail || !b.picHseEmail) throw new Error('Email PIC belum benar. Email dipakai untuk mengirim permintaan persetujuan.'); };
  const find = id => { const d = db.docs.find(x => x.id === id); if (!d) throw new Error('Dokumen tidak ditemukan.'); return d; };
  const api = {
    apiBootstrap: () => ({user, staff, docs: db.docs.map(d => Object.assign(clone(d), {sum: sum(d)})), nextNo: 'FRM-OPS-001-' + String(db.next).padStart(4,'0')}),
    apiGetDoc: id => ({doc: clone(find(id)), ans: clone(db.res[id] || {})}),
    apiCreateDoc: f => { const c = cover(f); const d = newDoc(f.site, c.date, '', f.cy, f.full); Object.assign(d, c.doc, {lead: c.lead.email, leadName: c.lead.nama, conf: null, confBy: '', notifAt: Date.now(), cc: c.cc.join(',')}); d.date = c.date + (c.end !== c.date ? '/' + c.end : ''); save();
      return Object.assign(api.apiGetDoc(d.id), {notice: 'Notifikasi dikirim ke Branch Head ' + c.doc.bhName + '. Menunggu konfirmasi.'}); },
    apiUpdateCover: (id, f) => { const d = find(id); if (d.status === 'final') throw new Error('Dokumen sudah dikunci.'); if (d.lead !== user.email) throw new Error('Cover hanya bisa diubah oleh lead auditor atau admin.');
      const c = cover(f, d), newBh = c.doc.bhEmail !== d.bhEmail; Object.assign(d, c.doc, {lead: c.lead.email, leadName: c.lead.nama, date: c.date + (c.end !== c.date ? '/' + c.end : '')}); if (newBh){ d.conf = null; d.confBy = ''; d.notifAt = Date.now(); } save();
      return Object.assign(api.apiGetDoc(id), {notice: newBh ? 'Cover tersimpan. Notifikasi baru dikirim ke ' + d.bhName + '.' : ''}); },
    apiConfirmDoc: id => { const d = find(id); if (!d.bhEmail || d.bhEmail.toLowerCase() !== user.email.toLowerCase()) throw new Error('Konfirmasi hanya bisa dilakukan oleh Branch Head yang tercatat di cover (' + (d.bhName || '-') + ').');
      d.conf = Date.now(); d.confBy = user.email; d.rejAt = null; d.rejReason = ''; save(); return api.apiGetDoc(id); },
    apiSetPic: (id, part, nama) => { const d = find(id); mem(d); if (d.status === 'final') throw new Error('Dokumen sudah dikunci.'); d.picSvc = d.picSvc || {}; const v = String(nama || '').trim(); if (v) d.picSvc[part] = v; else delete d.picSvc[part]; save(); return {picSvc: clone(d.picSvc)}; },
    apiRejectDoc: (id, why) => { const d = find(id); if (d.bhEmail.toLowerCase() !== user.email.toLowerCase()) throw new Error('Penolakan hanya bisa dilakukan oleh Branch Head yang tercatat di cover (' + d.bhName + ').'); if (d.conf) throw new Error('Jadwal sudah Anda setujui.');
      if (String(why || '').trim().length < 5) throw new Error('Tulis alasan penolakan atau jadwal yang diusulkan (minimal 5 huruf).'); d.rejReason = String(why).trim(); d.rejAt = Date.now(); save(); return Object.assign(api.apiGetDoc(id), {notice: 'Penolakan terkirim ke tim auditor.'}); },
    apiSaveBA: (id, f) => { const d = find(id); mem(d); const b = baOf(d); if (b.st === 'review' || b.st === 'final') throw new Error('Berita Acara sedang diproses persetujuan.');
      const em = v => { v = String(v || '').trim().toLowerCase(); if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Error('Email "' + v + '" belum benar.'); return v; };
      Object.assign(b, {no: String(f.no || '').trim(), temuan: String(f.temuan || '').trim(), picOps: String(f.picOps || '').trim(), picHse: String(f.picHse || '').trim(), picOpsEmail: em(f.picOpsEmail), picHseEmail: em(f.picHseEmail)}); d.ba = b; save(); return {ba: clone(b)}; },
    apiBAPreview: id => { const d = find(id); mem(d); const b = baOf(d); baCheck(d, b); if (b.st === 'final') throw new Error('Berita Acara sudah disetujui lengkap.'); const lvl = b.st === 'review' ? b.lvl : 1;
      return {to: baTo(d, b, lvl).join(', '), cc: (d.members || []).map(m => m.email), subject: '[Audit SOP] Persetujuan Berita Acara ' + b.no + ' · ' + d.site, html: '<p>Berita Acara <b>' + b.no + '</b> menunggu persetujuan level ' + lvl + '.</p><p><a href="#">Tinjau dan setujui Berita Acara</a></p>'}; },
    apiBASubmit: (id, cc) => { const d = find(id); mem(d); const b = baOf(d); if (b.st === 'review' || b.st === 'final') throw new Error('Berita Acara sudah diajukan.'); baCheck(d, b);
      Object.assign(b, {st: 'review', lvl: 1, ap: {}, rej: null, cc: String(cc || '')}); d.ba = b; save(); return Object.assign(api.apiGetDoc(id), {notice: 'Berita Acara diajukan. Email persetujuan dikirim ke ' + b.picOps + ' dan ' + b.picHse + '.'}); },
    apiBARemind: (id, cc) => { const d = find(id); mem(d); const b = baOf(d); if (b.st !== 'review') throw new Error('Berita Acara tidak sedang menunggu persetujuan.'); return Object.assign(api.apiGetDoc(id), {notice: 'Pengingat dikirim.'}); },
    apiBAWithdraw: id => { const d = find(id); mem(d); const b = baOf(d); if (b.st === 'final') throw new Error('Berita Acara sudah disetujui lengkap dan tidak bisa ditarik.'); Object.assign(b, {st: 'draft', lvl: 1, ap: {}, rej: null}); d.ba = b; save(); return Object.assign(api.apiGetDoc(id), {notice: 'Berita Acara ditarik kembali. Isi bisa diubah.'}); },
    apiBAApprove: id => { const d = find(id), b = baOf(d); if (b.st !== 'review') throw new Error(b.st === 'final' ? 'Berita Acara sudah disetujui lengkap.' : 'Berita Acara ini tidak sedang menunggu persetujuan.');
      const mine = baMine(d, b); if (!mine.length) throw new Error(baWhy(d, b)); const now = Date.now(); mine.forEach(r => { b.ap[r.k] = {nama: baWho(d, b, r.k).nama, email: user.email, at: now}; });
      let notice = 'Persetujuan Anda tercatat.'; if (!BAR.filter(r => r.lvl === b.lvl && !b.ap[r.k]).length){ if (b.lvl < 3){ b.lvl++; notice += ' Permintaan persetujuan diteruskan ke level berikutnya.'; } else { b.st = 'final'; b.finalAt = now; notice = 'Berita Acara disetujui lengkap.'; } }
      d.ba = b; save(); return Object.assign(api.apiGetDoc(id), {notice}); },
    apiBAReject: (id, why) => { const d = find(id), b = baOf(d); if (b.st !== 'review') throw new Error('Berita Acara ini tidak sedang menunggu persetujuan.'); const mine = baMine(d, b); if (!mine.length) throw new Error(baWhy(d, b));
      if (String(why || '').trim().length < 5) throw new Error('Tulis alasan penolakan (minimal 5 huruf).'); Object.assign(b, {st: 'rejected', ap: {}, lvl: 1, rej: {role: mine[0].label, nama: baWho(d, b, mine[0].k).nama, email: user.email, alasan: String(why).trim(), at: Date.now()}}); d.ba = b; save();
      return Object.assign(api.apiGetDoc(id), {notice: 'Penolakan terkirim ke tim auditor.'}); },
    apiPreviewNotif: (f, id) => { const d = id ? find(id) : null, c = f ? cover(f, d) : null, src = f ? Object.assign({no: d ? d.no : 'FRM-OPS-001-' + String(db.next).padStart(4, '0'), site: f.site, date: c.date + (c.end !== c.date ? '/' + c.end : '')}, c.doc) : d;
      const lead = f ? c.lead.nama : d.leadName, mem = f ? c.doc.members : d.members;
      const html = '<p>Yth. ' + src.bhName + ',</p><p>Audit SOP Operasional dijadwalkan di cabang Anda.</p><p><b>No. formulir:</b> ' + src.no + '<br><b>Cabang:</b> ' + src.site + '<br><b>Tanggal audit:</b> ' + src.date + '<br><b>Tim auditor:</b> ' + [lead].concat(mem.map(m => m.nama)).join(', ') + '</p><p><b>SOP yang diaudit dan PIC auditee:</b></p><table>' + (src.sop || []).filter(x => x.ya).map(x => '<tr><td>' + x.no + '</td><td>' + x.judul + '</td><td>' + (x.pic || '-') + '</td></tr>').join('') + '</table><p>Sebagai Branch Head Anda <b>wajib mengonfirmasi</b> notifikasi ini.</p>';
      const ccd = f ? (c.cc.length ? c.cc : [c.lead.email].concat(mem.map(m => m.email))) : (d.cc ? d.cc.split(',') : [d.lead].concat(mem.map(m => m.email)));
      return {to: src.bhEmail, cc: ccd, subject: '[Audit SOP] Mohon konfirmasi jadwal audit ' + src.no + ' · ' + src.site, html}; },
    apiResendConfirm: (id, cc) => { const d = find(id); d.cc = cc || ''; d.rejAt = null; d.rejReason = ''; d.notifAt = Date.now(); save(); return Object.assign(api.apiGetDoc(id), {notice: 'Notifikasi dikirim ulang ke ' + d.bhName + '.'}); },
    apiSave: (id, list) => { const d = find(id); mem(d); if (d.status === 'final') throw new Error('Dokumen ' + d.no + ' sudah dikunci.');
      list.forEach(x => { const r = (db.res[id][x.part] = db.res[id][x.part] || {}); const a = r[x.no] = r[x.no] || {};
        ['d','g','f','a','ph'].forEach(k => { if (k in x) a[k] = x[k]; }); a.t = Date.now(); a.by = user.email; });
      d.upd = Date.now(); save(); return {t: d.upd}; },
    apiUploadPhoto: (id, part, no, full, th) => ({id: 'foto' + Date.now(), url: full, th}),
    apiLock: id => { const d = find(id), t = sum(d), why = [];
      if (t.need) why.push(t.need + ' langkah NC belum ada temuan'); if (t.done < t.total) why.push((t.total - t.done) + ' langkah belum lengkap');
      if (why.length) throw new Error('Belum bisa dikunci: ' + why.join('; ') + '.');
      d.status = 'final'; d.locked = Date.now(); d.lockedBy = user.email; save(); return api.apiGetDoc(id); },
    apiExport: id => { throw new Error('Pratinjau: ekspor ke Drive hanya berjalan di Apps Script.'); }
  };
  // ---- CAPA (meniru Code.gs) ----
  window.__mockUser = user; db.capa = db.capa || [];
  const ncKeys = d => { const ans = db.res[d.id] || {}, out = {}; parts(d).forEach(p => items(d, p).forEach(i => { const a = (ans[p.key] || {})[i.n] || {}; if (a.g === 'NC') out[p.key + '|' + i.n] = a.f || ''; })); return out; };
  const isAud = () => user.peran === 'admin' || user.peran === 'auditor';
  const capaSum = its => { const s = {items: its.length, open: 0, prog: 0, closed: 0, issues: 0, pct: null}; let t = 0;
    its.forEach(c => { c.status === 'Closed' ? s.closed++ : c.status === 'In Progress' ? s.prog++ : s.open++; s.issues += c.refs.length; t += c.pct; });
    if (its.length) s.pct = Math.round(t / its.length * 10) / 10; return s; };
  const capaList = id => { const d = find(id), mine = db.capa.filter(c => c.doc === id).sort((a, b) => a.no - b.no);
    const others = db.docs.filter(x => x.site === d.site && x.id !== id && x.id.indexOf('hist-') !== 0).map(x => { const s = capaSum(db.capa.filter(c => c.doc === x.id)); return {id: x.id, no: x.no, date: x.date, items: s.items, pct: s.pct}; }).filter(o => o.items);
    return {doc: clone(d), items: clone(mine), nc: ncKeys(d), others, user, people: isAud() ? people.filter(x => x.cabang === d.site) : []}; };
  const people = [{nama: 'Budi Santoso', email: 'budi@mkt.test', cabang: 'SRG'}, {nama: 'Sari Dewi', email: 'sari@mkt.test', cabang: 'SUB'}];
  const picOf = t => people.find(x => x.nama.toLowerCase() === String(t || '').trim().toLowerCase() || x.email === String(t || '').trim().toLowerCase());
  Object.assign(api, {
    apiCapaOverview: () => { const out = {}; db.docs.forEach(d => { const its = db.capa.filter(c => c.doc === d.id); if (its.length) out[d.id] = capaSum(its); }); return out; },
    apiCapaList: capaList,
    apiCapaSave: (id, f) => { if (!isAud()) throw new Error('Akun ' + user.email + ' belum terdaftar sebagai auditor.'); const d = find(id), nc = ncKeys(d);
      const refs = (f.refs || []).filter(k => k in nc); if (!refs.length) throw new Error('Pilih minimal satu issue NC untuk rekomendasi ini.'); if (!String(f.rec || '').trim()) throw new Error('Rekomendasi belum diisi.');
      const taken = new Set(db.capa.filter(c => c.doc === id && c.id !== f.id).flatMap(c => c.refs)); if (refs.some(k => taken.has(k))) throw new Error('Ada issue yang sudah masuk rekomendasi lain. Muat ulang halaman lalu coba lagi.');
      let c = f.id && db.capa.find(x => x.id === f.id);
      const pic = picOf(f.owner), old = f.id && db.capa.find(x => x.id === f.id), changed = pic && (!old || old.picEmail !== pic.email); let notice = '';
      if (c) Object.assign(c, {prio: f.prio, owner: pic ? pic.nama : f.owner, picEmail: pic ? pic.email : '', issue: f.issue, rec: f.rec, refs, target: f.target});
      else db.capa.push({id: 'cp' + Date.now().toString(36), doc: id, no: Math.max(0, ...db.capa.filter(x => x.doc === id).map(x => x.no)) + 1, prio: f.prio || 'Medium', owner: f.owner || '', issue: f.issue || '', rec: f.rec, refs,
        start: new Date().toISOString().slice(0, 10), target: f.target || '', end: '', status: 'Open', pct: 0, result: '', comment: '', by: user.email, ab: '', at: null, picEmail: '', notif: null, seen: null, before: [], after: []});
      c = c || db.capa[db.capa.length - 1]; if (!old) { c.owner = pic ? pic.nama : f.owner || ''; c.picEmail = pic ? pic.email : ''; }
      if (!f.owner) notice = ''; else if (!pic) notice = 'PIC "' + f.owner + '" belum terdaftar di sheet PENGGUNA, jadi notifikasi tidak terkirim.'; else if (changed) { c.notif = Date.now(); c.seen = null; notice = 'Notifikasi dikirim ke ' + pic.nama + '.'; }
      save(); return Object.assign(capaList(id), {notice}); },
    apiCapaNotify: (id, cid) => { const c = db.capa.find(x => x.doc === id && x.id === cid); if (!c || !c.picEmail) throw new Error('PIC belum terdaftar di sheet PENGGUNA.'); c.notif = Date.now(); save(); return Object.assign(capaList(id), {notice: 'Notifikasi dikirim ke ' + c.owner + '.'}); },
    apiCapaMine: () => db.capa.filter(c => c.picEmail === user.email && c.status !== 'Closed').map(c => { const d = find(c.doc); return {doc: c.doc, no: d.no, site: d.site, n: c.no, id: c.id, prio: c.prio, issue: c.issue, rec: c.rec, target: c.target, status: c.status, pct: c.pct, isNew: !c.seen}; }),
    apiCapaUpload: (id, cid, slot, name, mime, data, th) => { const c = db.capa.find(x => x.doc === id && x.id === cid); const k = slot === 'sebelum' ? 'before' : 'after';
      if (c[k].length >= 5) throw new Error('Maksimal 5 lampiran per bagian.'); c[k].push({id: 'f' + Date.now(), url: data, name, mime, th: th && th.length < 5000 ? th : '', by: user.email}); save(); return {list: clone(c[k])}; },
    apiCapaFileDel: (id, cid, slot, fid) => { const c = db.capa.find(x => x.doc === id && x.id === cid); const k = slot === 'sebelum' ? 'before' : 'after'; c[k] = c[k].filter(q => q.id !== fid); save(); return {list: clone(c[k])}; },
    apiCapaDelete: (id, cid) => { if (!isAud()) throw new Error('Akun belum terdaftar sebagai auditor.'); db.capa = db.capa.filter(c => !(c.doc === id && c.id === cid)); save(); return capaList(id); },
    apiCapaUpdate: (id, cid, f) => { const d = find(id), cc = db.capa.find(x => x.doc === id && x.id === cid), ok = isAud() || (cc && cc.picEmail === user.email) || (user.peran === 'auditee' && String(user.cabang || '').toUpperCase().split(/[\s,;]+/).includes(d.site));
      if (!ok) throw new Error('Akun ' + user.email + ' belum terdaftar sebagai auditee cabang ' + d.site + '.'); const c = db.capa.find(x => x.doc === id && x.id === cid); if (!c) throw new Error('Rekomendasi tidak ditemukan.');
      let st = ['Open', 'In Progress', 'Closed'].includes(f.status) ? f.status : 'Open', pct = Math.max(0, Math.min(100, Math.round(Number(f.pct) || 0)));
      if (st === 'Closed') pct = 100; else if (st === 'Open') pct = 0; else if (pct <= 0 || pct >= 100) pct = 50;
      Object.assign(c, {status: st, pct, end: st === 'Closed' ? (f.end || new Date().toISOString().slice(0, 10)) : '', result: f.result || '', comment: f.comment || '', ab: user.email, at: Date.now()}); save(); return capaList(id); }
  });
  function runner(ok, fail){ return new Proxy({}, {get: (_, k) => {
    if (k === 'withSuccessHandler') return f => runner(f, fail);
    if (k === 'withFailureHandler') return f => runner(ok, f);
    return (...args) => setTimeout(() => { try { const r = api[k](...clone(args)); ok && ok(r); } catch(e){ fail && fail(e); } }, 350); }}); }
  window.google = {script: {run: runner(), history: {push(){}, setChangeHandler(){}}}};
})();
