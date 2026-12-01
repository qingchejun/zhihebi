/* 奥数讲解视频看到哪儿（js/video-log.js）。node tools/check-video-log.js */
var V = require('../js/video-log.js')
var pass = 0, fail = 0
function check(name, ok, info) {
  if (ok) { pass++; console.log('✓ ' + name) } else { fail++; console.log('✗ ' + name + (info === undefined ? '' : ' → ' + JSON.stringify(info))) }
}

var t0 = 1796100000000
var log = V.start(null, 'xulie', t0)
check('第一次播放：1 次、首次和最近都是现在、没看完', log.xulie.n === 1 && log.xulie.first === t0 && log.xulie.last === t0 && log.xulie.max === 0 && !log.xulie.done, log)
check('进度没涨到 10 个点不写', V.progress(log, 'xulie', 7, t0 + 1) === null)
log = V.progress(log, 'xulie', 34.6, t0 + 2)
check('进度涨了：记 34', log.xulie.max === 34 && log.xulie.last === t0 + 2, log.xulie)
check('往回拖不倒退、不写', V.progress(log, 'xulie', 10, t0 + 3) === null)
log = V.progress(log, 'xulie', 91, t0 + 4)
check('看到 90% 以上算看完', log.xulie.done && log.xulie.max === 91, log.xulie)
var log2 = V.start(log, 'xulie', t0 + 99)
check('再看一遍：次数加一、首次不变、看完不丢', log2.xulie.n === 2 && log2.xulie.first === t0 && log2.xulie.done && log2.xulie.max === 91, log2.xulie)
check('不改传进来的旧对象', log.xulie.n === 1)
check('没开始过的视频不记进度', V.progress(log2, 'tuxing', 50, t0) === null)
check('坏数据当空的', V.start('乱码', 'a', t0).a.n === 1 && V.start([1, 2], 'a', t0).a.n === 1)
check('进度超过 100 按 100 记', V.progress(V.start(null, 'a', t0), 'a', 250, t0).a.max === 100)

console.log('\n' + pass + ' passed, ' + fail + ' failed')
if (fail) process.exit(1)
