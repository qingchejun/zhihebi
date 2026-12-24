# 一期视频从分镜到成片的一键命令（2026-12-04）。在工作文件夹里跑（new.sh 准备好的）：
#
#   python3 make.py check     导出 beats.json → 字幕宽度 → 多音字 → 关键词锚点（lint.py）→ 按字数估时长 → 版面自检
#   python3 make.py duyin [场景号…]    多音字清单，配音前逐句看
#   python3 make.py preview   按估算（有配音就按真实）时长，每个场景念完时出一帧，拼成 prev/grid-*.png 逐场看
#   python3 make.py keys [场景号…]     每句念完时各出一帧（配音后再跑），拼成 prev/keys-*.png：看倒计时那几秒题目条件全不全、选项有没有露答案
#   python3 make.py tts       配音（tts.py，先过多音字拦截）→ 真实时长 → 版面自检
#   python3 make.py render [场景号…]   渲染（默认全部），两路并行；只重渲改过的场景就列出场景号
#   python3 make.py final     音效 → 合成 final.mp4 → 响度 → 每 6 秒抽一帧拼 prev/contact.png → 封面 cover.jpg
#                             合成前核对每场画面时长、配音有没有叠在一起，对不上就停
#   python3 make.py all       tts + render + final
#
# 云端配音要代理证书：脚本会自动带上 SSL_CERT_FILE=/root/.ccr/ca-bundle.crt（存在的话）。
import json, os, subprocess, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
SUB_MAX = 24  # 字幕一行最多 24 个汉字宽（ASCII 算半个），再宽会挨着右下角水印


def sh(cmd, **kw):
    print('$', cmd if isinstance(cmd, str) else ' '.join(cmd))
    return subprocess.run(cmd, shell=isinstance(cmd, str), check=True, **kw)


def env():
    e = dict(os.environ)
    if os.path.exists('/root/.ccr/ca-bundle.crt'):
        e.setdefault('SSL_CERT_FILE', '/root/.ccr/ca-bundle.crt')
    return e


def beats():
    sh(['node', '-e', "const S=require('./scenes.js');require('fs').writeFileSync('beats.json',JSON.stringify(S.map(s=>s.beats)))"])
    B = json.load(open('beats.json'))
    n = sum(len(s) for s in B)
    long = []
    for si, sc in enumerate(B):
        for bi, b in enumerate(sc):
            w = sum(0.5 if ord(c) < 128 else 1 for c in b['sub'].replace('**', ''))
            if w > SUB_MAX:
                long.append(f'场景{si} 第{bi}句 字幕 {w:g} 宽：{b["sub"]}')
    print(f'{len(B)} 个场景，{n} 句')
    for l in long:
        print('⚠', l)
    return B


def timing_file():
    return 'timing.json' if os.path.exists('timing.json') and os.path.getmtime('timing.json') >= os.path.getmtime('beats.json') else 'timing_est.json'


def check():
    beats()
    sh([sys.executable, 'polylint.py'])
    sh([sys.executable, 'lint.py'])
    sh([sys.executable, 'timing.py', 'est'])
    T = json.load(open('timing_est.json'))
    est = sum(s['dur'] for s in T)
    print(f'估算 {est:.0f} 秒，按晓晓实际语速（×1.13）约 {est * 1.13 / 60:.0f} 分 {est * 1.13 % 60:02.0f} 秒')
    sh([sys.executable, 'check.py', 'timing_est.json'])


def preview():
    tf = timing_file()
    T = json.load(open(tf))
    os.makedirs('prev', exist_ok=True)
    for f in glob.glob('prev/s*.png') + glob.glob('prev/grid-*.png'):
        os.remove(f)
    args = []
    for si, s in enumerate(T):
        args += [str(si), str(round(s['dur'] - 0.7, 2)), f'prev/s{si:02d}.png']
    sh([sys.executable, 'shoot.py', tf, 'still'] + args)
    shots = sorted(glob.glob('prev/s*.png'))
    for k in range(0, len(shots), 9):
        sh(['montage'] + shots[k:k + 9] + ['-tile', '3x3', '-geometry', '640x360+4+4', f'prev/grid-{k // 9 + 1}.png'])
    sh([sys.executable, 'shoot.py', tf, 'cover', 'cover.jpg'])
    print('预览：prev/grid-*.png（按', tf, '）、封面 cover.jpg')


def keys(only):
    tf = timing_file()
    T = json.load(open(tf))
    os.makedirs('prev', exist_ok=True)
    for f in glob.glob('prev/k[0-9]*.png') + glob.glob('prev/keys-*.png'):
        os.remove(f)
    args = []
    for si, s in enumerate(T):
        if only and si not in only:
            continue
        for bi, b in enumerate(s['beats']):
            args += [str(si), str(round(b['start'] + b['voice'] + 0.15, 2)), f'prev/k{si:02d}_{bi}.png']
    sh([sys.executable, 'shoot.py', tf, 'still'] + args)
    shots = sorted(glob.glob('prev/k[0-9]*.png'))
    for k in range(0, len(shots), 20):
        sh(['montage'] + shots[k:k + 20] + ['-tile', '4x', '-geometry', '600x338+3+3', f'prev/keys-{k // 20 + 1}.png'])
    print('逐句静帧：prev/keys-*.png（按', tf, '，从左到右、从上到下是每场每句）')


def verify():
    """每场画面时长和 timing 差 ≤ 0.15 秒，每句配音不压到下一句"""
    T = json.load(open('timing.json'))
    bad = []
    for i, s in enumerate(T):
        got = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'clips/scene{i}.mp4']))
        if abs(got - s['dur']) > 0.15:
            bad.append(f'场景{i} 画面 {got:.2f} 秒、timing {s["dur"]:.2f} 秒（重渲这一场）')
        for k, (a, b) in enumerate(zip(s['beats'], s['beats'][1:])):
            if a['start'] + a['voice'] > b['start']:
                bad.append(f'场景{i} 第{k}句和下一句配音叠在一起')
    if bad:
        sys.exit('✗ ' + '；'.join(bad))
    print(f'{len(T)} 场画面和配音都对得上')


def tts():
    beats()
    sh([sys.executable, 'tts.py'], env=env())
    sh([sys.executable, 'timing.py'])
    T = json.load(open('timing.json'))
    d = sum(s['dur'] for s in T)
    print(f'实际时长 {int(d // 60)}:{d % 60:04.1f}')
    sh([sys.executable, 'check.py', 'timing.json'])


def render(only):
    T = json.load(open('timing.json'))
    todo = [int(x) for x in only] if only else list(range(len(T)))
    os.makedirs('clips', exist_ok=True)
    os.makedirs('logs', exist_ok=True)
    halves = [todo[0::2], todo[1::2]]  # 两路并行（2 核机器别再多）
    procs = []
    for h in halves:
        if not h:
            continue
        cmd = ' && '.join(f'{sys.executable} shoot.py timing.json video {i} clips/scene{i}.mp4 > logs/scene{i}.log 2>&1' for i in h)
        procs.append(subprocess.Popen(cmd, shell=True))
    bad = [p for p in procs if p.wait() != 0]
    if bad:
        sys.exit('有场景渲染失败，看 logs/')
    for i in todo:
        got = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'clips/scene{i}.mp4']))
        if abs(got - T[i]['dur']) > 0.2:
            sys.exit(f'场景{i} 时长 {got:.2f} 和 timing {T[i]["dur"]:.2f} 对不上（timing 改过？重渲这一场）')
    print('渲染完成：', todo)


def final():
    if not os.path.exists('bgm_full.wav'):
        sys.exit('缺 bgm_full.wav（见 new.sh）')
    verify()
    sh([sys.executable, 'sfx.py'])
    sh([sys.executable, 'sfx_events.py'])
    sh([sys.executable, 'assemble.py'])
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'final.mp4']))
    r = subprocess.run(['ffmpeg', '-i', 'final.mp4', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lufs = [l.strip() for l in r.splitlines() if l.strip().startswith('I:')][-1:]
    os.makedirs('prev/contact', exist_ok=True)
    for f in glob.glob('prev/contact/*.png'):
        os.remove(f)
    t = 3
    while t < d:
        subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', 'final.mp4', '-frames:v', '1', '-vf', 'scale=384:-1', f'prev/contact/f{t:04d}.png'], check=True)
        t += 6
    sh('montage prev/contact/*.png -tile 7x -geometry +2+2 prev/contact.png')
    sh([sys.executable, 'shoot.py', 'timing.json', 'cover', 'cover.jpg'])
    m, s = divmod(round(d), 60)
    print(f'成片 final.mp4：{m}:{s:02d}（登记时长写这个），响度 {lufs}；总览 prev/contact.png，封面 cover.jpg')


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'check':
        check()
    elif cmd == 'preview':
        preview()
    elif cmd == 'keys':
        keys([int(x) for x in sys.argv[2:]])
    elif cmd == 'duyin':
        beats()
        sh([sys.executable, 'lint.py', 'duyin'] + sys.argv[2:])
    elif cmd == 'tts':
        tts()
    elif cmd == 'render':
        render(sys.argv[2:])
    elif cmd == 'final':
        final()
    elif cmd == 'all':
        tts(); render([]); final()
    else:
        print(open(__file__, encoding='utf-8').read().split('import ')[0])


if __name__ == '__main__':
    try:
        main()
    except subprocess.CalledProcessError as e:
        sys.exit(f'✗ 这一步没过：{" ".join(e.cmd) if isinstance(e.cmd, list) else e.cmd}（看上面的输出）')
