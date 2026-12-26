# 合成成片：画面 clips + 逐句配音 + 背景音乐（按旁白自动压低）+ 音效 + 烧录字幕 → final.mp4
# 响度统一到 -16 LUFS，faststart 可直接上传。SEL=1,6 python3 assemble.py → 只合成这几个场景，输出 sample.mp4（样片）
import json, subprocess, re, os, wave
import numpy as np
beats = json.load(open('beats.json')); timing = json.load(open('timing.json'))
SEL = [int(x) for x in os.environ['SEL'].split(',')] if os.environ.get('SEL') else list(range(len(timing)))
OUT = 'sample.mp4' if os.environ.get('SEL') else 'final.mp4'
SFX_VOL = {'tick': 0.17, 'ding': 0.6, 'stamp': 0.4, 'reveal': 0.35}  # 对照 08：滴答比人声峰值低约 13dB，叮与人声相当
SR = 44100

def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
def ts(x):
    h, m, s = int(x // 3600), int(x % 3600 // 60), x % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}".replace('.', ',')

clips = {si: f'clips/scene{si}.mp4' for si in SEL}
# 只换几场（make.py jiu）：没改的场景直接截老成片的画面，水印和字幕已经在上面
USE = {int(k): v for k, v in json.load(open('old/use.json')).items()} if os.path.exists('old/use.json') and not os.environ.get('SEL') else {}
durs = {si: min(USE[si][1] / 30 if si in USE else dur(clips[si]), timing[si]['dur']) for si in SEL}
offs, t0 = {}, 0.0
for si in SEL:
    offs[si] = t0; t0 += durs[si]
TOTAL = t0

# 字幕（**数字** 标红）
with open('subs.srt', 'w') as f:
    n = 0
    for si in SEL:
        bs = timing[si]['beats']
        if si in USE: continue
        for bi, b in enumerate(bs):
            a = offs[si] + b['start']; e = offs[si] + (bs[bi + 1]['start'] if bi + 1 < len(bs) else durs[si])
            n += 1
            sub = re.sub(r'\*\*(.+?)\*\*', r'<font color="#d9443a">\1</font>', beats[si][bi]['sub'])
            sub = re.sub(r'[a-zü\u00e0-\u00f6\u00f8-\u01dc]+(?![^<]*>)', lambda m: f'<font face="Pinyin Kids" size="36">{m.group(0)}</font>', sub)
            f.write(f"{n}\n{ts(a)} --> {ts(e)}\n{sub}\n\n")

# 画面
if not USE:
    open('list.txt', 'w').write(''.join(f"file '{clips[si]}'\n" for si in SEL))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','list.txt','-c','copy','video_only.mp4'], check=True)

# 音效轨：sfx.json 里是每个场景内的相对时间
track = np.zeros(int(SR * (TOTAL + 1)))
if os.path.exists('sfx.json'):
    for e in json.load(open('sfx.json')):
        if e['s'] not in offs: continue
        with wave.open(f"sfx/{e['k']}.wav") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32767
        i = int((offs[e['s']] + e['t']) * SR); track[i:i + len(x)] += x[:len(track) - i] * SFX_VOL.get(e['k'], 0.5)
with wave.open('sfx_track.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes())

# 声音：旁白一轨 → BGM 按旁白压低（sidechain）→ + 音效 → 淡出 → -16 LUFS
# 拼音课：示范和跟读那几秒背景音乐停掉（quiet.json 由 pytts.py 写，是场景内的秒数）；奥数课没有这个文件
BGM = 'bgm_full.wav'
if os.path.exists('quiet.json'):
    import soundfile as sf
    _q = json.load(open('quiet.json')); _x, _sr = sf.read('bgm_full.wav', always_2d=True)
    _n = int((TOTAL + 1) * _sr); _x = np.tile(_x, (int(np.ceil(_n / len(_x))), 1))[:_n]; _g = np.ones(_n)
    for si in SEL:
        for bi, a0, a1 in _q.get(str(si), []):
            o = offs[si] + timing[si]['beats'][bi]['start'] + 0.1; _g[int(max(0, o + a0 - 0.35) * _sr):int((o + a1) * _sr)] = 0
    _k = int(.3 * _sr); _g = np.convolve(_g, np.ones(_k) / _k, 'same')
    sf.write('bgm_q.wav', _x * _g[:, None], _sr)
    BGM = 'bgm_q.wav'
VIN = ['-i', 'video_only.mp4']
inputs, filt, labels = ['-i', BGM], ['[1:a]aresample=44100,aformat=channel_layouts=stereo[bg]'], []
k = 0
for si in SEL:
    for bi, b in enumerate(timing[si]['beats']):
        inputs += ['-i', f'audio/s{si:02d}_b{bi:02d}.mp3']
        ms = int((offs[si] + b['start'] + 0.1) * 1000)
        filt.append(f'[{k+2}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]'); labels.append(f'[a{k}]'); k += 1
inputs += ['-i', 'sfx_track.wav']
filt.append(f'[{k+2}:a]aresample=44100,aformat=channel_layouts=stereo[fx]')
filt.append(''.join(labels) + f'amix=inputs={k}:normalize=0,asplit=2[vo1][vo2]')
filt.append('[bg]volume=0.9[bgv];[bgv][vo2]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=500:makeup=1[bgd]')
filt.append(f'[vo1][bgd][fx]amix=inputs=3:normalize=0,afade=t=out:st={TOTAL-1.5:.3f}:d=1.5,atrim=0:{TOTAL:.3f},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100[aout]')
# 水印（2026-12-04 起）：右下角台标 + 纸上三处很淡的暗纹，先盖水印再压字幕。没有 watermark.png（SCENES 外的老工程）就不盖。
WM = os.path.exists('watermark.png')
if USE:  # 新渲的先盖水印，再和老画面按顺序接起来；字幕只有新渲的那几场有
    # 连着的老场景并成一段，每段单独开一个输入：整片 split 再 trim 会把后面的画面全存在内存里，被系统杀掉
    seg, j = [], k + 3
    for si in SEL:
        if si in USE and seg and seg[-1][0] == 'old' and seg[-1][1] + seg[-1][2] == USE[si][0]: seg[-1][2] += USE[si][1]
        else: seg.append(['old', *USE[si]] if si in USE else ['new', si, 0])
    for n, (kind, x, c) in enumerate(seg):
        if kind == 'old':
            inputs += ['-ss', f'{max(0, x - 0.5) / 30:.4f}', '-i', 'old/video.mp4']
            filt.append(f'[{j}:v]trim=end_frame={c},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[p{n}]'); j += 1
        else:
            inputs += ['-i', clips[x], '-loop', '1', '-framerate', '30', '-i', 'watermark.png']
            filt.append(f'[{j}:v][{j + 1}:v]overlay=0:0:shortest=1,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[p{n}]'); j += 2
    VIN = ['-i', 'old/video.mp4']
    filt.append(''.join(f'[p{n}]' for n in range(len(seg))) + f'concat=n={len(seg)}:v=1:a=0[wm]')
elif WM:
    inputs += ['-loop', '1', '-i', 'watermark.png']
    filt.append(f'[0:v][{k+3}:v]overlay=0:0:shortest=1[wm]')
filt.append(("[wm]" if WM or USE else "[0:v]") + "subtitles=subs.srt:fontsdir=fonts:force_style='FontName=LXGW WenKai Medium,FontSize=22,PrimaryColour=&H00202B2B,OutlineColour=&H00FFFFFF,BorderStyle=1,Outline=2.2,Shadow=0,MarginV=20,Alignment=2'[vout]")
subprocess.run(['ffmpeg','-v','error','-y'] + VIN + inputs + ['-filter_complex', ';'.join(filt), '-map','[vout]','-map','[aout]','-r','30',
       '-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart', OUT], check=True)
print('%s  %.2fs' % (OUT, TOTAL))
