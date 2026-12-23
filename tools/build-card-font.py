"""Subset AR PL KaitiM GB to the characters used on the shizi cards.

iPhone / Android have no system Kaiti, so the cards fell back to another face.
Usage: python3 tools/build-card-font.py <gkai00mp.ttf>   (needs fonttools + brotli)
Source: Debian package fonts-arphic-gkai00mp 2.11. Closest free match to the Mac Kaiti (LXGW WenKai looked too different).
Arphic Public License: keep fonts/ARPHICPL.TXT next to the file and state the change inside it (done below).
Writes fonts/card-kai.woff2 and tools/shizi-cards/font-chars.txt (check-shizi-card.js compares against it).
"""
import datetime, glob, os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CARDS = os.path.join(ROOT, 'tools', 'shizi-cards')

text = ''.join(open(f, encoding='utf8').read() for f in sorted(glob.glob(os.path.join(CARDS, '*.json'))))
chars = sorted(set(re.findall(r'[\u3400-\u9fff\u3000-\u303f\uff00-\uffef\u2014\u2018-\u201d\u2026]', text)))
keep = set(map(ord, chars)) | set(range(0x20, 0x7f))

font = TTFont(sys.argv[1])
missing = [c for c in chars if ord(c) not in font.getBestCmap()]
if missing:
    sys.exit('missing in font: ' + ''.join(missing))
opt = subset.Options()
opt.flavor = 'woff2'
opt.layout_features = []
opt.hinting = False
s = subset.Subsetter(opt)
s.populate(unicodes=keep)
s.subset(font)
font['name'].setName('Subset to %d characters and converted to WOFF2 on %s for zhihebi.com; under the ARPHIC PUBLIC LICENSE, see fonts/ARPHICPL.TXT' % (len(chars), datetime.date.today()), 10, 3, 1, 0x409)
out = os.path.join(ROOT, 'fonts', 'card-kai.woff2')
subset.save_font(font, out, opt)
open(os.path.join(CARDS, 'font-chars.txt'), 'w', encoding='utf8').write(''.join(chars) + '\n')
print(len(chars), 'chars', os.path.getsize(out), 'bytes')
