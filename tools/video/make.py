# 一期视频从分镜到成片的一键命令（2026-12-04）。在工作文件夹里跑（new.sh 准备好的）：
#
#   python3 make.py check     导出 beats.json → 字幕宽度 → 多音字 → 关键词锚点（lint.py）→ 按字数估时长 → 版面自检
#   python3 make.py duyin [场景号…]    多音字清单，配音前逐句看
#   python3 make.py preview   按估算（有配音就按真实）时长，每个场景念完时出一帧，拼成 prev/grid-*.png 逐场看
#   python3 make.py keys [场景号…]     每句念完时各出一帧（配音后再跑），拼成 prev/keys-*.png：看倒计时那几秒题目条件全不全、选项有没有露答案
#   python3 make.py tts       配音（tts.py，先过多音字拦截）→ 真实时长 → 版面自检。插场、删句、改句后直接再跑：没变的自动对回原来的音频
#   python3 make.py render [场景号… | all]   渲染，两路并行；不写场景号时只渲改过的（第一次就是全部）
#   python3 make.py final     音效 → 合成 final.mp4 → 响度 → 每 6 秒抽一帧拼 prev/contact.png → 封面 cover.jpg
#                             合成前核对每场画面时长、配音有没有叠在一起，对不上就停
#   python3 make.py daoshu    只出倒计时那几秒的帧，拼成 prev/daoshu-*.png：一课四五张，看条件全不全、有没有露答案
#   python3 make.py all       tts + render + final
#
# 小修已上线的课（只换几场）：new.sh 拷进来的分镜先别改，
#   make.py tts → make.py jiu <现在的成片.mp4> → 改分镜 → make.py check → tts → render → final
# 没改的场景直接截成片里的画面（水印、字幕已经在上面），只渲改过的；配音、背景音乐、音效整条重新混。
#
# 云端配音要代理证书：脚本会自动带上 SSL_CERT_FILE=/root/.ccr/ca-bundle.crt（存在的话）。
import hashlib, json, os, shutil, subprocess, sys, glob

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


def mmss(x):
    m, s = divmod(round(x), 60)
    return f'{m}:{s:02d}'


def timing_file():
    return 'timing.json' if os.path.exists('timing.json') and os.path.getmtime('timing.json') >= os.path.getmtime('beats.json') else 'timing_est.json'


def check():
    beats()
    sh([sys.executable, 'polylint.py'])
    sh([sys.executable, 'lint.py'])
    sh([sys.executable, 'guard.py'])
    sh([sys.executable, 'timing.py', 'est'])
    T = json.load(open('timing_est.json'))
    est = sum(s['dur'] for s in T) * 1.14  # 二上 28～30 三课实际是估算的 1.13～1.15 倍
    B = json.load(open('beats.json'))
    n = sum(len(b['say']) for sc in B for b in sc)
    print(f'{n} 个字，成片约 {mmss(est)}（字数只当参考：二上普通课平均 1230 字、6:14，四招课和进阶课平均 7 分钟左右；先讲清楚，再删重复的话）')
    if est > 450:
        print('⚠ 超过 7 分半：看看有没有重复讲的、可以并进别的例题的；都有用就留着，进阶课最长 8 分钟')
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


def daoshu():
    tf = timing_file()
    T, B = json.load(open(tf)), json.load(open('beats.json'))
    os.makedirs('prev', exist_ok=True)
    for f in glob.glob('prev/d[0-9]*.png') + glob.glob('prev/daoshu-*.png'):
        os.remove(f)
    args = []
    for si, s in enumerate(T):
        for bi, b in enumerate(s['beats']):
            if B[si][bi].get('pause', 0) >= 5:
                args += [str(si), str(round(b['start'] + b['voice'] + 1.5, 2)), f'prev/d{si:02d}_{bi}.png']
    sh([sys.executable, 'shoot.py', tf, 'still'] + args)
    shots = sorted(glob.glob('prev/d[0-9]*.png'))
    for k in range(0, len(shots), 6):
        sh(['montage'] + shots[k:k + 6] + ['-tile', '2x', '-geometry', '900x506+4+4', f'prev/daoshu-{k // 6 + 1}.png'])
    print('倒计时静帧：prev/daoshu-*.png')


def scene_keys():
    """认老场景用：画面 + 时间轴 + 字幕（字幕已经压在成片上，改了字幕也要重渲）"""
    B = json.load(open('beats.json'))
    return [hashlib.md5((h + json.dumps([b['sub'] for b in s], ensure_ascii=False)).encode()).hexdigest() for h, s in zip(scene_hash(), B)]


def jiu(src):
    """把已上线的成片记成老画面：现在的分镜必须还是成片那一版，帧数对不上就停"""
    T = json.load(open('timing.json'))
    n = [round(s['dur'] * 30) for s in T]
    got = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', src]))
    if got != sum(n):
        sys.exit(f'✗ 成片 {got} 帧，按现在的分镜和配音是 {sum(n)} 帧：不是同一版，只能整片重渲')
    os.makedirs('old', exist_ok=True)
    shutil.copy2(src, 'old/video.mp4')
    at, out = 0, {}
    for k, c in zip(scene_keys(), n):
        out[k] = [at, c]
        at += c
    json.dump(out, open('old/index.json', 'w'))
    print(f'记好了：{len(n)} 场、{got} 帧。接着改分镜')


def reuse():
    """{场景号: [成片里从第几帧, 几帧]}：没改过、可以直接用老画面的场景"""
    if not os.path.exists('old/index.json'):
        return {}
    old = json.load(open('old/index.json'))
    return {i: old[k] for i, k in enumerate(scene_keys()) if k in old}


def verify():
    """每场画面时长和 timing 差 ≤ 0.15 秒，每句配音不压到下一句"""
    T = json.load(open('timing.json'))
    bad, use = [], reuse()
    for i, s in enumerate(T):
        got = use[i][1] / 30 if i in use else float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'clips/scene{i}.mp4']))
        if abs(got - s['dur']) > 0.15:
            bad.append(f'场景{i} 画面 {got:.2f} 秒、timing {s["dur"]:.2f} 秒（重渲这一场）')
        for k, (a, b) in enumerate(zip(s['beats'], s['beats'][1:])):
            if a['start'] + a['voice'] > b['start']:
                bad.append(f'场景{i} 第{k}句和下一句配音叠在一起')
    if bad:
        sys.exit('✗ ' + '；'.join(bad))
    print(f'{len(T)} 场画面和配音都对得上')


def voice_key(b):
    return [b.get('tts') or b['say'], b['say'], b.get('rate'), b.get('pitch')]


def realign():
    """配音按「文本 + 语速 + 音调」认，不按编号：插场、删句、改句以后，老音频自动改名对过去，改过的才重配"""
    B = json.load(open('beats.json'))
    if not os.path.isdir('audio') or not glob.glob('audio/s*.mp3'):
        return
    if not os.path.exists('audio/index.json'):
        sys.exit('✗ audio/ 里有配音，但没有 index.json（旧版工具配的），对不出每个文件是哪一句：删掉 audio/ 重配')
    old = json.load(open('audio/index.json'))
    pool = {}
    for name, k in old.items():
        if os.path.exists(f'audio/{name}.mp3') and os.path.exists(f'audio/{name}.json'):
            pool.setdefault(json.dumps(k, ensure_ascii=False), name)
    shutil.rmtree('audio_new', ignore_errors=True)
    os.mkdir('audio_new')
    miss = []
    for si, sc in enumerate(B):
        for bi, b in enumerate(sc):
            a = pool.get(json.dumps(voice_key(b), ensure_ascii=False))
            if not a:
                miss.append(f'{si}-{bi}')
                continue
            for ext in ('mp3', 'json'):
                shutil.copy2(f'audio/{a}.{ext}', f'audio_new/s{si:02d}_b{bi:02d}.{ext}')
    shutil.rmtree('audio')
    os.rename('audio_new', 'audio')
    if miss:
        print(f'要新配 {len(miss)} 句：' + ' '.join(miss))


def index():
    B = json.load(open('beats.json'))
    json.dump({f's{si:02d}_b{bi:02d}': voice_key(b) for si, sc in enumerate(B) for bi, b in enumerate(sc)}, open('audio/index.json', 'w'), ensure_ascii=False)


def tts():
    beats()
    realign()
    if any('parts' in b for s in json.load(open('beats.json')) for b in s):
        sh([sys.executable, 'pytts.py'], env=env())  # 拼音课：讲解、读音片段、空白接在一句里
    else:
        sh([sys.executable, 'tts.py'], env=env())
    index()
    sh([sys.executable, 'timing.py'])
    T = json.load(open('timing.json'))
    d = sum(s['dur'] for s in T)
    print(f'实际时长 {mmss(d)}')
    sh([sys.executable, 'check.py', 'timing.json'])


def scene_hash():
    """每场的指纹：画面元素 + 时间轴 + 引擎。和渲染时一样就不用重渲"""
    T = json.load(open('timing.json'))
    E = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('./scenes.js').map(s=>JSON.stringify([s.tag,s.els,s.beats.map(b=>b.say)]))))"]))
    eng = open('render.html', encoding='utf-8').read()
    return [hashlib.md5((e + json.dumps(t, ensure_ascii=False) + eng + str(i == len(E) - 1)).encode()).hexdigest() for i, (e, t) in enumerate(zip(E, T))]


def stale():
    H = scene_hash()
    old = json.load(open('clips/hash.json')) if os.path.exists('clips/hash.json') else {}
    use = reuse()
    return [i for i, h in enumerate(H) if i not in use and (old.get(str(i)) != h or not os.path.exists(f'clips/scene{i}.mp4'))]


def render(only):
    T = json.load(open('timing.json'))
    H = scene_hash()
    todo = list(range(len(T))) if only == ['all'] else [int(x) for x in only] if only else stale()
    if not todo:
        print('没有改过的场景，不用渲')
        return
    print('要渲：', todo)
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
    old = json.load(open('clips/hash.json')) if os.path.exists('clips/hash.json') else {}
    old.update({str(i): H[i] for i in todo})
    json.dump(old, open('clips/hash.json', 'w'))
    print('渲染完成：', todo)


def final():
    if not os.path.exists('bgm_full.wav'):
        sys.exit('缺 bgm_full.wav（见 new.sh）')
    if stale():
        sys.exit(f'✗ 这几场改过还没重渲：{stale()}，先跑 make.py render')
    verify()
    use = reuse()
    json.dump(use, open('old/use.json', 'w')) if use else None
    if use:
        print(f'老画面 {len(use)} 场，新渲 {len(json.load(open("timing.json"))) - len(use)} 场')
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
    elif cmd == 'daoshu':
        daoshu()
    elif cmd == 'jiu':
        jiu(sys.argv[2])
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
