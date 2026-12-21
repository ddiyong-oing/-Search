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
      req.text.length <= 50000 && typeof req.message === 'string' && Number.isInteger(req.index)) {
    const {message, text, index} = req
    if (marks.some(m => m.message === message && m.text === text && m.index === index))
      throw Error('이미 저장한 문단이에요.')
    marks.unshift({id:req.token, title, message, text, index})
  } else if (req.action === 'remove' && found >= 0) marks.splice(found,1)
  else if (req.action === 'rename' && found >= 0 && title) marks[found].title = title
  else throw Error('목록을 다시 열고 확인해 주세요.')
  await spindle.userStorage.setJson(path, marks, {userId})
  return marks
}
spindle.onFrontendMessage(async (req, userId, session) => {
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
