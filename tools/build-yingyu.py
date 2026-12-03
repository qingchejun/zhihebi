# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["kokoro>=0.9.4", "misaki[zh]>=0.9.4", "soundfile", "numpy", "socksio", "pip"]
# ///
"""英语单词（/yingyu）的数据和素材：一次性生成，结果入库。

  uv run tools/build-yingyu.py            # 缺什么补什么（图、声音、js/yingyu-data.js）
  uv run tools/build-yingyu.py --force    # 声音全部重做

产出：
  js/yingyu-data.js            词表（SumSum.yingyuData）
  img/yingyu/pic/<id>.png      微软 Fluent Emoji 3D（MIT，许可见 img/yingyu/LICENSE-fluent-emoji）
  img/yingyu/audio/<id>.mp3    单词，Kokoro af_heart（Apache-2.0）
  img/yingyu/audio/<id>-slow.mp3   慢速（speed 0.75）
  img/yingyu/audio/s-<hash>.mp3     句子（同一句话只生成一次）
  img/yingyu/audio/zh-<key>.mp3     中文提示语（Kokoro 中文女声）

词表来源：
  《新启航英语》一年级上册书后 Word list（站长 2026-12-03 拍照，人工转录；中文取书上第一个义项、缩短）。
  剑桥 Pre A1 Starters 里能配图的词（样词，课本学完接着学）。
  例句是我照课本单元主题写的短句（不抄课文），站长过目。
需要 espeak-ng（brew install espeak-ng）和 ffmpeg。本机走 SOCKS 代理时 socksio 必须在依赖里。
"""

import argparse
import hashlib
import json
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PIC = ROOT / "img/yingyu/pic"
AUD = ROOT / "img/yingyu/audio"
DATA = ROOT / "js/yingyu-data.js"
FLUENT = "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/"
VOICE = "af_heart"
ZH_VOICE = "zf_xiaobei"

# (id, 英文, 中文, 图（Fluent 文件夹名；None=画不出来，考「听音选单词」）, 主题, 例句)
U = {
    "xqh1a-u1": ("Unit 1 Hello!", [
        ("hello", "hello", "你好", "Waving hand", "greet", "Hello, I'm Tom."),
        ("nice", "nice", "令人高兴的", None, "greet", "Nice to meet you."),
        ("to", "to", "（和动词连用）", None, "word", "Nice to meet you."),
        ("meet", "meet", "认识", None, "greet", "Nice to meet you."),
        ("you", "you", "你", None, "word", "Nice to meet you, too."),
        ("hi", "hi", "嗨，你好", None, "greet", "Hi, Max!"),
        ("lets", "let's", "让我们……吧", None, "word", "Let's play!"),
        ("play", "play", "玩", None, "action", "Let's play!"),
        ("ok", "OK", "好的", None, "greet", "OK!"),
        ("be", "be", "是；成为", None, "word", "Let's be friends."),
        ("friend", "friend", "朋友", None, "people", "You are my friend."),
        ("i", "I", "我", None, "word", "I'm Tom."),
        ("my", "my", "我的", None, "word", "My name is Max."),
        ("name", "name", "名字", None, "word", "My name is Max."),
    ]),
    "xqh1a-u2": ("Unit 2 Numbers", [
        ("one", "one", "一", "Keycap 1", "number", "One bird."),
        ("little", "little", "小的", None, "word", "A little bird."),
        ("two", "two", "二", "Keycap 2", "number", "Two birds."),
        ("three", "three", "三", "Keycap 3", "number", "Three birds."),
        ("bird", "bird", "鸟", "Bird", "animal", "Look! A bird!"),
        ("four", "four", "四", "Keycap 4", "number", "Four birds."),
        ("five", "five", "五", "Keycap 5", "number", "Five birds."),
        ("six", "six", "六", "Keycap 6", "number", "Six birds."),
        ("in", "in", "在……里", None, "word", "Birds in a line."),
        ("a-an", "a (an)", "一（个）", None, "word", "A bird."),
        ("line", "line", "排，行", None, "word", "Birds in a line."),
        ("the", "the", "这，那（特指）", None, "word", "Look at the sky."),
        ("sky", "sky", "天空", None, "world", "Look at the sky."),
        ("take", "take", "拍（照片）", None, "action", "Let's take a photo."),
        ("photo", "photo", "照片", "Camera with flash", "thing", "Let's take a photo."),
        ("together", "together", "一起", None, "word", "Let's take a photo together."),
    ]),
    "xqh1a-u3": ("Unit 3 Colours", [
        ("red", "red", "红色", "Red circle", "colour", "I like red."),
        ("like", "like", "喜欢", None, "action", "I like blue."),
        ("blue", "blue", "蓝色", "Blue circle", "colour", "I like blue."),
        ("yellow", "yellow", "黄色", "Yellow circle", "colour", "It's yellow."),
        ("green", "green", "绿色", "Green circle", "colour", "It's green."),
        ("orange", "orange", "橙色", "Orange circle", "colour", "It's orange."),
        ("colourful", "colourful", "五颜六色的", "Rainbow", "colour", "It's colourful!"),
        ("picture", "picture", "图画", "Framed picture", "thing", "Look at my picture."),
        ("what", "what", "什么", None, "word", "What colour is it?"),
        ("colour", "colour", "颜色", None, "word", "What colour is it?"),
        ("it", "it", "它", None, "word", "It's red."),
        ("look", "look", "瞧，看", "Eyes", "action", "Look!"),
        ("hooray", "hooray", "好哇", "Party popper", "greet", "Hooray!"),
    ]),
    "xqh1a-u4": ("Unit 4 School things", [
        ("pencil", "pencil", "铅笔", "Pencil", "school", "This is my pencil."),
        ("ruler", "ruler", "尺子", "Straight ruler", "school", "Here is a ruler."),
        ("all", "all", "全部", None, "word", "All for you."),
        ("schoolbag", "schoolbag", "书包", "Backpack", "school", "My schoolbag."),
        ("eraser", "eraser", "橡皮", None, "school", "An eraser."),
        ("book", "book", "书", "Closed book", "school", "My book."),
        ("share", "share", "分享", None, "action", "Let's share."),
        ("oh", "oh", "啊，哎呀", None, "greet", "Oh!"),
        ("pencil-case", "pencil case", "铅笔盒", None, "school", "My pencil case."),
        ("and", "and", "和", None, "word", "A pencil and a ruler."),
        ("english", "English", "英语", None, "school", "My English book."),
        ("dont", "don't", "不要", None, "word", "Don't worry."),
        ("worry", "worry", "担心", None, "word", "Don't worry."),
        ("here", "here", "在这里；给你", None, "word", "Here you are."),
        ("thank", "thank", "谢谢", None, "greet", "Thank you."),
    ]),
    "xqh1a-u5": ("Unit 5 My classroom", [
        ("good-morning", "good morning", "早上好", "Sunrise", "greet", "Good morning, teacher!"),
        ("teacher", "teacher", "老师", "Teacher", "people", "Good morning, teacher!"),
        ("this", "this", "这，这个", None, "word", "This is our classroom."),
        ("our", "our", "我们的", None, "word", "This is our classroom."),
        ("classroom", "classroom", "教室", None, "school", "This is our classroom."),
        ("blackboard", "blackboard", "黑板", None, "school", "Look at the blackboard."),
        ("desk", "desk", "书桌", None, "school", "This is my desk."),
        ("chair", "chair", "椅子", "Chair", "school", "This is my chair."),
        ("clean", "clean", "打扫", None, "action", "Let's clean the classroom."),
        ("over", "over", "结束了", None, "word", "Class is over."),
        ("floor", "floor", "地板", None, "school", "Clean the floor."),
        ("window", "window", "窗户", "Window", "school", "Clean the window."),
        ("door", "door", "门", "Door", "school", "Open the door."),
    ]),
    "starters": ("剑桥少儿 Starters", [
        ("cat", "cat", "猫", "Cat", "animal", "Look, a cat!"),
        ("dog", "dog", "狗", "Dog", "animal", "I like dogs."),
        ("fish", "fish", "鱼", "Fish", "animal", "A little fish."),
        ("duck", "duck", "鸭子", "Duck", "animal", "Two ducks."),
        ("horse", "horse", "马", "Horse", "animal", "A big horse."),
        ("apple", "apple", "苹果", "Red apple", "food", "A red apple."),
        ("banana", "banana", "香蕉", "Banana", "food", "I like bananas."),
        ("cake", "cake", "蛋糕", "Birthday cake", "food", "A big cake!"),
        ("egg", "egg", "鸡蛋", "Egg", "food", "One egg."),
        ("milk", "milk", "牛奶", "Glass of milk", "food", "I like milk."),
        ("football", "football", "足球", "Soccer ball", "toy", "Let's play football."),
        ("kite", "kite", "风筝", "Kite", "toy", "A blue kite."),
        ("car", "car", "小汽车", "Automobile", "transport", "A red car."),
        ("bus", "bus", "公共汽车", "Bus", "transport", "A yellow bus."),
        ("train", "train", "火车", "Train", "transport", "Look, a train!"),
        ("sun", "sun", "太阳", "Sun", "world", "Hello, sun!"),
        ("tree", "tree", "树", "Deciduous tree", "world", "A green tree."),
    ]),
}

# 中文提示语（孩子还读不了几行字，每一步说一句）
ZH = {
    "start": "今天的英语单词，开始啦。",
    "listen": "听一听，点出你听到的。",
    "say": "看图，说出英文。说完点听答案。",
    "new": "新单词，听一听，跟着读。",
    "done": "今天的单词学完啦，真棒！",
    "right": "对啦！",
    "wrong": "再听一遍。",
}


def fluent_url(folder: str) -> str:
    base = folder.lower().replace(" ", "_")
    plain = f"{FLUENT}{urllib.parse.quote(folder)}/3D/{base}_3d.png"
    skin = f"{FLUENT}{urllib.parse.quote(folder)}/Default/3D/{base}_3d_default.png"
    return plain, skin


def fetch_pic(wid: str, folder: str) -> None:
    out = PIC / f"{wid}.png"
    if out.exists():
        return
    for url in fluent_url(folder):
        try:
            data = urllib.request.urlopen(url, timeout=30).read()
        except Exception:
            continue
        out.write_bytes(data)
        time.sleep(0.3)
        return
    sys.exit(f"✗ 取不到图：{wid} ← {folder}")


_pipes: dict = {}


def say(text: str, voice: str, speed: float = 1.0):
    import numpy as np
    from kokoro import KPipeline

    code = voice[0]
    if code not in _pipes:
        _pipes[code] = KPipeline(lang_code=code, repo_id="hexgrad/Kokoro-82M")
    parts = [np.asarray(r.audio) for r in _pipes[code](text, voice=voice, speed=speed)]
    return np.concatenate(parts)


def write_mp3(samples, out: Path) -> None:
    """去掉首尾静音、响度拉平、单声道 64kbps（照 flash 的 generate_audio.py）"""
    import soundfile as sf

    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        sf.write(tmp.name, samples, 24000)
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-i", tmp.name,
            "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5,apad=pad_dur=0.15",
            "-ac", "1", "-b:a", "64k", str(out)], check=True)


def clip(text: str, out: Path, voice: str, speed: float, force: bool) -> None:
    if out.exists() and not force:
        return
    # 单词单独合成时加句号（flash 作者实测这样最自然）
    t = text if text.endswith((".", "!", "?")) else text + "."
    write_mp3(say(t, voice, speed), out)


def sid(sentence: str) -> str:
    return "s-" + hashlib.sha1(sentence.encode()).hexdigest()[:10]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-audio", action="store_true")
    a = ap.parse_args()
    PIC.mkdir(parents=True, exist_ok=True)
    AUD.mkdir(parents=True, exist_ok=True)

    words, units, seen = [], [], set()
    for uid, (title, rows) in U.items():
        units.append({"id": uid, "title": title, "words": [r[0] for r in rows]})
        for wid, en, zh, pic, topic, sent in rows:
            if wid in seen:
                sys.exit(f"✗ 词 id 重复：{wid}")
            seen.add(wid)
            if pic:
                fetch_pic(wid, pic)
            words.append({"id": wid, "en": en, "zh": zh, "pic": bool(pic), "topic": topic, "unit": uid,
                          "s": sent, "sa": sid(sent)})

    if not a.no_audio:
        for w in words:
            spoken = w["en"].replace(" (an)", "")
            clip(spoken, AUD / f"{w['id']}.mp3", VOICE, 1.0, a.force)
            clip(spoken, AUD / f"{w['id']}-slow.mp3", VOICE, 0.75, a.force)
            clip(w["s"], AUD / f"{w['sa']}.mp3", VOICE, 0.9, a.force)
            print("  ♪", w["id"])
        for k, t in ZH.items():
            clip(t, AUD / f"zh-{k}.mp3", ZH_VOICE, 1.0, a.force)

    body = json.dumps({"units": units, "words": words}, ensure_ascii=False, indent=1)
    DATA.write_text(
        "/* 英语单词词表：tools/build-yingyu.py 生成，别手改（改脚本里的表再跑一遍）。\n"
        " * 《新启航英语》一上书后单词表（人工转录）+ 剑桥 Starters 样词；例句自写。\n"
        " * 图 Microsoft Fluent Emoji（MIT），声音 Kokoro-82M（Apache-2.0）。 */\n"
        "(function (root) {\n  'use strict'\n  var SumSum = root.SumSum = root.SumSum || {}\n"
        f"  SumSum.yingyuData = {body}\n"
        "})(typeof window !== 'undefined' ? window : globalThis)\n", encoding="utf-8")
    print(f"✓ {len(words)} 个词，{sum(w['pic'] for w in words)} 个有图 → {DATA.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
