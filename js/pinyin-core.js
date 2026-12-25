;(function (root) {
  'use strict'

  const D = root.SumSum.pinyinData

  function dateKey(date = new Date()) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map(value => String(value).padStart(2, '0')).join('-')
  }

  function addDays(date, days) {
    const time = new Date(date + 'T12:00:00Z')
    time.setUTCDate(time.getUTCDate() + days)
    return time.toISOString().slice(0, 10)
  }

  function hash(value) {
    return Array.from(value).reduce((seed, char) => (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0, 0)
  }

  function makeSheet(date, state, options = {}) {
    const due = D.order.concat(D.legacy || []).filter(id => state[id]?.due && state[id].due <= date)
      .sort((a, b) => state[a].due.localeCompare(state[b].due))
    const unseen = D.order.filter(id => !state[id]?.observed)
    const focus = options.focus || due[0] || unseen[0]
    if (!D.directions[focus]) return null

    const direction = D.directions[focus]
    const groups = []
    const cards = []
    const id = options.id || date + '-daily'
    let number = 0
    let normalCount = 0

    function choose(directionId, exclude = [], initial = false) {
      const variants = D.directions[directionId].samples
      const offset = initial ? 0 : hash(date + directionId) % variants.length
      const ordered = variants.slice(offset).concat(variants.slice(0, offset))
      const previous = state[directionId]?.accepted || state[directionId]?.examples || []
      const overlaps = (variant, samples) => variant.filter(text => samples.includes(text)).length
      return ordered.slice().sort((a, b) =>
        overlaps(a, exclude) - overlaps(b, exclude) ||
        overlaps(a, previous) - overlaps(b, previous) ||
        (a.join('/') === previous.join('/')) - (b.join('/') === previous.join('/')))[0]
    }

    function group(directionId, label, samples, phase, pass = false) {
      const dir = D.directions[directionId]
      const entry = {
        id: 'g' + (groups.length + 1), direction: directionId, label, phase, pass,
        items: samples.map(text => {
          const answer = dir.kind === 'write' ? D.writtenAnswers[text] :
            directionId === 'words' ? D.vocabulary.find(word => word.pinyin === text)?.hanzi : undefined
          const item = { id: String(++number), text, kind: dir.kind }
          return answer ? { ...item, answer } : item
        })
      }
      groups.push(entry)
      if (phase === 'independent') normalCount += entry.items.length
      return entry
    }

    function branch(directionId, samples, ref) {
      const dir = D.directions[directionId]
      const alternatives = Array.from(new Set(choose(directionId, samples).filter(text => !samples.includes(text))))
      const firstLetters = directionId === 'letters'
      const size = firstLetters ? 4 : 2
      const same = list => list.slice(0, size).join('/') === samples.slice(0, size).join('/')
      let candidates = alternatives.length >= 2 ? alternatives : choose(directionId, samples)
      // Re-test must never repeat the exact paper above; with only a few letters, at least reorder them.
      if (same(candidates)) {
        candidates = dir.samples.find(variant => variant.length >= size && !same(variant)) ||
          samples.slice().reverse()
      }
      const items = candidates.slice(0, size)
      const entry = group(directionId, dir.label, items, 'check')
      cards.push({ group: entry.id, startsAt: ref?.id, label: dir.label, tip: dir.tip, demo: dir.demo, guide: dir.guide,
        ...(dir.teach ? { teach: dir.teach } : {}) })
      if (firstLetters) {
        cards.at(-1).probe = '从四个备选字母里挑两个复核，优先选刚才卡住的字母及容易和它混的字母。其余题可跳过。'
      }
    }

    const first = focus === 'letters'
    const leadsWithTeaching = options.mode === 'lesson'
    const primary = choose(focus, [], first && !state.letters?.observed)
    const main = group(focus, first ? '大声读出字母' : direction.label, primary, 'independent', true)
    let application
    if (first && !leadsWithTeaching) {
      application = group('blend', '拼一拼', choose('blend', [], !state.blend?.observed), 'independent', true)
    }

    /* 题量（2026-12-02 站长定）：最多 10 道（到期的复习算在里面）；卡住才做的「换题再试」不算 */
    if (!leadsWithTeaching) {
      const included = new Set(groups.map(entry => entry.direction))
      const total = () => groups.reduce((n, g) => n + g.items.length, 0)
      for (const next of due) {
        if (included.has(next)) continue
        const samples = choose(next)
        if (total() + samples.length > 10) continue
        group(next, '复习 · ' + D.directions[next].label, samples, 'independent', true)
        included.add(next)
      }
      /* 2026-12-08 去掉了末尾的「试一试」（摸没练过的方向）：每日一张改走 daily()，这里只剩专题、课程里点开的一项 */
    }

    if (leadsWithTeaching) {
      cards.push({ label: direction.label, tip: direction.tip, demo: direction.demo, guide: direction.guide,
        ...(direction.teach ? { teach: direction.teach } : {}) })
    } else {
      branch(focus, primary, main)
      if (application) {
        branch('blend', application.items.map(item => item.text), application)
        cards[cards.length - 1].probe = '先让孩子单认卡住的音节里的声母和韵母，再看卡在哪一步。'
      } else if (direction.kind === 'blend') {
        cards[0].probe = '先让孩子单认音节里的声母和韵母，再看卡在哪一步。'
      }
    }
    const reason = first && !state.letters?.observed ? '先看看四个容易认混的字母' :
      state[focus]?.due <= date ? state[focus].reason : '第一次练「' + direction.label + '」，先看看孩子掌握得怎样'

    return { id, date, focus, title: direction.label, reason, mode: options.mode || 'daily',
      version: D.version, groups, cards }
  }

  function derive(sheets, marks, date) {
    const days = Object.create(null)
    function evidence(direction, day) {
      days[direction] ||= Object.create(null)
      return days[direction][day] ||= { pass: null, failure: null, attempted: false, examples: null }
    }

    for (const sheet of sheets) {
      if (sheet.date > date) continue
      for (const group of sheet.groups) {
        const records = group.items.map(item => marks[sheet.id]?.[item.id])
        if (!records.some(record => record && ['ok', 'hint', 'miss'].includes(record.result))) continue
        const entry = evidence(group.direction, sheet.date)
        entry.attempted = true
        const examples = group.items.map(item => item.text)
        if (group.pass && records.every(record => record?.result === 'ok')) entry.pass = examples
        if (group.phase !== 'check') entry.examples = examples
        group.items.forEach((item, index) => {
          const mark = records[index]
          if (mark?.result !== 'hint' && mark?.result !== 'miss') return
          if (item.kind === 'shape' && mark.heard) {
            const pair = D.shapes.find(([, a, b]) =>
              (a === item.text && b === mark.heard) || (b === item.text && a === mark.heard))
            if (pair && pair[0] !== group.direction) {
              evidence(pair[0], sheet.date).failure = '上次把 ' + item.text + ' 读成了 ' + mark.heard
              if (group.direction === 'letters') {
                entry.targeted = true
                return
              }
            }
          }
          if (mark.tone && item.kind !== 'shape' && item.kind !== 'write' && group.direction !== 'tones') {
            evidence('tones', sheet.date).failure = '上次读 ' + item.text + ' 时声调有误'
            entry.targeted = true
            return
          }
          entry.failure = '上次 ' + item.text + (mark.result === 'hint' ? ' 需要提示' :
            item.kind === 'write' ? ' 没写对' : ' 没读出') + '，今天换题再试'
        })
      }
    }

    const state = Object.create(null)
    for (const [id, history] of Object.entries(days)) {
      const direction = D.directions[id]
      const result = { observed: false, streak: 0, due: null, reason: '', examples: [] }
      let accepted = []
      for (const day of Object.keys(history).sort()) {
        const entry = history[day]
        if (entry.examples) result.examples = entry.examples
        if (entry.failure) {
          result.observed = true
          result.streak = 0
          result.due = addDays(day, 1)
          result.reason = entry.failure
          accepted = []
        } else if (entry.pass && result.streak < 2 &&
           (!accepted.length || (['shape', 'letter', 'whole'].includes(direction.kind)
             ? entry.pass.join('/') !== accepted.join('/')
             : entry.pass.every(sample => !accepted.includes(sample))))) {
          result.observed = true
          result.streak++
          accepted = entry.pass
          result.due = result.streak === 2 ? null : addDays(day, 2)
          result.reason = '上次独立读写通过，今天换题确认'
        } else if ((entry.attempted || entry.targeted) && result.streak < 2 && !result.due) {
          result.observed = true
          result.due = addDays(day, entry.targeted ? 2 : 1)
          result.reason = '上次只观察了一部分，今天再确认'
        }
      }
      if (accepted.length) result.accepted = accepted
      state[id] = result
    }
    return state
  }

  function confirmRange(group, current, last, skipped = []) {
    const position = group.items.findIndex(item => item.id === last)
    return Object.fromEntries(group.items.map((item, index) => {
      const prior = current[item.id]
      const result = index <= position && !skipped.includes(item.id)
        ? (prior?.result === 'hint' || prior?.result === 'miss' ? prior : { result: 'ok' })
        : { result: 'unpracticed' }
      return [item.id, result]
    }))
  }

  /* 卷号：印在纸上、家长对着找，所以要短、要好认。月日 + 4 位码（去掉 0 O 1 I L 这类易混字符），
     两台设备同一天各自离线出卷也几乎不会撞（31^4 ≈ 92 万）；本机已有的卷号撞上就重抽 */
  const ID_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
  function makeId(date, taken, random = Math.random) {
    const prefix = date.slice(5, 7) + date.slice(8, 10) + '-'
    for (let tries = 0; ; tries++) {
      let code = ''
      for (let i = 0; i < 4; i++) code += ID_CHARS[Math.floor(random() * ID_CHARS.length) % ID_CHARS.length]
      const id = prefix + code
      if (!taken.has(id) || tries > 50) return id
    }
  }


  /* ======================================================================
   * 改版前（2026-12-08～12-25）的每日一张：按课本 14 课 摸底 → 重学 → 难点 → 保持。
   * 出卷已经换成 js/pinyin-course.js（25 课）。这里只留三样：读懂老卷子的进度（course，新课接着用）、
   * 老卷子换一批词（redraw）、音节算第几课（syllableLesson，老 14 课的课号）。
   * ====================================================================== */
  const SY = root.SumSum.pinyinSyllables
  const LESSON_OF = { a: 1, o: 1, e: 1, i: 2, u: 2, 'ü': 2, b: 3, p: 3, m: 3, f: 3, d: 4, t: 4, n: 4, l: 4, g: 5, k: 5, h: 5,
    j: 6, q: 6, x: 6, z: 7, c: 7, s: 7, zh: 8, ch: 8, sh: 8, r: 8, y: 9, w: 9, ai: 10, ei: 10, ui: 10, ao: 11, ou: 11, iu: 11,
    ie: 12, 'üe': 12, er: 12, an: 13, en: 13, in: 13, un: 13, 'ün': 13, ang: 14, eng: 14, ing: 14, ong: 14 }

  /* 一个音节要学到第几课才认得全：声母、韵母各查一课；ia / uan 这类拆成介音 + 学过的韵母；j q x y 后的 u 是 ü */
  function syllableLesson(text) {
    const bare = text.toLowerCase().normalize('NFD').replace(/[̀́̄̌]/g, '').normalize('NFC')
    if (bare === 'er') return 12
    const part = SY.split(text)
    if (!part) return null
    let final = part.final
    if (['j', 'q', 'x', 'y'].includes(part.initial) && final.startsWith('u')) final = 'ü' + final.slice(1)
    let need = LESSON_OF[final]
    if (!need) {
      const medial = ['i', 'u', 'ü'].find(m => final.startsWith(m) && LESSON_OF[final.slice(1)])
      if (!medial) return null
      need = Math.max(LESSON_OF[medial], LESSON_OF[final.slice(1)])
    }
    return Math.max(need, part.initial ? LESSON_OF[part.initial] : 0)
  }

  /* 词表按「学到第几课才读得了」分好：第 k 课的词 = 用到第 k 课的字母、别的都是前面学过的 */
  const WORDS = D.vocabulary.map(word => {
    const levels = word.pinyin.split(' ').map(syllableLesson)
    return levels.includes(null) ? null : { text: word.pinyin, answer: word.hanzi, lesson: Math.max(...levels) }
  }).filter(Boolean)

  function lessonLetters(k) {
    return D.lessons[k - 1].label.split(' ')
  }
  function mainDirection(k) {
    return D.lessons[k - 1].directions[0]
  }
  /* 第 1、2 课还拼不出词：读带调的单韵母（课本这两课也是这样） */
  function toned(k) {
    return Array.from(new Set(D.directions[mainDirection(k)].samples.flat()))
  }

  function pick(list, n, seed, avoid = []) {
    const order = list.slice().sort((a, b) => hash(seed + a) - hash(seed + b))
    return order.filter(x => !avoid.includes(x)).concat(order.filter(x => avoid.includes(x))).slice(0, n)
  }

  function wordItem(text) {
    const word = WORDS.find(entry => entry.text === text)
    return { text, kind: 'word', answer: word?.answer, lesson: word?.lesson, pool: 'W:' + word?.lesson }
  }
  function toneItem(text, k) {
    return { text, kind: 'tone', lesson: k, pool: 'T:' + k }
  }

  function rated(sheet, marks) {
    return Object.values(marks[sheet.id] || {}).some(mark => ['ok', 'miss', 'hint'].includes(mark?.result))
  }
  function resultOf(sheet, marks, item) {
    const result = marks[sheet.id]?.[item.id]?.result
    return result === 'ok' ? 'ok' : result === 'miss' || result === 'hint' ? 'miss' : null
  }

  /* 词语错在哪一课（2026-12-13 按字点）：打分时点了词里的哪几个音（mark.syl），就按这几个音里学得最晚的那课算；
     没点到音（整题点、老记录）照旧按整个词 */
  function missLesson(item, mark) {
    const syl = Array.isArray(mark?.syl) ? mark.syl : []
    if (item.kind !== 'word' || !syl.length) return item.lesson
    const parts = item.text.split(' ')
    const levels = syl.map(i => syllableLesson(parts[i] || '')).filter(Boolean)
    return levels.length ? Math.max(...levels) : item.lesson
  }

  /* 进度：只看 date 之前带 plan、没有 v 的老每日卷 */
  function course(sheets, marks, date) {
    const list = sheets.filter(sheet => sheet.plan && !sheet.plan.v && sheet.mode === 'daily' && sheet.date < date)
      .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    const tested = Object.create(null)
    const taught = new Set()
    const hard = new Set()
    const pool = Object.create(null)
    const wrongLessons = new Set()
    const recent = []
    let last = null
    for (const sheet of list) {
      if (!rated(sheet, marks)) continue
      last = sheet.date
      if (sheet.plan.stage === 'lesson') taught.add(sheet.plan.lesson)
      if (sheet.plan.stage === 'hard') hard.add(sheet.plan.lesson)
      for (const group of sheet.groups) {
        for (const item of group.items) {
          const result = resultOf(sheet, marks, item)
          if (!result) continue
          if (sheet.plan.stage === 'placement' && group.lesson) {
            tested[group.lesson] = tested[group.lesson] === 'weak' || result === 'miss' ? 'weak' : 'ok'
          }
          if (sheet.date >= addDays(date, -7)) recent.push(item.text)
          if (!item.pool) continue
          const entry = pool[item.pool]
          if (result === 'miss') {
            const lesson = missLesson(item, marks[sheet.id][item.id])
            /* 难点只看第一遍（摸底、重学）错在哪课；之后错的只进错题池，不再整课回炉 */
            if (lesson && !group.review && ['placement', 'lesson'].includes(sheet.plan.stage)) wrongLessons.add(lesson)
            const key = lesson !== item.lesson && item.kind === 'word' ? 'W:' + Math.max(3, lesson) : item.pool
            const old = pool[key]
            pool[key] = { key, kind: item.kind, text: item.text, lesson: item.kind === 'word' ? Math.max(3, lesson) : lesson,
              stage: 1, due: addDays(sheet.date, 1), n: (old?.n || 0) + 1 }
          } else if (entry && entry.stage > 0 && sheet.date >= entry.due) {
            /* 到期了才算复查（没到期碰巧做对不算），同口算：第二天对了隔 3 天再查，再对就出池 */
            if (entry.stage === 1) Object.assign(entry, { stage: 2, due: addDays(sheet.date, 3) })
            else Object.assign(entry, { stage: 0, due: null })
          }
        }
      }
    }
    const due = Object.values(pool).filter(entry => entry.stage > 0 && entry.due <= date)
      .sort((a, b) => a.due.localeCompare(b.due) || a.key.localeCompare(b.key))
    const open = Object.values(pool).filter(entry => entry.stage > 0)
    return { tested, taught, hard, pool, due, open, wrongLessons, recent, last }
  }

  /* 今天页「重新生成」（2026-12-23 站长定：只换题，不换知识点）：同一张卷换一批词。
     词换同一课的词，带调韵母、对照的音节换同一课同一组的；没别的可换就留原题；错题复习里的字母要考原题，不换。
     seed 每次不同，newId 是新卷号（打印过的旧卷和新卷不能共用一个号） */
  function redraw(sheet, seed, newId) {
    const old = new Set(sheet.groups.flatMap(g => g.items.map(item => item.text)))
    const used = new Set(old)
    function swap(group, item) {
      let list = []
      if (item.kind === 'word') list = WORDS.filter(word => word.lesson === item.lesson).map(word => word.text)
      else if (item.kind === 'tone') list = toned(item.lesson)
      else if (group.review) return item
      else if (item.kind === 'letter') list = lessonLetters(item.lesson)
      else list = D.directions[group.direction].samples.flat()
      const text = pick(list.filter(x => !used.has(x)), 1, 'redraw' + seed + item.id)[0]
      if (!text) return item
      used.add(text)
      const next = item.kind === 'word' ? wordItem(text) : item.kind === 'tone' ? toneItem(text, item.lesson)
        : { text, kind: item.kind, lesson: item.lesson, pool: 'L:' + text }
      return { ...next, id: item.id }
    }
    return { ...sheet, id: newId, groups: sheet.groups.map(group => ({ ...group, items: group.items.map(item => swap(group, item)) })) }
  }

  root.SumSum.pinyin = { dateKey, addDays, makeSheet, derive, confirmRange, makeId, redraw, course, syllableLesson, WORDS }
})(typeof window !== 'undefined' ? window : globalThis)
