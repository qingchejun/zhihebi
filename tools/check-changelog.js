/* 更新记录（js/changelog.js）格式：日期合法、新的在前、不重复、每条都有内容。node 直跑。 */
'use strict'

var ok = 0, bad = 0
function check(name, cond, extra) {
  if (cond) { ok++; console.log('✓', name) }
  else { bad++; console.log('✗', name, extra === undefined ? '' : String(extra)) }
}

var list = require('../js/changelog.js').list
check('至少有一条', Array.isArray(list) && list.length > 0)
var badDate = list.filter(function (e) {
  return !/^\d{4}-\d{2}-\d{2}$/.test(e.date) || isNaN(Date.parse(e.date + 'T00:00:00Z'))
})
check('日期都是 YYYY-MM-DD', badDate.length === 0, badDate.map(function (e) { return e.date }))
var order = list.every(function (e, i) { return i === 0 || list[i - 1].date > e.date })
check('新的在前，同一天只一条', order)
var empty = list.filter(function (e) {
  return !Array.isArray(e.items) || !e.items.length ||
    e.items.some(function (t) { return typeof t !== 'string' || !t.trim() || /[<>]/.test(t) })
})
check('每条有内容、不夹 HTML', empty.length === 0, empty.map(function (e) { return e.date }))

/* 只写重点（2026-12-23 站长定）：超了就说明在罗列 */
var many = list.filter(function (e) { return e.items.length > 3 })
check('一天最多 3 条', many.length === 0, many.map(function (e) { return e.date }))
var all = [].concat.apply([], list.map(function (e) { return e.items }))
var long = all.filter(function (t) { return t.length > 45 })
check('一条最多 45 个字', long.length === 0, long)
var promo = all.filter(function (t) { return /早鸟|优惠|价格|涨价|降价|\d 元|隐私说明/.test(t) })
check('不写价格、促销和隐私说明的改动', promo.length === 0, promo)

console.log('\n' + ok + ' passed, ' + bad + ' failed')
process.exit(bad ? 1 : 0)
