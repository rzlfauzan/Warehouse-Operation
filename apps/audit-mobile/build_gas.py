"""Bangun file Apps Script dari data repo.
- gas/Data.html : master langkah + hasil audit Agustus–September 2026 (dari data/audit_dataset_v3.json)
- dist/audit_mobile_mockup.html : pratinjau dengan server tiruan (preview_mock.js)
Jalankan: python3 apps/audit-mobile/build_gas.py"""
import json, pathlib, re
H = pathlib.Path(__file__).resolve().parent; R = H.parents[1]
d = json.loads((R/'data/audit_dataset_v3.json').read_text())
AB = {'COMPLY':'C','NON-COMPLY':'NC','N/A':'NA','PENDING':'P'}
ab = lambda v: AB.get(v) if isinstance(v, str) else None

# ---------- Data.html ----------
OFF = json.loads((R/'data/audit_official_summary.json').read_text())  # nilai resmi dari sheet SUMMARY tiap file audit
CATS = json.loads((R/'data/audit_official_cats.json').read_text())  # sheet CATEGORY SUMMARY tiap file audit
COVER = json.loads((R/'data/audit_cover_ref.json').read_text())  # sheet COVER tiap file audit: acuan isian cover dan indeks SOP audit berikutnya
for k, v in CATS.items():
    if OFF.get(k) is not None: OFF[k]['cats'] = v
sites = [{k:s[k] for k in ('code','name','audit_no','date','sheets','template')}
         | {'units': s.get('units', {}), 'lead': s.get('lead_auditor', ''), 'official': OFF.get(s['code']), 'cover': COVER.get(s['code'])} for s in d['sites']]
sheets = []
for s in d['sheets']:
    secs = [{'id':x['id'],'name':x['name'],'sop':x['sop'],
             'opt': (s['sheet']=='CY' and s['template']=='JKT_TEMPLATE') or (s['sheet'],x['id'])==('TRUCKING','T2')} for x in s['sections']]
    items = []
    for i in s['items']:
        st = i['status']
        if isinstance(st, dict):  # Jakarta per lokasi: DC (Semper, Marcen; DOKUMEN = status dokumen), Area Terbatas (Tj. Priok, Semper, Marcen)
            fu = i.get('finding_units') or {}
            prev = {u.lower(): {'g':ab(st.get(u)),'d':ab(st.get('DOKUMEN')),'f':fu.get(u) or i.get('finding_'+u.lower(),'') or i.get('finding',''),
                                'aa':i.get('actor_actual','')} for u in st if u != 'DOKUMEN'}
        else:
            prev = {'g':ab(st),'d':ab(i.get('doc_status')),'f':i.get('finding',''),'aa':i.get('actor_actual','')}
        items.append({'n':i['no'],'s':i['section'],'k':i['category'],'c':i['criterion'],'a':i['actor'],'r':i['sop_ref'],'p':prev})
    sheets.append({'site':s['site'],'sheet':s['sheet'],'template':s['template'],'sections':secs,'items':items})
# ---- layanan tambahan: Multimode, Jembatan Timbang (Medan), Sistem Monitoring (dibangun scripts/make_extra_sheets.py) ----
X = json.loads((R/'data/audit_extra_v1.json').read_text())
BLANK = {'g':None,'d':None,'f':'','aa':''}
def add_sheet(site, code, tpl, secs, items, results=None):
    its = []
    for k, i in enumerate(items):
        r = (results or [None]*len(items))[k]
        p = {'g': r['g'], 'd': r['d'], 'f': r['f'], 'aa': ''} if r else dict(BLANK)
        its.append({'n':i['n'],'s':i['s'],'k':i['k'],'c':i['c'],'a':i['a'],'r':i['r'],'p':p})
    used = {i['s'] for i in its}
    sheets.append({'site':site,'sheet':code,'template':tpl,'sections':[s for s in secs if s['id'] in used],'items':its})
for s in sites:
    code, tpl = s['code'], s['template']
    add_sheet(code, 'MULTIMODE', tpl, X['multimode']['sections'], X['multimode']['items'], X['multimode']['results'][code]); s['sheets'] = s['sheets'] + ['MULTIMODE']
    if code in X['timbang']['results']:
        add_sheet(code, 'TIMBANG', tpl, X['timbang']['sections'], X['timbang']['items'], X['timbang']['results'][code]); s['sheets'] = s['sheets'] + ['TIMBANG']
    if code in X['monitoring']['items']:
        add_sheet(code, 'MONITORING', tpl, X['monitoring']['sections'], X['monitoring']['items'][code]); s['sheets'] = s['sheets'] + ['MONITORING']
payload = json.dumps({'lead': d['meta'].get('lead_auditor',''), 'sites':sites, 'sheets':sheets},
                     ensure_ascii=False, separators=(',',':')).replace('</','<\\/')
data_html = ('<script>\n/* Dibangun otomatis oleh apps/audit-mobile/build_gas.py — jangan diedit manual. */\n'
             'const DATA = ' + payload + ';\n</script>\n')
(H/'gas/Data.html').write_text(data_html)

# ---------- pratinjau form audit ----------
idx = (H/'gas/Index.html').read_text()
app = (H/'gas/App.html').read_text()
mock = '<script>\n' + (H/'preview_mock.js').read_text() + '</script>\n'
body = (idx.replace("<?!= include('Data') ?>", data_html + mock).replace("<?!= include('App') ?>", app).replace("<?!= boot ?>", "{}")
           )
head2 = re.search(r'<head>(.*?)</head>', body, re.S).group(1)
head2 = head2.replace('<base target="_top">\n', '').replace('<meta charset="utf-8">\n', '')
main = re.search(r'<body>(.*?)</body>', body, re.S).group(1)
banner = '<div style="background:#EEF0FF;color:#3B33D6;font-size:12px;padding:6px 16px;text-align:center">Pratinjau: server tiruan, isian hanya di browser ini.</div>\n'
prev = ('<!DOCTYPE html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n<title>MKT Audit SOP Mobile</title>\n'
        '<meta name="claude:search" content="Form audit SOP gudang untuk HP: auditor membuat dokumen audit per kunjungan cabang, membuka layanan, lalu memilih Comply, Non Comply atau N/A di tiap langkah dengan temuan dan foto. Tampilannya terang dengan kartu putih melayang, sidebar di layar lebar, bilah navigasi berbentuk pil di bawah, dan aksen biru-ungu. Mirip aplikasi checklist inspeksi lapangan. Data di pratinjau ini contoh dan hanya tersimpan di browser.">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        + head2 + '\n</head>\n<body>\n' + banner + main + '\n</body>\n</html>\n')
assert '<?' not in prev
(R/'dist/audit_mobile_mockup.html').write_text(prev)
print('Data.html', len(data_html)//1024, 'KB; pratinjau', len(prev)//1024, 'KB')
