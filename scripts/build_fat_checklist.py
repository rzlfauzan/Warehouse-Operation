#!/usr/bin/env python3
"""Bangun docs/FAT_checklist.html (checklist interaktif, jalan di Chrome laptop) dari docs/FAT_audit_mobile.md.
Hasil centang dan catatan disimpan di localStorage browser. Jalankan ulang bila file .md berubah (centang lama tetap, selama ID uji sama)."""
import html, json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'docs' / 'FAT_audit_mobile.md'
OUT = ROOT / 'docs' / 'FAT_checklist.html'
ID = re.compile(r'^(P\d+|F-\d+)$')


def inline(t):
    t = html.escape(t.strip())
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'`(.+?)`', r'<code>\1</code>', t)
    return t


def cells(line):
    return [c.strip() for c in line.strip().strip('|').split('|')]


out, tests, table = [], [], None
lines = SRC.read_text(encoding='utf-8').split('\n')
i = 0
cleanup = False
while i < len(lines):
    ln = lines[i]
    if ln.startswith('# '):
        title = ln[2:]
    elif ln.startswith('## '):
        cleanup = ln.lower().startswith('## pembersihan')
        out.append(f'<h2>{inline(ln[3:])}</h2>')
    elif ln.startswith('### '):
        out.append(f'<h3>{inline(ln[4:])}</h3>')
    elif ln.startswith('|'):
        rows = []
        while i < len(lines) and lines[i].startswith('|'):
            rows.append(lines[i]); i += 1
        i -= 1
        head, body = cells(rows[0]), [cells(r) for r in rows[2:]]
        if head[0] == 'ID':
            out.append('<div class="tests">')
            for r in body:
                if not ID.match(r[0]):
                    continue
                tests.append(r[0])
                exp = r[2] if len(r) > 2 else ''
                out.append(f'<div class="t" data-id="{r[0]}"><div class="tid">{r[0]}</div><div class="tb"><div class="st">{inline(r[1])}</div>'
                           + (f'<div class="ex"><b>Harapan:</b> {inline(exp)}</div>' if exp else '')
                           + f'<div class="act"><button data-v="L">Lulus</button><button data-v="G">Gagal</button><button data-v="S">Lewati</button>'
                           f'<input class="note" placeholder="Catatan atau yang terjadi" /></div></div></div>')
            out.append('</div>')
        else:
            out.append('<table class="plain"><thead><tr>' + ''.join(f'<th>{inline(h)}</th>' for h in head) + '</tr></thead><tbody>'
                       + ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in body) + '</tbody></table>')
    elif re.match(r'^(- |\d+\. )', ln):
        items = []
        while i < len(lines) and re.match(r'^(- |\d+\. )', lines[i]):
            items.append(re.sub(r'^(- |\d+\. )', '', lines[i])); i += 1
        i -= 1
        if cleanup:
            out.append('<div class="clean">')
            for n, it in enumerate(items):
                cid = f'C{n + 1}'
                out.append(f'<label class="c" data-id="{cid}"><input type="checkbox"> <span>{inline(it)}</span></label>')
                tests.append(cid)
            out.append('</div>')
        else:
            out.append('<ul>' + ''.join(f'<li>{inline(x)}</li>' for x in items) + '</ul>')
    elif ln.strip() and ln.strip() != '---' and not ln.startswith('Cara pakai') or ln.startswith('Cara pakai'):
        if ln.strip():
            out.append(f'<p>{inline(ln)}</p>')
    i += 1

page = '''<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Checklist FAT – Form Audit SOP</title><style>
:root{--ink:#1a1f2b;--mut:#667085;--line:#e4e7ec;--bg:#f4f5f7;--ok:#127a3d;--bad:#b42318;--pri:#1769e0}
*{box-sizing:border-box}body{margin:0;font:15px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:var(--ink);background:var(--bg)}
header{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line);padding:10px 20px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}
header h1{font-size:16px;margin:0 8px 0 0}.bar{flex:1;min-width:160px;height:8px;background:var(--line);border-radius:6px;overflow:hidden;display:flex}
.bar i{display:block;height:100%}.b-ok{background:var(--ok)}.b-bad{background:var(--bad)}.b-skip{background:#98a2b3}
.stat{color:var(--mut);font-size:13px}.stat b{color:var(--ink)}
header button,.chips button{border:1px solid var(--line);background:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit;font-size:13px}
.chips button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
main{max-width:980px;margin:0 auto;padding:16px 20px 80px}
h2{margin:32px 0 6px;font-size:19px}h3{margin:20px 0 6px;font-size:15.5px;color:#344054}p{margin:8px 0;color:#344054}code{background:#eef0f4;padding:1px 5px;border-radius:4px;font-size:.92em}
.t{display:flex;gap:12px;background:#fff;border:1px solid var(--line);border-left:5px solid var(--line);border-radius:10px;padding:12px 14px;margin:8px 0}
.t.L{border-left-color:var(--ok);background:#f4fbf6}.t.G{border-left-color:var(--bad);background:#fff6f5}.t.S{border-left-color:#98a2b3;background:#f8f9fb}
.tid{font-weight:700;font-variant-numeric:tabular-nums;min-width:52px}.tb{flex:1;min-width:0}.st{font-weight:500}.ex{color:var(--mut);font-size:13.5px;margin-top:3px}
.act{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;align-items:center}.act button{border:1px solid var(--line);background:#fff;border-radius:7px;padding:5px 12px;cursor:pointer;font:inherit;font-size:13px}
.t.L [data-v=L]{background:var(--ok);color:#fff;border-color:var(--ok)}.t.G [data-v=G]{background:var(--bad);color:#fff;border-color:var(--bad)}.t.S [data-v=S]{background:#667085;color:#fff;border-color:#667085}
.note{flex:1;min-width:180px;border:1px solid var(--line);border-radius:7px;padding:6px 10px;font:inherit;font-size:13px}
table.plain{border-collapse:collapse;width:100%;background:#fff;margin:8px 0;font-size:13.5px}table.plain th,table.plain td{border:1px solid var(--line);padding:6px 10px;text-align:left}table.plain th{background:#f0f2f5}
.c{display:flex;gap:8px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:6px 0;cursor:pointer}.c input{margin-top:4px}.c.done span{text-decoration:line-through;color:var(--mut)}
.hide{display:none!important}#rep{display:none;position:fixed;inset:0;background:#0007;z-index:9;padding:30px}#rep>div{background:#fff;max-width:760px;margin:0 auto;border-radius:12px;padding:18px;max-height:100%;display:flex;flex-direction:column;gap:10px}
#rep textarea{flex:1;min-height:300px;font:13px/1.45 ui-monospace,Menlo,monospace;border:1px solid var(--line);border-radius:8px;padding:10px}
</style></head><body>
<header><h1>Checklist FAT</h1><div class="bar" id="bar"><i class="b-ok"></i><i class="b-bad"></i><i class="b-skip"></i></div><div class="stat" id="stat"></div>
<span class="chips"><button data-f="all" class="on">Semua</button><button data-f="todo">Belum</button><button data-f="G">Gagal</button></span>
<button id="rp">Laporan kegagalan</button><button id="rs">Reset</button></header>
<main>__BODY__</main>
<div id="rep"><div><b>Laporan kegagalan</b><span class="stat">Salin lalu tempel ke chat Claude.</span><textarea id="rt" readonly></textarea><div><button id="cp">Salin</button> <button id="cl">Tutup</button></div></div></div>
<script>
const K='fat-audit-sop-mobile-v1', IDS=__IDS__;
let S={}; try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
function paint(){
  let L=0,G=0,Sk=0;
  qa('.t').forEach(el=>{const r=S[el.dataset.id]||{};el.classList.remove('L','G','S');if(r.v)el.classList.add(r.v);
    const n=el.querySelector('.note');if(document.activeElement!==n)n.value=r.n||'';
    if(r.v==='L')L++;else if(r.v==='G')G++;else if(r.v==='S')Sk++;});
  qa('.c').forEach(el=>{const r=S[el.dataset.id]||{};el.classList.toggle('done',!!r.v);el.querySelector('input').checked=!!r.v;});
  const T=qa('.t').length,d=L+G+Sk;
  const bars=q('#bar').children;bars[0].style.width=L/T*100+'%';bars[1].style.width=G/T*100+'%';bars[2].style.width=Sk/T*100+'%';
  q('#stat').innerHTML=`<b>${d}/${T}</b> selesai · <span style="color:var(--ok)">${L} lulus</span> · <span style="color:var(--bad)">${G} gagal</span> · ${Sk} lewati`;
  const f=q('.chips .on').dataset.f;
  qa('.t').forEach(el=>{const v=(S[el.dataset.id]||{}).v;el.classList.toggle('hide',(f==='todo'&&v)||(f==='G'&&v!=='G'));});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.act button');if(b){const id=b.closest('.t').dataset.id,r=S[id]=S[id]||{};r.v=r.v===b.dataset.v?'':b.dataset.v;r.t=Date.now();save();paint();return;}
  const c=e.target.closest('.c');if(c&&e.target.tagName==='INPUT'){const r=S[c.dataset.id]=S[c.dataset.id]||{};r.v=e.target.checked?'L':'';save();paint();return;}
  const ch=e.target.closest('.chips button');if(ch){qa('.chips button').forEach(x=>x.classList.toggle('on',x===ch));paint();}
});
document.addEventListener('input',e=>{if(e.target.classList.contains('note')){const id=e.target.closest('.t').dataset.id,r=S[id]=S[id]||{};r.n=e.target.value;save();}});
q('#rs').onclick=()=>{if(confirm('Hapus semua hasil centang dan catatan?')){S={};save();paint();}};
q('#rp').onclick=()=>{const rows=qa('.t').filter(el=>(S[el.dataset.id]||{}).v==='G').map(el=>`${el.dataset.id} | ${el.querySelector('.st').textContent}\\n  Harapan: ${(el.querySelector('.ex')||{textContent:''}).textContent.replace('Harapan: ','')}\\n  Terjadi: ${S[el.dataset.id].n||'(belum dicatat)'}`);
  q('#rt').value=rows.length?`Hasil FAT: ${rows.length} gagal\\n\\n`+rows.join('\\n\\n'):'Tidak ada uji yang gagal.';q('#rep').style.display='block';};
q('#cl').onclick=()=>q('#rep').style.display='none';q('#cp').onclick=()=>{q('#rt').select();document.execCommand('copy');};
paint();
</script></body></html>'''
OUT.write_text(page.replace('__BODY__', '\n'.join(out)).replace('__IDS__', json.dumps(tests)), encoding='utf-8')
print(f'{OUT.relative_to(ROOT)}: {len([t for t in tests if not t.startswith("C")])} uji, {len([t for t in tests if t.startswith("C")])} item pembersihan')
