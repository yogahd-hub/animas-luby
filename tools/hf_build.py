#!/usr/bin/env python3
"""animas-luby -> proyek HyperFrames.
Pakai: python tools/hf_build.py projects/<slug>
Hasil: hyperframes/<slug>/ (index.html, compositions/, assets/) siap `npx hyperframes render`.
"""
import json, os, sys, shutil, html as H
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B

ROOT = B.ROOT
LIBS = B.LIBS + ['hf']


def main(pdir):
    sb = json.load(open(os.path.join(pdir, 'storyboard.json')))
    slug = os.path.basename(os.path.normpath(pdir))
    out = os.path.join(ROOT, 'hyperframes', slug)
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(os.path.join(out, 'compositions')); os.makedirs(os.path.join(out, 'assets'))
    W, H_ = B.RASIO.get(sb.get('rasio', '9:16'), (1080, 1920))
    aud = [os.path.join(pdir, a) for a in sb.get('audio', []) if os.path.exists(os.path.join(pdir, a))]
    segs, total, vo = None, 0, None
    if aud:
        vo = os.path.join(out, 'assets', 'vo.wav'); B.gabung_audio(aud, vo); segs, total = B.segmen_bicara(vo)
    A = sb['adegan']; T, _ = B.timing(A, segs, total)
    total = round(T[-1]['start'] + T[-1]['dur'], 2)
    caps = B.caption(A, T, segs) if sb.get('caption', True) else []
    # aset JS: gsap + plugin + perpustakaan
    gd = os.path.join(ROOT, 'node_modules', 'gsap', 'dist')
    if not os.path.isdir(gd):
        B.subprocess.run(['npm', 'install', '--silent'], cwd=ROOT)
    for n in B.GSAP:
        shutil.copy(os.path.join(gd, n + '.min.js'), os.path.join(out, 'assets', n + '.min.js'))
    open(os.path.join(out, 'assets', 'animas-luby.js'), 'w').write(
        f'window.CFG={{W:{W},H:{H_},FPS:{sb.get("fps",30)}}};\n' + '\n'.join(open(os.path.join(ROOT, 'lib', n + '.js')).read() for n in LIBS))
    G = {'tema': sb.get('tema', 'malam'), 'gaya': sb.get('gaya', {}), 'tokoh': sb.get('tokoh', {}), 'gambar': {}}
    gdir = os.path.join(pdir, 'gambar')
    if os.path.isdir(gdir):
        shutil.copytree(gdir, os.path.join(out, 'assets', 'gambar'))
        G['gambar'] = {f: 'assets/gambar/' + f for f in os.listdir(gdir)}
    open(os.path.join(out, 'assets', 'global.js'), 'w').write('window.G_ANIMAS=' + json.dumps(G, ensure_ascii=False) + ';\n')
    # komposisi per adegan
    hosts = []
    for i, (a, t) in enumerate(zip(A, T), 1):
        sid = f's{i:02d}'; dur = t['dur'] + (0.3 if i < len(A) else 0)
        comp = f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #000; }}
    #{sid}-stage {{ position: absolute; inset: 0; overflow: hidden; }}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="{W}" data-height="{H_}" data-layout-allow-overflow data-layout-allow-overlap>
    <div id="{sid}-stage" data-layout-ignore></div>
  </div>
  <script>
    (function () {{
      const DEF = {json.dumps(a, ensure_ascii=False)};
      const DUR = {dur:.2f};
      const upd = ANIMAS.adegan(document.getElementById("{sid}-stage"), DEF, window.G_ANIMAS, DUR);
      const p = {{ t: 0 }};
      const tl = gsap.timeline({{ paused: true }});
      tl.fromTo(p, {{ t: 0 }}, {{ t: DUR, duration: DUR, ease: "none", onUpdate: () => upd(p.t) }}, 0);
      upd(0);
      window.__timelines["{sid}"] = tl;
    }})();
  </script>
</template>
'''
        open(os.path.join(out, 'compositions', sid + '.html'), 'w').write(comp)
        hosts.append(f'''      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{t['start']:.2f}" data-duration="{dur:.2f}" data-track-index="{i % 2}" data-track-kind="graphics" data-width="{W}" data-height="{H_}" style="z-index:{i}"></div>''')
    # subtitle (overlay HyperFrames)
    capdivs = '\n'.join(f'''    <div id="cap-{k}" class="clip cap" data-start="{c['a']:.2f}" data-duration="{max(.3, c['b']-c['a']):.2f}" data-track-index="0"><span id="cap-{k}-t">{c.get('html') or H.escape(c['text'])}</span></div>''' for k, c in enumerate(caps))
    capfx = ''.join(f'tl.fromTo("#cap-{k}-t",{{y:24,opacity:0,scale:.94}},{{y:0,opacity:1,scale:1,duration:.22,ease:"back.out(2)"}},{c["a"]:.2f});' for k, c in enumerate(caps))
    open(os.path.join(out, 'compositions', 'captions.html'), 'w').write(f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 90px; right: 90px; top: {int(H_*.74)}px; text-align: center; }}
    .cap span {{ display: inline-block; background: rgba(12,16,32,.82); color: #fff; font: 800 54px/1.25 Montserrat, sans-serif; padding: 14px 26px; border-radius: 18px; }}
    .cap b {{ color: #ffd23f; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="{W}" data-height="{H_}" data-layout-allow-caption-zone>
{capdivs}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {capfx}
    window.__timelines["captions"] = tl;
  </script>
</template>
''')
    audio = f'\n      <audio id="vo" class="clip" src="assets/vo.wav" data-start="0" data-duration="{total:.2f}" data-track-index="3" data-volume="1"></audio>' if vo else ''
    scripts = '\n'.join(f'    <script src="assets/{n}.min.js"></script>' for n in B.GSAP)
    open(os.path.join(out, 'index.html'), 'w').write(f'''<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H_}" />
{scripts}
    <script src="assets/global.js"></script>
    <script src="assets/animas-luby.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H_}px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{total:.2f}" data-width="{W}" data-height="{H_}">
{chr(10).join(hosts)}
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{total:.2f}" data-track-index="2" data-track-kind="captions" data-width="{W}" data-height="{H_}" style="z-index:100"></div>{audio}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
''')
    open(os.path.join(out, 'package.json'), 'w').write(json.dumps({'name': slug, 'private': True, 'type': 'module', 'scripts': {'check': 'npx --yes hyperframes@0.9.104 check', 'render': 'npx --yes hyperframes@0.9.104 render'}}, indent=2))
    print(f'OK hyperframes/{slug}  adegan={len(A)}  durasi={total}s  caption={len(caps)}')


if __name__ == '__main__':
    main(sys.argv[1])
