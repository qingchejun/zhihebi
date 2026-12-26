;(function (root) {
  'use strict'

  const S = root.SumSum
  const SHEET = 'sumsum:pinyin:sheet:v1:'
  const MARK = 'sumsum:pinyin:mark:v1:'
  const SETTINGS = 'sumsum:pinyin:settings:v1'
  const KNOW = 'sumsum:pinyin:learned:v1' /* 家长标的「已学」（2026-12-26）：{ v, on: { 课号: 日期 }, off: { 课号: 日期 }, asked } */

  /* 孩子的年级从档案里取，不另存 */
  function readKnow(storage) {
    let saved = null
    let grade = null
    try { saved = JSON.parse(storage.getItem(KNOW)) } catch (error) { /* 坏了就当没标过 */ }
    try { grade = S.profile && S.store ? S.profile.get(S.store)?.grade : null } catch (error) { /* 没有档案 */ }
    const map = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {}
    return { on: { ...map(saved?.on) }, off: { ...map(saved?.off) }, asked: saved?.asked ? 1 : 0, grade: grade || null }
  }
  function saveKnow(know) {
    S.store.set(KNOW, { v: 1, on: know.on, off: know.off, asked: know.asked ? 1 : 0 })
  }

  function validSheet(value, key) {
    return value && typeof value.id === 'string' && typeof value.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(value.date) && Number.isFinite(Date.parse(value.date)) &&
      key === SHEET + value.date + ':' + value.id &&
      S.pinyinData.directions[value.focus] && Array.isArray(value.cards) &&
      value.cards.every(card => card && Array.isArray(card.guide)) &&
      Array.isArray(value.groups) && value.groups.length > 0 &&
      value.groups.every(group => group && S.pinyinData.directions[group.direction] &&
        Array.isArray(group.items) && group.items.length > 0 &&
        group.items.every(item => item && typeof item.id === 'string' && typeof item.text === 'string'))
  }

  function read(storage) {
    const sheets = []
    const marks = Object.create(null)
    if (!storage) return { sheets, marks, know: { on: {}, off: {}, asked: 0, grade: null } }
    try {
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index)
        if (!key || (!key.startsWith(SHEET) && !key.startsWith(MARK))) continue
        let value
        try { value = JSON.parse(storage.getItem(key)) } catch (error) { continue }
        if (key.startsWith(SHEET)) {
          if (validSheet(value, key)) sheets.push(S.pinyinCourse ? S.pinyinCourse.up(value) : value) /* 25 课时出的卷换成 31 课的课号 */
        } else if (value && ['ok', 'miss', 'hint', 'unpracticed'].includes(value.result)) {
          const [id, item] = key.slice(MARK.length).split(':')
          marks[id] ||= Object.create(null)
          marks[id][item] = value
        }
      }
    } catch (error) {
      // A restricted browser can still use the in-memory worksheet.
    }
    sheets.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
    return { sheets, marks, know: readKnow(storage) }
  }

  /* 今天的每日卷。课程、专题里点开的不算（2026-12-25：以前没出每日卷时会拿它们顶上） */
  function current(data, date) {
    const list = data.sheets.filter(sheet => sheet.date === date && sheet.mode === 'daily')
    return list.find(sheet => Object.values(data.marks[sheet.id] || {}).some(mark => mark.result !== 'unpracticed')) || list[0]
  }

  function saveSheet(sheet) {
    S.store.set(SHEET + sheet.date + ':' + sheet.id, sheet)
  }

  function saveMark(sheet, item, value) {
    const key = MARK + sheet.id + ':' + item
    const record = { ...value, date: sheet.date }
    S.store.set(key, record)
    S.store.stampNow([key])
    return record
  }

  S.pinyinStorage = { read, saveKnow, current, saveSheet, saveMark, SETTINGS }
})(typeof window !== 'undefined' ? window : globalThis)
