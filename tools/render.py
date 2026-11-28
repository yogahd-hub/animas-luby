#!/usr/bin/env python3
"""animas-luby · render — HTML -> MP4 (Playwright + ffmpeg), atau lembar cek.
  python tools/render.py projects/<slug>                 # MP4 penuh (pakai out/vo.wav kalau ada)
  python tools/render.py projects/<slug> --cek           # lembar kontak 1 frame per adegan
  python tools/render.py projects/<slug> --fps 24 --scale 0.5 --musik musik.mp3
"""
import argparse, os, subprocess, json, sys
from playwright.sync_api import sync_playwright


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('proj'); ap.add_argument('--cek', action='store_true')
    ap.add_argument('--fps', type=int, default=0); ap.add_argument('--scale', type=float, default=1.0)
    ap.add_argument('--musik'); ap.add_argument('--vol', type=float, default=0.15)
    a = ap.parse_args()
    slug = os.path.basename(os.path.normpath(a.proj)); out = os.path.join(a.proj, 'out')
    html = os.path.abspath(os.path.join(out, slug + '.html'))
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--disable-web-security'])
        pg = b.new_page(viewport={'width': 1080, 'height': 1920})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + html + '?render'); pg.wait_for_function('window.__ready', timeout=60000)
        m = pg.evaluate('window.__meta'); W, H = m['W'], m['H']
        pg.set_viewport_size({'width': W, 'height': H})
        if errs:
            print('ERROR JS:', errs[:3]); sys.exit(1)
        if a.cek:
            from PIL import Image
            ims = []
            for no, s, d in m['scenes']:
                pg.evaluate(f'__seek({s + d * 0.6})'); pg.screenshot(path='/tmp/_c.png')
                ims.append(Image.open('/tmp/_c.png').resize((W // 4, H // 4)))
            cols = 6; rows = -(-len(ims) // cols)
            sheet = Image.new('RGB', (cols * W // 4, rows * H // 4), '#111')
            for i, im in enumerate(ims):
                sheet.paste(im, ((i % cols) * W // 4, (i // cols) * H // 4))
            sheet.save(os.path.join(out, 'cek.jpg'), quality=82); print('cek:', os.path.join(out, 'cek.jpg')); b.close(); return
        fps = a.fps or m['FPS']; n = int(m['duration'] * fps)
        w2, h2 = int(W * a.scale) // 2 * 2, int(H * a.scale) // 2 * 2
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-i', '-',
                               '-vf', f'scale={w2}:{h2}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '/tmp/_v.mp4'], stdin=subprocess.PIPE)
        for i in range(n):
            pg.evaluate(f'__seek({i / fps})')
            ff.stdin.write(pg.screenshot(type='jpeg', quality=90))
            if i % (fps * 10) == 0:
                print(f'{i}/{n}', flush=True)
        ff.stdin.close(); ff.wait(); b.close()
    mp4 = os.path.join(out, slug + '.mp4'); vo = os.path.join(out, 'vo.wav')
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/_v.mp4']
    if os.path.exists(vo):
        cmd += ['-i', vo]
        if a.musik:
            cmd += ['-stream_loop', '-1', '-i', a.musik, '-filter_complex',
                    f'[2:a]volume={a.vol}[m];[m][1:a]sidechaincompress=threshold=0.03:ratio=8[d];[1:a][d]amix=inputs=2:duration=first[o]', '-map', '0:v', '-map', '[o]']
        else:
            cmd += ['-map', '0:v', '-map', '1:a']
        cmd += ['-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest']
    else:
        cmd += ['-c', 'copy']
    subprocess.run(cmd + [mp4], check=True); print('selesai:', mp4)


if __name__ == '__main__':
    main()
