#!/bin/sh
# 准备一期视频的工作文件夹（2026-12-04）：引擎、字体、背景音乐、这一课已有的分镜一次拷好。
# 用法：sh tools/video/new.sh <课 id> [工作文件夹，默认 ~/v-<id>]
#
# 字体：没有就先跑 get-fonts.sh 下载到 tools/video/fonts/，再整个拷进工作文件夹
#   （工作文件夹没有 fonts 时 shoot.py 不报错、静默用回退字体，B03 第一轮预览就这样，所以这里拷完会核对）。
# 背景音乐：从 https://video.zhihebi.com/assets/bgm.mp3 下载再转成 bgm_full.wav；
#   下载不了（云端网络白名单没放行 video.zhihebi.com）就提示从用户电脑 ~/Movies/练习纸视频/ 拉。
set -e
ID="$1"
[ -n "$ID" ] || { echo "用法：sh tools/video/new.sh <课 id> [工作文件夹]"; exit 1; }
SRC="$(cd "$(dirname "$0")" && pwd)"
W="${2:-$HOME/v-$ID}"
mkdir -p "$W/clips" "$W/logs" "$W/prev"
cp "$SRC"/*.py "$SRC"/helpers.js "$SRC"/pinyin.js "$SRC"/words.json "$SRC"/render.html "$SRC"/watermark.png "$W"/
[ -f "$SRC/fonts/LXGWWenKai-Medium.ttf" ] || sh "$SRC/get-fonts.sh"
rm -rf "$W/fonts" && cp -r "$SRC/fonts" "$W/fonts"
# 拼音课用站里的拼音字体（单层 ɑ、ɡ）
python3 -c "import fontTools, brotli" 2>/dev/null || pip install -q --break-system-packages fonttools brotli > /dev/null 2>&1 || true
python3 -c "from fontTools.ttLib import TTFont; f=TTFont('$SRC/../../fonts/pinyin-kids.woff2'); f.flavor=None; f.save('$W/fonts/PinyinKids.ttf')" || echo "⚠ 拼音字体没转成（pip install fonttools brotli）：预览会报 NetworkError，要先装好再转"
for f in LXGWWenKai-Medium.ttf ZCOOLKuaiLe.ttf Fredoka.ttf; do
  [ -s "$W/fonts/$f" ] || { echo "✗ 缺字体 $f"; exit 1; }
done
if [ -f "$SRC/lessons/$ID/scenes.js" ] && [ ! -f "$W/scenes.js" ]; then
  cp "$SRC/lessons/$ID/scenes.js" "$W/scenes.js"
  echo "已拷入这一课的分镜 lessons/$ID/scenes.js"
fi
if [ ! -f "$W/bgm_full.wav" ]; then
  if curl -fsSL -o "$W/bgm.mp3" "https://video.zhihebi.com/assets/bgm.mp3" 2>/dev/null; then
    ffmpeg -v error -y -i "$W/bgm.mp3" "$W/bgm_full.wav" && rm -f "$W/bgm.mp3"
    echo "背景音乐已下载"
  else
    rm -f "$W/bgm.mp3"
    echo "⚠ 背景音乐下载不了（video.zhihebi.com 不在网络白名单？）：从用户电脑 ~/Movies/练习纸视频/ 拉 bgm.mp3，转成 $W/bgm_full.wav"
  fi
fi
node "$SRC/themes.js" "$ID" --json > "$W/themes.json" 2>/dev/null || rm -f "$W/themes.json"
node -e "globalThis.window=globalThis;require('$SRC/../../js/render.js');require('$SRC/../../js/aoshu-topics.js');const o=SumSum.aoshu.OUTLINE.map(x=>x.id);console.log(JSON.stringify({id:'$ID',before:o.slice(0,Math.max(0,o.indexOf('$ID')))}))" > "$W/lesson.json" 2>/dev/null || rm -f "$W/lesson.json"
echo "工作文件夹：$W"
echo "这一课有哪些变式：node tools/video/themes.js $ID（分镜里用 S.jiang 逐个写讲没讲）"
echo "下一步：写 scenes.js → cd $W && python3 make.py check"
