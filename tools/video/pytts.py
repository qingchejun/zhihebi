# 拼音课配音：一句里讲解、读音片段、空白接在一起。beats 的 parts：{'say':文字} | {'k':'a1','c':'ā'} | {'gap':秒}
import json, os, re, asyncio, hashlib, subprocess, numpy as np, librosa, soundfile as sf
import polylint; POLY=polylint.poly()
import pinyin_snd as P   # 读音都从这里取
from edge_tts import Communicate
SR=24000; os.makedirs('audio',exist_ok=True); os.makedirs('snd/txt',exist_ok=True)
def rms(y): return np.sqrt(np.mean(y[np.abs(y)>.15*np.abs(y).max()]**2))
LONG={1:.62,2:.62,3:.74,4:.58}
def tone(k,stretch=True):
    f=f'snd/L_{k}.wav'.replace(':','_')
    if not os.path.exists(f):
        if k in P.FU: k={'w':'u1','wu1':'u1'}[k]; y=tone(k); sf.write(f,y,SR); return y
        if k in P.INI or k.startswith('w:') or re.fullmatch(r'([a-zü]+)[0-4]',k).group(1) not in P.FIN:   # 声母、整个音节、词：直接念，不拉长
            t,r=(P.INI[k],'-35%') if k in P.INI else (k[2:],'-28%') if k.startswith('w:') else (P.tone(k[:-1],int(k[-1])),'-42%')
            z=P.tail(k,P.raw(t,r)); z=z/rms(z)*.15; f=f.replace(':','_'); sf.write(f,np.clip(z,-.97,.97),SR)
            n=1 if k in P.INI else 0 if k.startswith('w:') else int(k[-1]); c=P.contour(z); print('读音',k,f'{len(z)/SR:.2f}秒',c,'' if not n else '✓' if P.right(c,n) else '✗ 声调可疑')
            return sf.read(f)[0]
        syl,n=re.fullmatch(r'([a-zü]+)([1-4])',k).groups(); n=int(n); kind,l=P.FIN[syl]; t='bā bá bǎ bà'.split()[n-1] if syl=='a' else l.split()[n-1]   # a 从 hā 剪只剩 0.26 秒，太短；bā 剪掉 0.11 秒后共振峰已稳
        y=P.raw(t,'-60%')
        if kind=='cut': y=P.cut(y,.11 if syl=='a' else .04 if t[0] in 'hx' else .07)
        y=librosa.effects.trim(y,top_db=22,frame_length=512,hop_length=64)[0]
        m=int(.04*SR); y[-m:]*=np.linspace(1,0,m); sf.write('snd/_a.wav',np.concatenate([np.zeros(SR//2),y,np.zeros(SR//2)]),SR); sf.write(f'snd/O_{k}.wav',y/rms(y)*.15,SR)
        rt=max(.6,min(1,len(y)/SR/LONG[n]))   # 只拉长、不改音高，最多拉到 1.67 倍
        subprocess.run(['ffmpeg','-v','error','-y','-i','snd/_a.wav','-af',f'rubberband=tempo={rt:.3f}:pitch=1:formant=preserved:pitchq=quality:window=long','-ar',str(SR),f],check=True)
        z,_=sf.read(f); z=librosa.effects.trim(z,top_db=30,frame_length=512,hop_length=64)[0]; m=int(.05*SR); z[-m:]*=np.linspace(1,0,m); z=z/rms(z)*.15; sf.write(f,np.clip(z,-.97,.97),SR)
        c=P.contour(z); print('读音',k,f'{len(y)/SR:.2f}→{len(z)/SR:.2f}秒',c,'✓' if P.right(c,n) else '✗ 声调可疑')
    return sf.read(f)[0]
def quick(k):
    # 三拼「越点越快」：用没拉长的那份，掐掉尾巴，后面不留空
    f='snd/'+k.replace(':','_')+'.wav'
    if not os.path.exists(f): P.make(k)
    y=sf.read(f)[0]; y=y[:int(.3*SR)].copy(); m=int(.05*SR); y[-m:]*=np.linspace(1,0,m)
    return y
def fix(t):
    for a,r in POLY: t=t.replace(a,r)   # 多音字和奥数共用 tts.py 的表
    return t
def text(t,rate,pitch,tail):
    h='snd/txt/'+hashlib.md5((t+rate+pitch).encode()).hexdigest()[:12]
    if not os.path.exists(h+'.json'):
        async def go():
            w=[]; b=b''
            async for ch in Communicate(fix(t),P.VOICE,rate=rate,pitch=pitch,boundary='WordBoundary').stream():
                if ch['type']=='audio': b+=ch['data']
                elif ch['type']=='WordBoundary': w.append({'t':ch['offset']/1e7,'d':ch['duration']/1e7,'w':ch['text']})
            open(h+'.mp3','wb').write(b); json.dump(w,open(h+'.json','w'),ensure_ascii=False)
        for k in range(4):
            try: asyncio.run(go()); break
            except Exception as e:
                if k==3: raise
    y,_=librosa.load(h+'.mp3',sr=SR); w=json.load(open(h+'.json'))
    idx=librosa.effects.trim(y,top_db=40,frame_length=512,hop_length=64)[1]
    a=max(0,idx[0]-int(.03*SR)); y=y[a:min(len(y),idx[1]+int(tail*SR))]
    y=y/rms(y)*.15
    return y,[{**x,'t':max(0,x['t']-a/SR)} for x in w]
B=json.load(open('beats.json')); quiet={}
for si,sc in enumerate(B):
    for bi,b in enumerate(sc):
        out=np.zeros(0); W=[]; q=[]
        parts=b.get('parts') or [{'say':b['say']}]
        for i,p in enumerate(parts):
            t0=len(out)/SR
            if 'say' in p and not re.search(r'[\w]',p['say']): y=np.zeros(int(.15*SR))   # 两个读音中间只有标点
            elif 'say' in p:
                y,w=text(p['say'],b.get('rate','-6%'),b.get('pitch','+0Hz'),.16)
                W+=[{'t':round(t0+x['t'],3),'d':round(x['d'],3),'w':x['w']} for x in w]
            elif 'k' in p:
                y=quick(p['k']) if p.get('fast') else np.concatenate([tone(p['k']),np.zeros(int(.22*SR))]); W.append({'t':round(t0,3),'d':.6,'w':p['c']}); q.append([t0,t0+len(y)/SR])
            else:
                y=np.zeros(int(p['gap']*SR)); q.append([t0,t0+p['gap']])
                if p['gap']>=1.2: W.append({'t':round(t0,3),'d':p['gap'],'w':'☆'})
            out=np.concatenate([out,y])
        f=f'audio/s{si:02d}_b{bi:02d}'
        sf.write(f+'.wav',np.clip(out,-.97,.97),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-b:a','128k',f+'.mp3'],check=True); os.remove(f+'.wav')
        json.dump(W,open(f+'.json','w'),ensure_ascii=False)
        for x in q:
            L=quiet.setdefault(str(si),[])
            if L and L[-1][0]==bi and x[0]-L[-1][2]<.6: L[-1][2]=x[1]
            else: L.append([bi,*x])
json.dump(quiet,open('quiet.json','w')); print(sum(map(len,B)),'句配好')
