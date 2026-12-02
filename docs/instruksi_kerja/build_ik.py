#!/usr/bin/env python3
"""Bangun Instruksi Kerja dari IK_Gudang_Inbound_PutAway_Picking_Outbound.md:
- .docx (Word, A4, Arial, tabel bergaris, nomor halaman) untuk diunduh
- .html sederhana untuk diunggah ke Google Drive dan dikonversi menjadi Google Docs
Butuh: pandoc, python-docx. Jalankan: python3 build_ik.py"""
import re, subprocess, pathlib
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

H = pathlib.Path(__file__).resolve().parent
SRC = H / 'IK_Gudang_Inbound_PutAway_Picking_Outbound.md'
DOCX = H / 'IK_Gudang_Inbound_PutAway_Picking_Outbound.docx'
HTML = H / 'IK_Gudang_Inbound_PutAway_Picking_Outbound.html'
NAVY = RGBColor(0x1B, 0x3A, 0x57)

subprocess.run(['pandoc', str(SRC), '-o', str(DOCX)], check=True)
d = Document(str(DOCX))
for s in d.sections:
    s.page_height, s.page_width = Cm(29.7), Cm(21.0)
    s.left_margin = s.right_margin = Cm(2.0); s.top_margin = s.bottom_margin = Cm(2.0)
    # footer: nama dokumen + nomor halaman (field)
    p = s.footer.paragraphs[0]; p.text = 'Instruksi Kerja Gudang · halaman '
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = p.add_run()
    for tag, txt in (('begin', None), (None, 'PAGE'), ('end', None)):
        if tag:
            f = OxmlElement('w:fldChar'); f.set(qn('w:fldCharType'), tag); r._r.append(f)
        else:
            t = OxmlElement('w:instrText'); t.set(qn('xml:space'), 'preserve'); t.text = txt; r._r.append(t)
    for run in p.runs: run.font.size = Pt(8); run.font.name = 'Arial'
for name in ('Normal', 'Body Text', 'First Paragraph', 'Compact'):
    try:
        st = d.styles[name]; st.font.name = 'Arial'; st.font.size = Pt(10.5)
        st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Arial')
    except KeyError:
        pass
for name, size in (('Title', 20), ('Subtitle', 12), ('Heading 1', 14), ('Date', 10)):
    try:
        st = d.styles[name]; st.font.name = 'Arial'; st.font.size = Pt(size); st.font.color.rgb = NAVY
        st.font.bold = name in ('Title', 'Heading 1')
        for c in st.element.iter(qn('w:color')):
            for k in ('w:themeColor', 'w:themeShade', 'w:themeTint'):
                c.attrib.pop(qn(k), None)
        st.element.rPr.rFonts.attrib.pop(qn('w:asciiTheme'), None); st.element.rPr.rFonts.attrib.pop(qn('w:hAnsiTheme'), None)
        st.element.rPr.rFonts.set(qn('w:ascii'), 'Arial'); st.element.rPr.rFonts.set(qn('w:hAnsi'), 'Arial')
        if name == 'Heading 1':
            st.paragraph_format.keep_with_next = True; st.paragraph_format.space_before = Pt(14)
    except KeyError:
        pass
def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr(); sh = OxmlElement('w:shd')
    sh.set(qn('w:val'), 'clear'); sh.set(qn('w:color'), 'auto'); sh.set(qn('w:fill'), hexcolor); tcPr.append(sh)
for t in d.tables:
    tblPr = t._tbl.tblPr; b = OxmlElement('w:tblBorders')
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        e = OxmlElement(f'w:{edge}'); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), '4'); e.set(qn('w:color'), 'BFBFBF'); b.append(e)
    tblPr.append(b)
    for c in t.rows[0].cells:
        shade(c, 'F3F2ED')
        for p in c.paragraphs:
            for r in p.runs: r.font.bold = True
    for row in t.rows:
        trPr = row._tr.get_or_add_trPr(); cs = OxmlElement('w:cantSplit'); trPr.append(cs)
        for c in row.cells:
            for p in c.paragraphs:
                for r in p.runs: r.font.size = Pt(9.5); r.font.name = 'Arial'
d.save(str(DOCX))

# HTML untuk Google Docs: tag dasar + tabel bergaris
html = subprocess.run(['pandoc', str(SRC), '-t', 'html', '--wrap=none'], check=True, capture_output=True, text=True).stdout
html = html.replace('<table>', '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%">')
html = re.sub(r'<th([^>]*)>', r'<th\1 style="background:#F3F2ED;text-align:left">', html)
meta = SRC.read_text().split('---')[1]
title = re.search(r'title: "(.*)"', meta).group(1); sub = re.search(r'subtitle: "(.*)"', meta).group(1); date = re.search(r'date: "(.*)"', meta).group(1)
HTML.write_text(f'<html><head><meta charset="utf-8"><title>{title}</title></head><body style="font-family:Arial">'
                f'<h1 style="color:#1B3A57">{title}</h1><p>{sub} · {date}</p>{html}</body></html>')
print(DOCX.name, DOCX.stat().st_size, HTML.name, HTML.stat().st_size)
