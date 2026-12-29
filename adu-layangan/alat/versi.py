# python3 alat/versi.py : WAJIB sebelum memasang. Memberi nomor versi pada semua js dan css di index.html,
# supaya browser tidak mencampur halaman baru dengan berkas lama yang masih tersimpan (GitHub Pages: 10 menit).
# python3 alat/versi.py cek : gagal bila nomor versi belum diperbarui.
import hashlib, json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent
B = sorted([*R.glob('js/*.js'), R / 'pustaka/three.min.js', R / 'gaya.css'])
v = hashlib.sha256(b''.join(b.read_bytes() for b in B)).hexdigest()[:8]
peta = json.dumps({'imports': {f'./{b.relative_to(R)}': f'./{b.relative_to(R)}?v={v}' for b in B if b.suffix == '.js'}}, separators=(',', ':'))
p = R / 'index.html'; lama = s = p.read_text()
s = re.sub(r'<script type="importmap">.*?</script>\n?', '', s)
s = re.sub(r'(gaya\.css|pustaka/three\.min\.js|js/main\.js)(\?v=\w+)?"', rf'\1?v={v}"', s)
s = s.replace('<link rel="stylesheet"', f'<script type="importmap">{peta}</script>\n<link rel="stylesheet"', 1)
if 'cek' in sys.argv: sys.exit(0 if s == lama else 'Nomor versi belum diperbarui: jalankan python3 alat/versi.py')
p.write_text(s); print('versi', v)
