"""视频水印。
python3 watermark.py png                 由 watermark.html 出 watermark.png（1920×1080 透明）
python3 watermark.py apply in.mp4 out.mp4 给已有成片盖水印（旧视频补水印用；音频原样复制，moov 在前）
assemble.py 合成新片时自动盖，不用手动跑。"""
import sys, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
PNG = os.path.join(HERE, 'watermark.png')

def png():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1920, 'height': 1080})
        pg.goto('file://' + os.path.join(HERE, 'watermark.html')); pg.wait_for_timeout(600)
        pg.evaluate('document.fonts.ready')
        pg.screenshot(path=PNG, omit_background=True); b.close()
    print('写好', PNG)

def apply(src, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', PNG, '-filter_complex', '[0:v][1:v]overlay=0:0[v]',
                    '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
                    '-c:a', 'copy', '-movflags', '+faststart', dst], check=True)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['png']: png()
    elif a[:1] == ['apply'] and len(a) == 3: apply(a[1], a[2])
    else: print(__doc__)
