"""Subset AR PL KaitiM GB for phones: shizi cards + the shizi / xiezi papers.

iPhone / Android have no system Kaiti, so Kaiti text fell back to a sans face.
Usage: python3 tools/build-card-font.py <gkai00mp.ttf>   (needs fonttools + brotli), then node tools/stamp-assets.js
Source: Debian package fonts-arphic-gkai00mp 2.11. Closest free match to the Mac Kaiti (LXGW WenKai looked too different).
Arphic Public License: keep fonts/ARPHICPL.TXT next to the files and state the change inside them (done below).
Writes:
  fonts/card-kai.woff2, tools/shizi-cards/font-chars.txt   characters on the cards
  fonts/paper-kai-N.woff2, css/kai.css                     the other characters the papers use, in slices (unicode-range),
                                                           so a phone only downloads the slices a paper needs
check-shizi-card.js fails when a character is missing.
"""
import glob, os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont

DATE = '2026-12-24'  # when the subset rules last changed; fixed so rebuilding gives identical files
SLICES = 3
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CARDS = os.path.join(ROOT, 'tools', 'shizi-cards')
# textbook lists first (grade order), then the other lists, words, poems, writing
PAPERS = ['shizi-rj-data', 'shizi-data', 'shizi-ci-data', 'shizi-shi-data', 'shizi-xie-data']
PUNCT = r'\u3000-\u303f\uff00-\uffef\u2014\u2018-\u201d\u2026'
SRC = sys.argv[1]
CMAP = TTFont(SRC).getBestCmap()


def read(*p):
    return open(os.path.join(ROOT, *p), encoding='utf8').read()


def write(name, chars, extra=()):
    missing = [c for c in chars if ord(c) not in CMAP]
    if missing:
        sys.exit('missing in font: ' + ''.join(missing))
    font = TTFont(SRC)
    opt = subset.Options()
    opt.flavor = 'woff2'
    opt.layout_features = []
    opt.hinting = False
    s = subset.Subsetter(opt)
    s.populate(unicodes=set(map(ord, chars)) | set(extra))
    s.subset(font)
    font['name'].setName('Subset to %d characters and converted to WOFF2 on %s for zhihebi.com; under the ARPHIC PUBLIC LICENSE, see fonts/ARPHICPL.TXT' % (len(chars), DATE), 10, 3, 1, 0x409)
    out = os.path.join(ROOT, 'fonts', name)
    subset.save_font(font, out, opt)
    print(name, len(chars), 'chars', os.path.getsize(out), 'bytes')


def ranges(chars):
    out, codes = [], sorted(map(ord, chars))
    i = 0
    while i < len(codes):
        j = i
        while j + 1 < len(codes) and codes[j + 1] == codes[j] + 1:
            j += 1
        out.append('U+%X' % codes[i] if i == j else 'U+%X-%X' % (codes[i], codes[j]))
        i = j + 1
    return ','.join(out)


card = sorted(set(re.findall('[\u3400-\u9fff' + PUNCT + ']', ''.join(open(f, encoding='utf8').read() for f in sorted(glob.glob(os.path.join(CARDS, '*.json')))))))
write('card-kai.woff2', card, range(0x20, 0x7f))
open(os.path.join(CARDS, 'font-chars.txt'), 'w', encoding='utf8').write(''.join(card) + '\n')

have = set(card)
rest = [c for c in dict.fromkeys(''.join(re.findall('[\u3400-\u9fff]', ''.join(read('js', f + '.js') for f in PAPERS)))) if c not in have]
size = -(-len(rest) // SLICES)
faces = [('card-kai.woff2', card)]
for n in range(SLICES):
    part = rest[n * size:(n + 1) * size]
    write('paper-kai-%d.woff2' % (n + 1), part)
    faces.append(('paper-kai-%d.woff2' % (n + 1), part))

css = ['/* 生成的，别手改：tools/build-card-font.py。识字、写字的卷面在手机上用的楷体（手机系统里没有）。',
       ' * 只给触屏设备：页面里的 link 带 media="(hover: none) and (pointer: coarse)"，电脑照旧用系统楷体，不下载字体。',
       ' * 按用到的字分成几份，浏览器只取这张纸要的。自带的要排第一：排在系统名字后面时，iPhone 会显示成黑体 */']
for name, chars in faces:
    css.append('@font-face {\n  font-family: "Paper Kai";\n  src: url("../fonts/%s") format("woff2");\n  font-display: block;\n  unicode-range: %s;\n}' % (name, ranges(chars)))
css.append(':root { --kai-paper: "Paper Kai", "Kaiti SC", "KaiTi", serif; }')
open(os.path.join(ROOT, 'css', 'kai.css'), 'w', encoding='utf8').write('\n'.join(css) + '\n')
