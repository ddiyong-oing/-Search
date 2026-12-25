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
// 가계부: 메시지마다 한 줄. 오래된 것부터 지워 3000턴까지 남깁니다.
async function record(userId, value) {
  const all = await spindle.userStorage.getJson('ledger.json', {userId, fallback: {}})
  if (!all || typeof all !== 'object' || Array.isArray(all)) throw Error('가계부를 읽을 수 없어요.')
  const amount = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null
  for (const [id, e] of Object.entries(value && typeof value === 'object' ? value : {}).slice(0,200)) {
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id) || !e?.s || typeof e.s !== 'object') continue
    const s = {}
    for (const [at, v] of Object.entries(e.s).slice(-60))
      if (/^\d{12,14}$/.test(at) && Array.isArray(v)) s[at] = [amount(v[0]), amount(v[1]), amount(v[2]) || 0, amount(v[3]) || 0, String(v[4] || '').slice(0,120)]
    if (Object.keys(s).length) all[id] = {c: String(e.c || '').slice(0,128), w: String(e.w || '').slice(0,60), t: String(e.t || '').slice(0,70), s: {...all[id]?.s, ...s}}
  }
  const last = e => Math.max(...Object.keys(e.s).map(Number))
  const rows = Object.entries(all)
  const kept = rows.length > 3000 ? rows.sort((a,b) => last(b[1]) - last(a[1])).slice(0,3000) : rows
  await spindle.userStorage.setJson('ledger.json', Object.fromEntries(kept), {userId})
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
        const all = await spindle.chat.getMessages(req.chat, {light: true}), data = []
        for (let i = all.length - 1; i >= 0 && data.length < 2000; i--) {
          const m = all[i]
          if (m.role === 'system' || m.is_system || m.metadata?.lmb_excluded === true) continue
          if (m.extra?.hidden) break
          data.unshift(String(m.content || '').length)
        }
        spindle.sendToFrontend({token: req.token, chat: req.chat, data}, userId, {frontendSessionId: session})
      } catch {}
      return
    }
    if (req.action === 'led-load') {
      const data = await spindle.userStorage.getJson('ledger.json', {userId, fallback: {}}).catch(() => null)
      // 읽지 못했을 때는 빈 기록으로 답하지 않습니다. 화면이 잠시 뒤 다시 물어봅니다.
      if (data) spindle.sendToFrontend({token: req.token, data}, userId, {frontendSessionId: session})
      return
    }
    if (req.action === 'led-add') {
      const key = userId + '/ledger'
      const task = (pending.get(key) || Promise.resolve()).catch(() => {}).then(() => record(userId, req.value))
      pending.set(key, task)
      try { await task } catch {} finally { if (pending.get(key) === task) pending.delete(key) }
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
