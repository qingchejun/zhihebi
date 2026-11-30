/* 孩子档案（js/profile.js）校验：档案的读写、从老设置推档案、改档案后各学科的课本跟着变、「学到哪」三周没改的提醒。
 * 用法：node tools/check-profile.js */
'use strict'
require('../js/profile.js')
const P = globalThis.SumSum.profile

let pass = 0
let fail = 0
function ok(name, cond, extra) {
  if (cond) pass++
  else { fail++; console.log('✗ ' + name + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')) }
}

function mem(init) {
  const data = JSON.parse(JSON.stringify(init || {}))
  return {
    data,
    get: k => (k in data ? JSON.parse(JSON.stringify(data[k])) : null),
    set: (k, v) => { data[k] = JSON.parse(JSON.stringify(v)) }
  }
}

/* 各板块做好了哪几册会随着做二年级变（js/profile.js READY）；测「没做的退回」时先固定成只有一年级 */
const G1 = { kousuan: ['rj1a', 'rj1b', 'bsd1a', 'bsd1b'], cards: ['rj1a', 'rj1b', 'bsd1a', 'bsd1b'], fuxi: ['rj1a', 'bsd1a'], shizi: ['rj1a', 'rj1b'], xie: ['rj1a', 'rj1b'] }
const REAL = JSON.parse(JSON.stringify(P.READY))
function setReady(o) { Object.keys(P.READY).forEach(a => { P.READY[a].length = 0; (o[a] || []).forEach(x => P.READY[a].push(x)) }) }
const MODE = 'sumsum:kousuan:mode:v1'
const SZ = 'sumsum:shizi:v1'
const DAY = 864e5

/* --- 读写 --- */
{
  const s = mem()
  ok('没档案时 get 为空', P.get(s) === null)
  ok('不完整的档案存不进去', P.save(s, { grade: 1, term: 'a' }) === null && P.get(s) === null)
  ok('不认识的年级、课本存不进去', P.save(s, { grade: 9, term: 'a', math: 'rj' }) === null && P.save(s, { grade: 1, term: 'a', math: 'sj' }) === null)
  const nov = new Date(2026, 10, 29, 12).getTime()
  P.save(s, { grade: 1, term: 'b', math: 'bsd', extra: 1 }, nov)
  const g = P.get(s, nov)
  ok('存下：年级、学期、数学课本、入学年份；11 月选下学期算手动改到 2 月 15 日；多余字段丢掉',
    g.grade === 1 && g.term === 'b' && g.math === 'bsd' && g.enroll === 2026 && g.manual && g.manual.until === '2027-02-15' && !('extra' in g), g)
  ok('存成 kids 数组（给以后多孩子留位置）', Array.isArray(s.data['sumsum:profile:v1'].kids) && s.data['sumsum:profile:v1'].cur === 0)
  const k = P.get(s, nov)
  ok('课本编号：北师大一下 / 统编一下', P.mathBook(k) === 'bsd1b' && P.yuwenBook(k) === 'rj1b')
  ok('给人看的名字', P.mathName(k) === '北师大版一年级下册' && P.yuwenName(k) === '统编版一年级下册' && P.summary(k) === '一年级下学期 · 数学北师大版', [P.mathName(k), P.summary(k)])
}

/* --- 老用户推档案 --- */
{
  const a = P.infer(mem({ [MODE]: { kind: 'book', book: 'bsd1a', unit: 3 } }))
  ok('口算按教材出过题：推出完整档案', a.kid && a.kid.math === 'bsd' && a.kid.term === 'a' && a.kid.grade === 1, a)
  const b = P.infer(mem({ [MODE]: { kind: 'level', book: 'rj1a', unit: 2 } }))
  ok('口算按难度（课本是猜的）：不算数，要问', b.kid === null, b)
  const c = P.infer(mem({ [SZ]: { book: 'rj1b', lesson: 5 } }))
  ok('只有识字用课本：推不出数学，但预填下学期', c.kid === null && c.hint && c.hint.term === 'b', c)
  const d = P.infer(mem({ [SZ]: { book: 'hongen' } }))
  ok('识字用某恩：什么都推不出', d.kid === null && d.hint === null, d)
  ok('什么都没有：要问', P.infer(mem()).kid === null)
  const e = P.infer(mem({ [MODE]: { kind: 'book', book: 'rj1a', unit: 5 }, [SZ]: { book: 'rj1b', lesson: 8 } }))
  ok('数学一上、识字已经一下：学期对不上，不悄悄定，弹框预填数学课本', e.kid === null && e.hint && e.hint.math === 'rj' && e.hint.term === null, e)
  const f = P.infer(mem({ [MODE]: { kind: 'book', book: 'bsd1b', unit: 2 }, [SZ]: { book: 'rj1b', lesson: 8 } }))
  ok('数学、识字都是下学期：照样悄悄定', f.kid && f.kid.term === 'b' && f.kid.math === 'bsd', f)
}

/* --- 改档案 → 各学科课本跟着变 --- */
{
  const s = mem({ [MODE]: { kind: 'book', book: 'rj1a', unit: 4, pick: 'as3' }, [SZ]: { book: 'rj1a', lesson: 20, xieBook: 'rj1a', xieLesson: 7, perWeek: 100 } })
  P.apply(s, { grade: 1, term: 'b', math: 'bsd' })
  const m = s.get(MODE)
  ok('数学换成北师大一下、单元清掉重猜、别的设置不动', m.book === 'bsd1b' && !('unit' in m) && m.pick === 'as3' && m.kind === 'book', m)
  const z = s.get(SZ)
  ok('识字换成统编一下、从第 1 课', z.book === 'rj1b' && z.lesson === 1 && z.perWeek === 100, z)
  ok('写字跟着换、从自动的那一课', z.xieBook === 'rj1b' && z.xieLesson === 0, z)
}
{
  const s = mem({ [MODE]: { kind: 'book', book: 'rj1a', unit: 4 }, [SZ]: { book: 'rj1a', lesson: 20, xieBook: 'rj1a', xieLesson: 7 } })
  P.apply(s, { grade: 1, term: 'a', math: 'rj' })
  ok('课本没变：单元、课都不动', s.get(MODE).unit === 4 && s.get(SZ).lesson === 20 && s.get(SZ).xieLesson === 7)
  P.apply(s, { grade: 1, term: 'a', math: 'rj' }, { mathUnit: 2, yuwenLesson: 9 })
  ok('弹框里选了学到哪：写进去', s.get(MODE).unit === 2 && s.get(SZ).lesson === 9)
  ok('选了学到哪：记下改的时间', s.get('sumsum:progress-at:v1').math > 0 && s.get('sumsum:progress-at:v1').yuwen > 0)
}
{
  const s = mem({ [SZ]: { book: 'hongen', lesson: 0, xieBook: 'rj1a' } })
  P.apply(s, { grade: 1, term: 'b', math: 'rj' })
  ok('认字用某恩：认字不动，写字照样跟档案', s.get(SZ).book === 'hongen' && s.get(SZ).xieBook === 'rj1b', s.get(SZ))
  ok('口算没用过：不凭空建设置', s.get(MODE) === null)
}
{
  const s = mem()
  P.apply(s, { grade: 1, term: 'a', math: 'bsd' }, { mathUnit: 3 })
  ok('新用户在弹框里选了数学单元：建一份口算设置（按难度不变，课本和单元记下）', s.get(MODE).book === 'bsd1a' && s.get(MODE).unit === 3 && s.get(MODE).kind === 'level', s.get(MODE))
}

/* --- 三周没改「学到哪」的提醒 --- */
{
  const now = Date.UTC(2026, 11, 20)
  const s = mem({ [MODE]: { kind: 'book', book: 'rj1a', unit: 4 }, [SZ]: { book: 'rj1a', lesson: 20 } })
  ok('没档案：不提醒', P.stale(s, now).length === 0)
  P.save(s, { grade: 1, term: 'a', math: 'rj' })
  ok('第一次看：从现在算起，不提醒', P.stale(s, now).length === 0 && s.get('sumsum:progress-at:v1').math === now)
  ok('20 天：不提醒', P.stale(s, now + 20 * DAY).length === 0)
  ok('22 天：数学、语文都提醒', JSON.stringify(P.stale(s, now + 22 * DAY)) === JSON.stringify(['math', 'yuwen']))
  P.touch(s, 'math', now + 22 * DAY)
  ok('数学改过了：只剩语文', JSON.stringify(P.stale(s, now + 23 * DAY)) === JSON.stringify(['yuwen']))
  s.set(MODE, { kind: 'level', book: 'rj1a' })
  s.set(SZ, { book: 'hongen' })
  ok('口算按难度、识字用某恩：都不提醒', P.stale(s, now + 60 * DAY).length === 0)
}

/* --- 按日期自动升年级、换学期（2026-11-29 二期） --- */
const D = (y, m, d) => new Date(y, m - 1, d, 12).getTime()
{
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  ok('9 月 1 日是新学年上学期', eq(P.period(D(2026, 9, 1)), { y: 2026, term: 'a' }))
  ok('8 月 31 日还是上一学年下学期', eq(P.period(D(2026, 8, 31)), { y: 2025, term: 'b' }))
  ok('2 月 14 日还是上学期', eq(P.period(D(2027, 2, 14)), { y: 2026, term: 'a' }))
  ok('2 月 15 日换下学期', eq(P.period(D(2027, 2, 15)), { y: 2026, term: 'b' }))
  ok('11 月选一年级上学期：今年入学、不算手动', eq(P.pick(1, 'a', D(2026, 11, 29)), { enroll: 2026, manual: null }))
  ok('11 月选二年级上学期：去年入学', P.pick(2, 'a', D(2026, 11, 29)).enroll === 2025)
  const sum = P.pick(1, 'a', D(2026, 8, 10))
  ok('8 月选一年级上学期：马上入学（今年），手动管到 9 月 1 日', sum.enroll === 2026 && sum.manual.until === '2026-09-01', sum)
  const slow = P.pick(1, 'a', D(2027, 3, 10))
  ok('3 月还选上学期（进度慢）：入学年份不往后推，手动管到 9 月 1 日', slow.enroll === 2026 && slow.manual.until === '2027-09-01', slow)
  ok('还没到入学：按一年级上学期', eq(P.effective({ enroll: 2027 }, D(2026, 8, 10)), { grade: 1, term: 'a' }))
}
{
  const s = mem({ [MODE]: { kind: 'book', book: 'rj1a', unit: 4 }, [SZ]: { book: 'rj1a', lesson: 20, xieBook: 'rj1a', xieLesson: 7 } })
  P.save(s, { grade: 1, term: 'a', math: 'rj' }, D(2026, 11, 29))
  ok('2 月 14 日：还是上学期、不提醒', P.get(s, D(2027, 2, 14)).term === 'a' && !P.notice(s, D(2027, 2, 14)))
  const k = P.get(s, D(2027, 2, 15))
  ok('2 月 15 日：自动换成下学期', k.grade === 1 && k.term === 'b', k)
  ok('换学期：数学课本换成一下、单元清掉', s.get(MODE).book === 'rj1b' && !('unit' in s.get(MODE)), s.get(MODE))
  ok('换学期：识字、写字换成一下', s.get(SZ).book === 'rj1b' && s.get(SZ).lesson === 1 && s.get(SZ).xieBook === 'rj1b', s.get(SZ))
  const n = P.notice(s, D(2027, 2, 16))
  ok('换学期：今天页有提醒，第二天还在', n && n.to === '1b' && n.on === '2027-02-15' && /一年级下册/.test(n.text), n)
  P.dismiss(s)
  ok('点了知道了：提醒没了', !P.notice(s, D(2027, 2, 16)))
  s.set(MODE, Object.assign(s.get(MODE), { unit: 2 }))
  P.get(s, D(2027, 3, 1))
  ok('换过以后再打开：不再换、不动单元', s.get(MODE).unit === 2)
  setReady(G1)
  const g2 = P.get(s, D(2027, 9, 1))
  ok('9 月 1 日：升二年级上学期', g2.grade === 2 && g2.term === 'a', g2)
  ok('二年级课本还没做：照一年级下册出', P.mathBook(g2) === 'rj1b' && P.yuwenBook(g2) === 'rj1b' && /正在做/.test(P.notReadyNote(g2)))
  ok('升到没做的年级：提醒说正在做', /二年级上册的课本正在做/.test(P.notice(s, D(2027, 9, 1)).text), P.notice(s, D(2027, 9, 1)).text)
  P.save(s, g2, D(2027, 9, 2))
  ok('家长保存过档案：提醒没了', !P.notice(s, D(2027, 9, 2)))
  setReady(REAL)
}
{
  const s = mem()
  P.save(s, { grade: 1, term: 'b', math: 'rj' }, D(2026, 11, 29))
  ok('手动选了下学期：到 2 月 15 日照常、不重复提醒', P.get(s, D(2027, 2, 15)).term === 'b' && !P.notice(s, D(2027, 2, 15)))
  ok('手动改过期后删掉', !P.get(s, D(2027, 2, 15)).manual)
  const t = mem()
  P.save(t, { grade: 1, term: 'a', math: 'rj' }, D(2026, 8, 10))
  const k = P.get(t, D(2026, 9, 1))
  ok('暑假选的一年级上学期：9 月 1 日还是一年级上学期、不提醒', k.grade === 1 && k.term === 'a' && !P.notice(t, D(2026, 9, 1)), k)
}
{
  const s = mem({ 'sumsum:profile:v1': { v: 1, cur: 0, kids: [{ grade: 1, term: 'a', math: 'bsd' }] } })
  const k = P.get(s, D(2026, 11, 29))
  ok('老档案（没入学年份）：补成今年入学、不提醒、写回去', k.enroll === 2026 && !P.notice(s, D(2026, 11, 29)) && s.data['sumsum:profile:v1'].kids[0].enroll === 2026, k)
  const t = mem({ 'sumsum:profile:v1': { v: 1, cur: 0, kids: [{ grade: 1, term: 'b', math: 'rj' }] } })
  const k2 = P.get(t, D(2026, 11, 29))
  ok('老档案 11 月就选了下学期：算手动改、照旧是下学期', k2.term === 'b' && k2.manual && k2.manual.until === '2027-02-15', k2)
}

/* --- 按板块分做好了哪几册（2026-11-30：二年级口算、识字写字先做） --- */
{
  require('../js/kousuan-tags.js'); require('../js/shizi-rj-data.js'); require('../js/math-cards.js'); require('../js/fuxi-core.js'); require('../js/fuxi-g2.js')
  const S = globalThis.SumSum
  const has = {
    kousuan: id => !!S.kousuanTags.BOOKS[id],
    cards: id => !!S.kousuanTags.BOOKS[id] && S.mathCards.bookCards(id).length > 0,
    fuxi: id => !!(S.fuxi.SCOPES[id] || S.fuxiG2.SCOPES[id]),
    shizi: id => !!S.shiziRjData.BOOKS[id],
    xie: id => !!(S.shiziRjData.BOOKS[id] && S.shiziRjData.BOOKS[id].xie)
  }
  Object.keys(P.READY).forEach(a => P.READY[a].forEach(id => ok('READY 里的 ' + a + ' ' + id + ' 数据里真有', has[a] && has[a](id))))

  const saved = JSON.parse(JSON.stringify(P.READY))
  setReady(G1)
  P.READY.kousuan.push('bsd2a')
  const k = { grade: 2, term: 'a', math: 'bsd' }
  ok('口算做了北师大二上：口算照二上', P.mathBook(k) === 'bsd2a' && P.readyFor(k, 'kousuan') && P.waitTag(k, 'kousuan') === '')
  ok('知识点卡还没做：退回北师大一下、注明', P.mathBook(k, 'cards') === 'bsd1b' && /二年级上册的课本正在做/.test(P.waitTag(k, 'cards')))
  ok('复习卷：退回做好的最后一册（一上）', P.mathBook(k, 'fuxi') === 'bsd1a')
  ok('人教版二上口算没做：照人教一下', P.mathBook({ grade: 2, term: 'a', math: 'rj' }) === 'rj1b')
  P.READY.kousuan.push('rj2a')
  ok('二下没做、二上做了：口算照二上', P.mathBook({ grade: 2, term: 'b', math: 'rj' }) === 'rj2a' && P.mathBook({ grade: 2, term: 'b', math: 'bsd' }) === 'bsd2a')
  P.READY.kousuan.pop()
  ok('有一样做好了：今天页放「去选学到哪」', P.anyReady(k) && !P.anyReady({ grade: 2, term: 'a', math: 'rj' }))
  const note = P.notReadyNote(k)
  ok('还差识字写字：说清哪几样在做', /^识字、写字的二年级上册还在做，先按一年级下册出题/.test(note), note)
  const s = mem({ 'sumsum:profile:v1': { v: 1, cur: 0, kids: [{ grade: 1, term: 'b', math: 'bsd', enroll: 2026, at: '1b' }] }, [MODE]: { kind: 'book', book: 'bsd1b', unit: 5 }, [SZ]: { book: 'rj1b', lesson: 20, xieBook: 'rj1b', xieLesson: 3 } })
  P.get(s, D(2027, 9, 1))
  ok('9 月 1 日升二年级：口算换成北师大二上、识字写字照一下', s.get(MODE).book === 'bsd2a' && s.get(SZ).book === 'rj1b' && s.get(SZ).xieBook === 'rj1b', [s.get(MODE), s.get(SZ)])
  const t = P.notice(s, D(2027, 9, 1)).text
  ok('提醒：口算按二上、识字写字还在做', /口算从今天起按二年级上册出题/.test(t) && /识字、写字的二年级上册还在做/.test(t), t)
  P.READY.shizi.push('rj2a'); P.READY.xie.push('rj2a')
  ok('三样都做好：没有「正在做」', P.notReadyNote(k) === '' && P.yuwenBook(k) === 'rj2a' && P.yuwenBook(k, 'xie') === 'rj2a')
  Object.keys(saved).forEach(a => { P.READY[a].length = 0; saved[a].forEach(x => P.READY[a].push(x)) })
}

console.log(fail ? '\n' + fail + ' 处问题' : '✓ 孩子档案 ' + pass + ' 项全部通过')
process.exit(fail ? 1 : 0)
