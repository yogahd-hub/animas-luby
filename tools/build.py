#!/usr/bin/env python3
"""animas-luby · build — storyboard.json (+ VO) -> HTML animasi.
Pakai:  python tools/build.py projects/<slug>
Hasil:  projects/<slug>/out/<slug>.html  (+ vo.wav gabungan, <slug>.srt)
"""
import json, os, re, subprocess, sys, base64, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIBS = ['core', 'tokoh', 'properti', 'latar', 'efek', 'horor', 'teks', 'gerak', 'adegan']
GSAP = ['gsap', 'SplitText', 'CustomEase', 'CustomWiggle', 'DrawSVGPlugin', 'MotionPathPlugin', 'ScrambleTextPlugin']
RASIO = {'9:16': (1080, 1920), '16:9': (1920, 1080), '1:1': (1080, 1080), '4:5': (1080, 1350)}


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def durasi(f):
    r = sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])
    return float(r.stdout.strip())


def segmen_bicara(f, db=-35, minsil=0.25):
    """Segmen bicara dari ffmpeg silencedetect."""
    r = sh(['ffmpeg', '-i', f, '-af', f'silencedetect=n={db}dB:d={minsil}', '-f', 'null', '-'])
    d = durasi(f)
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r.stderr)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r.stderr)]
    segs, cur = [], 0.0
    for a, b in zip(st, en + [d] * (len(st) - len(en))):
        if a - cur > 0.12:
            segs.append([round(cur, 2), round(a, 2)])
        cur = b
    if d - cur > 0.12:
        segs.append([round(cur, 2), round(d, 2)])
    return segs, d


def gabung_audio(files, out, jeda=0.6):
    if len(files) == 1:
        sh(['ffmpeg', '-y', '-i', files[0], '-ar', '44100', '-ac', '1', out])
        return
    inp, flt = [], ''
    for i, f in enumerate(files):
        inp += ['-i', f]
        flt += f'[{i}:a]aresample=44100,aformat=channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur={jeda if i < len(files)-1 else 0}[a{i}];'
    flt += ''.join(f'[a{i}]' for i in range(len(files))) + f'concat=n={len(files)}:v=0:a=1[o]'
    sh(['ffmpeg', '-y', *inp, '-filter_complex', flt, '-map', '[o]', out])


def timing(adegan, segs, total):
    kata = [len(a.get('vo', '').split()) or 1 for a in adegan]
    if not segs:  # perkiraan tanpa audio
        T, t = [], 0.0
        for i, k in enumerate(kata):
            d = max(2.5, k / 2.4 + 0.4)
            T.append({'no': i + 1, 'start': round(t, 2), 'dur': round(d, 2)})
            t += d
        return T, [[x['start'], x['start'] + x['dur'] - 0.4] for x in T]
    gaps = [(segs[i][1] + segs[i + 1][0]) / 2 for i in range(len(segs) - 1)]
    end, tot, acc, cuts = segs[-1][1], sum(kata), 0, []
    for k in kata[:-1]:
        acc += k
        tgt = acc / tot * end
        cand = [g for g in gaps if g not in cuts and (not cuts or g > cuts[-1])]
        g = min(cand, key=lambda g: abs(g - tgt)) if cand else tgt
        cuts.append(g)
    b = [0] + cuts + [total]
    return [{'no': i + 1, 'start': round(b[i], 2), 'dur': round(b[i + 1] - b[i], 2)} for i in range(len(adegan))], None


def caption(adegan, T, segs, maks=5):
    caps = []
    for i, a in enumerate(adegan):
        ws = a.get('sub', a.get('vo', '')).split()
        if not ws:
            continue
        hl = set(w.lower().strip('.,!?') for w in a.get('hl', []))
        s0, s1 = T[i]['start'], T[i]['start'] + T[i]['dur']
        ss = [[max(x, s0), min(y, s1)] for x, y in (segs or [[s0 + .1, s1 - .4]]) if y > s0 and x < s1 and min(y, s1) - max(x, s0) > 0.15] or [[s0, s1 - .3]]
        tot, k = sum(y - x for x, y in ss), 0
        for j, (x, y) in enumerate(ss):
            n = len(ws) - k if j == len(ss) - 1 else max(1, round((y - x) / tot * len(ws)))
            n = min(n, len(ws) - k - (len(ss) - 1 - j))
            ch = ws[k:k + n]; k += n
            if not ch:
                continue
            parts = max(1, -(-len(ch) // maks))
            for q in range(parts):
                c = ch[q * len(ch) // parts:(q + 1) * len(ch) // parts]
                txt = ' '.join(c)
                html = ' '.join(f'<b>{w}</b>' if w.lower().strip('.,!?') in hl else w for w in c)
                caps.append({'a': round(x + (y - x) * q / parts, 2), 'b': round(x + (y - x) * (q + 1) / parts + (.2 if q == parts - 1 else 0), 2), 'text': txt, 'html': html})
    return caps


def srt(caps, f):
    def ts(x):
        return f'{int(x//3600):02d}:{int(x%3600//60):02d}:{int(x%60):02d},{int(x*1000%1000):03d}'
    with open(f, 'w') as o:
        for i, c in enumerate(caps, 1):
            o.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c['text']}\n\n")


def main(pdir):
    sb = json.load(open(os.path.join(pdir, 'storyboard.json')))
    slug = os.path.basename(os.path.normpath(pdir))
    out = os.path.join(pdir, 'out'); os.makedirs(out, exist_ok=True)
    W, H = RASIO.get(sb.get('rasio', '9:16'), (1080, 1920))
    aud = [os.path.join(pdir, a) for a in sb.get('audio', []) if os.path.exists(os.path.join(pdir, a))]
    segs, total, vo = None, 0, None
    if aud:
        vo = os.path.join(out, 'vo.wav'); gabung_audio(aud, vo)
        segs, total = segmen_bicara(vo)
    A = sb['adegan']
    T, _ = timing(A, segs, total)
    caps = caption(A, T, segs) if sb.get('caption', True) else []
    srt(caps, os.path.join(out, slug + '.srt'))
    # gambar latar (opsional): embed base64
    gam = {}
    for f in glob.glob(os.path.join(pdir, 'gambar', '*')):
        ext = f.rsplit('.', 1)[-1].lower()
        if ext in ('jpg', 'jpeg', 'png', 'webp'):
            gam[os.path.basename(f)] = f'data:image/{"jpeg" if ext=="jpg" else ext};base64,' + base64.b64encode(open(f, 'rb').read()).decode()
    G = {'tema': sb.get('tema', 'malam'), 'gaya': sb.get('gaya', {}), 'tokoh': sb.get('tokoh', {}), 'gambar': gam}
    gd = os.path.join(ROOT, 'node_modules', 'gsap', 'dist')
    if not os.path.isdir(gd):
        subprocess.run(['npm', 'install', '--silent'], cwd=ROOT)
    lib = ''.join(open(os.path.join(gd, n + '.min.js')).read() + '\n' for n in GSAP if os.path.exists(os.path.join(gd, n + '.min.js')))
    lib += '\n'.join(open(os.path.join(ROOT, 'lib', n + '.js')).read() for n in LIBS)
    extra = ''.join(open(f).read() + '\n' for f in sorted(glob.glob(os.path.join(pdir, '*.js'))))  # kode adegan kustom (opsional)
    scenes = 'const G=' + json.dumps(G, ensure_ascii=False) + ';\n' + extra
    for i, a in enumerate(A, 1):
        if not a.get('kustom'):
            scenes += f'ADEGAN({i},{json.dumps(a, ensure_ascii=False)},G);\n'
    cfg = {'W': W, 'H': H, 'FPS': sb.get('fps', 30), 'capY': int(H * .76), 'capSize': 54 if W < H else 46}
    t = open(os.path.join(ROOT, 'engine', 'template.html')).read()
    t = (t.replace('{{JUDUL}}', sb.get('judul', slug)).replace('{{AUDIO}}', 'src="vo.wav"' if vo else '')
         .replace('/*CFG*/{W:1080,H:1920,FPS:30,capY:1460,capSize:54}', json.dumps(cfg))
         .replace('/*T*/[]', json.dumps(T)).replace('/*CAPTIONS*/[]', json.dumps(caps, ensure_ascii=False))
         .replace('/*LIB*/', lib).replace('/*SCENES*/', scenes))
    html = os.path.join(out, slug + '.html')
    open(html, 'w').write(t)
    print(f'OK {html}  adegan={len(A)}  durasi={T[-1]["start"]+T[-1]["dur"]:.1f}s  caption={len(caps)}  audio={"ya" if vo else "tidak (perkiraan)"}')


if __name__ == '__main__':
    main(sys.argv[1])
