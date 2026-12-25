#!/bin/bash
# 几课视频一次上线（2026-12-25，把每批都手写一遍的步骤收成脚本）。在仓库根目录跑，站长明说「上线」以后才用。
#   bash tools/video/publish.sh prepare <id>:<工作文件夹> […]    从最新 main 建分支 → 逐课登记 → 课数、视频数、课程列表、指纹 → 停下来等手写更新记录和状态表
#   bash tools/video/publish.sh push    <id>:<工作文件夹> […]    重盖指纹 → 自检 → 提交 → 素材一个分支一个分支推（最后一个带登记）→ 等分支消失
# 最后一课的分支带登记提交；前面几课的分支只放素材，等前一个消失再推下一个（连推会被挤掉）。
# 只管新课。重做已上线的视频（换文件名 <id>-2）照 SKILL.md「上线」手做。
# 环境变量：REMOTE（默认 origin）、WAIT 等几次每次 10 秒（默认 36）、MSG 登记提交的标题、TRAILER 提交末尾的署名行。
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
CMD="${1:-}"; shift || true
R="${REMOTE:-origin}"; WAIT="${WAIT:-36}"
[ $# -gt 0 ] || { sed -n '2,8p' "$0"; exit 1; }
IDS=(); declare -A W
for a in "$@"; do i="${a%%:*}"; IDS+=("$i"); W[$i]="${a#*:}"; for f in final.mp4 cover.jpg timing.json scenes.js; do [ -s "${W[$i]}/$f" ] || { echo "✗ ${W[$i]} 里缺 $f"; exit 1; }; done; done
LAST="${IDS[-1]}"
checks() {
  local bad=0 c
  for c in check-today check-aoshu-parts check-changelog check-stamp-assets check-aoshu-lesson check-video; do
    if node "tools/$c.js" > "/tmp/$c.log" 2>&1; then echo "✓ $c"; else echo "✗ $c"; tail -5 "/tmp/$c.log"; bad=1; fi
  done
  node tools/sync-aoshu-count.js --check || bad=1
  return $bad
}
case "$CMD" in
prepare)
  [ -z "$(git status --porcelain)" ] || { echo "✗ 工作区不干净，先处理掉"; git status --short; exit 1; }
  git fetch -q --depth=20 "$R" main
  git checkout -q -B "publish/$LAST" "$R/main"
  for i in "${IDS[@]}"; do node tools/video/register.js "$i" "${W[$i]}" > "/tmp/reg-$i.log" 2>&1 || { tail -20 "/tmp/reg-$i.log"; exit 1; }; sed -n '/^登记好了/,/^$/p' "/tmp/reg-$i.log"; done
  OLD=$(grep -oE '[0-9]+ 课配' aoshu.html | head -1 | grep -oE '[0-9]+'); NEW=$((OLD + ${#IDS[@]}))
  sed -i "s/$OLD 课配/$NEW 课配/g" aoshu.html; echo "aoshu.html：$OLD → $NEW 课配视频（$(grep -oE "$NEW 课配" aoshu.html | wc -l) 处）"
  node tools/sync-aoshu-count.js; node tools/build-aoshu-lessons-list.js; node tools/stamp-assets.js | tail -1
  FREE=$(node -e "globalThis.window=globalThis;require('./js/render.js');require('./js/aoshu-topics.js');const f=SumSum.aoshu.FREE;console.log(process.argv.slice(1).filter(i=>f.includes(i)).join(' '))" "${IDS[@]}")
  [ -z "$FREE" ] || echo "⚠ 免费课：$FREE → functions/v/[[path]].js 的 FREE_VIDEO_IDS 要一起加"
  echo; echo "接着手写：js/changelog.js（当天已有就改那一条的课数）、docs/l2/README.md 第 8 节状态；看一眼上面的章节名。写完跑 push。"
  echo "当天的更新记录："; sed -n '/LOG = \[/,/^    },/p' js/changelog.js
  ;;
push)
  [ "$(git branch --show-current)" = "publish/$LAST" ] || { echo "✗ 不在 publish/$LAST 分支上，先跑 prepare"; exit 1; }
  [ -n "$(git status --porcelain)" ] || { echo "✗ 没有登记改动，先跑 prepare"; exit 1; }
  ! git diff --quiet -- js/changelog.js || echo "⚠ 更新记录没改：这批不用写吗？"
  node tools/stamp-assets.js | tail -1
  checks || { echo "✗ 自检没过，没提交"; exit 1; }
  T="${TRAILER:+$'\n\n'$TRAILER}"
  git add -A; git commit -qm "${MSG:-feat: ${IDS[*]} 接入讲解视频}$T"
  REG=$(git rev-parse HEAD); echo "登记提交 $REG"
  material() { mkdir -p _publish; cp "${W[$1]}/final.mp4" "_publish/$1.mp4"; cp "${W[$1]}/cover.jpg" "_publish/$1.jpg"; git add -f _publish; git commit -qm "publish: $1 视频素材（不进 main）$T"; }
  gone() { local k; for k in $(seq 1 "$WAIT"); do sleep "${STEP:-10}"; [ -n "$(git ls-remote --heads "$R" "publish/$1")" ] || { echo "✓ $1 传好了"; return 0; }; done; echo "✗ publish/$1 还在：看 GitHub Actions 的 Annotations（日志是 CONFLICT … .html 就是指纹撞了，从 prepare 重来，前面几课再传一遍也没事）"; return 1; }
  for i in "${IDS[@]}"; do
    if [ "$i" != "$LAST" ]; then git checkout -q -B "publish/$i" "$R/main"; else
      git fetch -q "$R" main
      git checkout -q -B "publish/$i" "$R/main"
      git cherry-pick "$REG" > /dev/null || { git cherry-pick --abort; echo "✗ main 动过，登记提交撞了：从 prepare 重来"; exit 1; }
      node tools/check-stamp-assets.js > /dev/null || { echo "✗ main 动过，指纹旧了：从 prepare 重来"; exit 1; }
    fi
    material "$i"
    git -c push.negotiate=true push -q -u "$R" "publish/$i"
    gone "$i"
  done
  git fetch -q "$R" main
  if git log -8 --format=%s "$R/main" | grep -qF "$(git log -1 --format=%s "$REG")"; then echo "✓ 登记提交已进 main"; else echo "✗ main 上没看到登记提交"; exit 1; fi
  git checkout -q -B main "$R/main"
  for i in "${IDS[@]}"; do git branch -qD "publish/$i"; done
  echo "已切回 main。线上核对照 SKILL.md「上线后核对」。"
  ;;
*) sed -n '2,8p' "$0"; exit 1;;
esac
