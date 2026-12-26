// Spindle scopes chat access to the sender. Limit replies to the requesting session.
const pending = new Map()
async function bookmarks(userId, req) {
  const path = 'marks-' + req.chat + '.json'
  const marks = await spindle.userStorage.getJson(path, {userId, fallback: []})
  if (!Array.isArray(marks)) throw Error('저장된 책갈피를 읽을 수 없어요.')
  if (req.action === 'list') return marks
  const title = String(req.title || '').trim().slice(0,100)
  const found = marks.findIndex(m => m.id === req.id)
  if (req.action === 'add' && title && typeof req.text === 'string' && req.text.trim() &&
      typeof req.message === 'string' && req.whole === true) {
    const {message, text} = req
    if (marks.some(m => m.message === message && m.whole))
      throw Error('이미 저장한 메시지예요.')
    marks.unshift({id:req.token, title, message, text, whole:true})
  } else if (req.action === 'remove' && found >= 0) marks.splice(found,1)
  else if (req.action === 'rename' && found >= 0 && title) marks[found].title = title
  else throw Error('목록을 다시 열고 확인해 주세요.')
  await spindle.userStorage.setJson(path, marks, {userId})
  return marks
}
// 가계부: 메시지마다 한 줄, 최근 3000턴까지. 넘으면 오래된 것부터 달마다 채팅별 합계로 접습니다.
// 접은 기록: {cut: 접은 것 중 가장 늦은 시각, m: {'2026-10': {채팅: {w, n:턴, p:금액 있는 턴, won, usd:환율 없던 달러, sum:전체 달러, in, out}}}}
// cut 이하의 답장은 이미 접혀 있으므로 다시 세지 않습니다.
const last = e => Math.max(...Object.keys(e.s).map(Number))
async function folded(userId) {
  const old = await spindle.userStorage.getJson('ledger-old.json', {userId, fallback: {}})
  if (!old || typeof old !== 'object' || Array.isArray(old)) throw Error('지난 기록을 읽을 수 없어요.')
  return {cut: Number(old.cut) || 0, m: old.m && typeof old.m === 'object' && !Array.isArray(old.m) ? old.m : {}}
}
function fold(old, rows, shift) {
  for (const [, e] of rows) {
    const at = last(e), month = new Date(at - shift * 60000).toISOString().slice(0,7), chats = old.m[month] ||= {}
    const x = chats[e.c] ||= {w: '', n: 0, p: 0, won: 0, usd: 0, sum: 0, in: 0, out: 0}, all = Object.values(e.s), paid = all.filter(v => v[0] !== null)
    if (e.w) x.w = e.w
    x.n++
    if (paid.length) x.p++
    for (const v of paid) { x.sum += v[0]; if (v[1]) x.won += v[0] * v[1]; else x.usd += v[0] }
    for (const v of all) { x.in += v[2]; x.out += v[3] }
    old.cut = Math.max(old.cut, at)
  }
}
async function record(userId, value, zone) {
  const old = await folded(userId)
  const all = await spindle.userStorage.getJson('ledger.json', {userId, fallback: {}})
  if (!all || typeof all !== 'object' || Array.isArray(all)) throw Error('가계부를 읽을 수 없어요.')
  const amount = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null
  for (const [id, e] of Object.entries(value && typeof value === 'object' ? value : {}).slice(0,200)) {
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id) || !e?.s || typeof e.s !== 'object') continue
    const s = {}
    for (const [at, v] of Object.entries(e.s).slice(-60))
      if (/^\d{12,14}$/.test(at) && Array.isArray(v) && (Number(at) > old.cut || all[id]?.s?.[at])) s[at] = [amount(v[0]), amount(v[1]), amount(v[2]) || 0, amount(v[3]) || 0, String(v[4] || '').slice(0,120)]
    if (Object.keys(s).length) all[id] = {c: String(e.c || '').slice(0,128), w: String(e.w || '').slice(0,60), t: String(e.t || '').slice(0,70), s: {...all[id]?.s, ...s}}
  }
  // 접은 직후 저장이 끊겼다면 남아 있는 줄은 이미 합계에 든 것입니다.
  let kept = Object.entries(all).filter(([, e]) => last(e) > old.cut)
  if (kept.length > 3000) {
    const shift = Number.isInteger(zone) && Math.abs(zone) <= 900 ? zone : 0
    kept.sort((a,b) => last(b[1]) - last(a[1]))
    const edge = last(kept[3000][1]), gone = kept.filter(([, e]) => last(e) <= edge)
    kept = kept.filter(([, e]) => last(e) > edge)
    fold(old, gone.reverse(), shift)
    await spindle.userStorage.setJson('ledger-old.json', old, {userId})
  }
  await spindle.userStorage.setJson('ledger.json', Object.fromEntries(kept), {userId})
}
// 비우기: 달 합계만, 또는 전부. cut 을 남겨 두어 비운 답장을 다시 세지 않습니다.
async function wipe(userId, everything) {
  const old = await folded(userId), all = everything ? await spindle.userStorage.getJson('ledger.json', {userId, fallback: {}}) : {}
  const cut = everything ? Math.max(old.cut, Date.now(), ...Object.values(all || {}).filter(e => e?.s).map(last).filter(Number.isFinite)) : old.cut
  await spindle.userStorage.setJson('ledger-old.json', {cut, m: {}}, {userId})
  if (everything) await spindle.userStorage.setJson('ledger.json', {}, {userId})
  return cut
}
// 챕터가 새로 만들어졌는지: 요약된 마지막 메시지가 뒤로 옮겨 갔으면 그때의 맨 끝 메시지를 적어 둡니다.
// 그 메시지가 아직 맨 끝이면, 곧 요약 뒤로 아무 말도 하지 않았으면 '완성'입니다.
async function finished(userId, chat, all, edge, tail) {
  const book = await spindle.userStorage.getJson('chapters.json', {userId, fallback: {}}) || {}, was = book[chat], at = edge < 0 ? '' : all[edge].id
  if (was && was[0] === at) return !!tail && was[1] === tail
  const before = was?.[0] ? all.findIndex(m => m.id === was[0]) : -1
  const grew = !!was && edge >= 0 && (!was[0] || before >= 0 && edge > before)
  delete book[chat]; book[chat] = [at, grew ? tail : '']
  await spindle.userStorage.setJson('chapters.json', Object.fromEntries(Object.entries(book).slice(-300)), {userId})
  return grew && !!tail
}
const menuList = v => Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.length < 200).slice(0,60) : []
spindle.onFrontendMessage(async (req, userId, session) => {
  if (userId && session && typeof req?.token === 'string' && req.token.length <= 100) {
    if (req.action === 'menu-load') {
      const data = await spindle.userStorage.getJson('menu.json', {userId, fallback: null}).catch(() => null)
      spindle.sendToFrontend({token: req.token, data}, userId, {frontendSessionId: session})
      return
    }
    if (req.action === 'pages') {
      // 아직 챕터에 들어가지 않은 뒤쪽 메시지들의 길이만 돌려줍니다. 내용은 보내지 않습니다.
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(req.chat || '')) return
      try {
        const all = await spindle.chat.getMessages(req.chat, {light: true}), data = [], counts = m => !(m.role === 'system' || m.is_system || m.metadata?.lmb_excluded === true)
        let edge = -1
        for (let i = all.length - 1; i >= 0 && data.length < 2000; i--) {
          const m = all[i]
          if (!counts(m)) continue
          if (m.extra?.hidden) { edge = i; break }
          data.unshift(String(m.content || '').length)
        }
        const tail = all.findLast(counts), wait = tail?.role === 'user'
        const key = userId + '/chapters', task = (pending.get(key) || Promise.resolve()).catch(() => {}).then(() => finished(userId, req.chat, all, edge, tail?.id || ''))
        pending.set(key, task)
        let done = false
        try { done = await task } catch {} finally { if (pending.get(key) === task) pending.delete(key) }
        spindle.sendToFrontend({token: req.token, chat: req.chat, data, wait, done}, userId, {frontendSessionId: session})
      } catch {}
      return
    }
    if (req.action === 'led-load') {
      const data = await spindle.userStorage.getJson('ledger.json', {userId, fallback: {}}).catch(() => null)
      // 읽지 못했을 때는 빈 기록으로 답하지 않습니다. 화면이 잠시 뒤 다시 물어봅니다.
      const old = data && await folded(userId).catch(() => null)
      if (data && old) spindle.sendToFrontend({token: req.token, data: Object.fromEntries(Object.entries(data).filter(([, e]) => !old.cut || !e?.s || last(e) > old.cut)), old}, userId, {frontendSessionId: session})
      return
    }
    if (req.action === 'led-add' || req.action === 'led-clear') {
      const key = userId + '/ledger', clear = req.action === 'led-clear'
      if (clear && req.scope !== 'old' && req.scope !== 'all') return
      const task = (pending.get(key) || Promise.resolve()).catch(() => {}).then(() => clear ? wipe(userId, req.scope === 'all') : record(userId, req.value, req.zone))
      pending.set(key, task)
      let cut = null
      try { cut = await task } catch {} finally { if (pending.get(key) === task) pending.delete(key) }
      if (clear) spindle.sendToFrontend({token: req.token, data: cut}, userId, {frontendSessionId: session})
      return
    }
    if (req.action === 'cmd-load') {
      const data = await spindle.userStorage.getJson('commands.json', {userId, fallback: null}).catch(() => null)
      spindle.sendToFrontend({token: req.token, data}, userId, {frontendSessionId: session})
      return
    }
    if (req.action === 'cmd-save') {
      const {list, ids} = req.value || {}
      const names = (Array.isArray(list) ? list : []).slice(0,300).map(c => [String(c?.[0] || '').slice(0,80), String(c?.[1] || '').slice(0,20000)])
      const marks = Object.fromEntries(Object.entries(ids && typeof ids === 'object' ? ids : {}).filter(([k,n]) => k.length <= 128 && Number.isInteger(n) && names[n]).slice(-3000))
      await spindle.userStorage.setJson('commands.json', {list: names, ids: marks}, {userId}).catch(() => {})
      return
    }
    if (req.action === 'menu-save') {
      const {home, chat, pins, groups, led, lmb} = req.value || {}
      const named = Array.isArray(groups) ? groups.slice(0,8).map(g => ({name: String(g?.name || '').slice(0,20), ids: menuList(g?.ids), folded: g?.folded === true})) : []
      await spindle.userStorage.setJson('menu.json', {home: menuList(home), chat: menuList(chat), pins: menuList(pins), groups: named, led: led === true, lmb: {w: Math.floor(lmb?.w) || 8, l: lmb?.l >= 0 ? Math.floor(lmb.l) : 6, wu: lmb?.wu === 'tokens' ? 'tokens' : 'messages', lu: lmb?.lu === 'tokens' ? 'tokens' : 'messages', on: lmb?.on !== false, off: lmb?.off === true}}, {userId}).catch(() => {})
      return
    }
  }
  if (!userId || !session || !req || !/^[a-zA-Z0-9_-]{1,128}$/.test(req.chat || '') ||
      typeof req.token !== 'string' || req.token.length > 100) return
  const reply = data => spindle.sendToFrontend({token:req.token,...data},userId,{frontendSessionId:session})
  try {
    if (req.action === 'history') {
      const all = await spindle.chat.getMessages(req.chat,{light:true,includeExtra:false,ownMetadataOnly:true})
      let chunk = [], size = 0
      for (const {id,role,content} of all) {
        if (!content || role === 'system') continue
        chunk.push({id,role,content})
        size += content.length
        if (size >= 24000) { reply({chunk}); chunk = []; size = 0 }
      }
      reply({chunk,done:true})
    } else {
      const key = userId + '/' + req.chat
      const task = (pending.get(key) || Promise.resolve()).catch(()=>{}).then(()=>bookmarks(userId,req))
      pending.set(key,task)
      try { reply({data:await task,done:true}) }
      finally { if (pending.get(key) === task) pending.delete(key) }
    }
  } catch(error) { reply({error:error.message || '처리할 수 없어요.'}) }
})
export function start() { return () => pending.clear() }
