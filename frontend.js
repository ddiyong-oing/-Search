// Both Puppy themes set their palette on ChatView. Overlays live under body.
function syncPalette(host,chatView){
 const style=chatView && getComputedStyle(chatView)
 for(const key of ['page','card','ink','body','faint','line','copper']){
   const color=style?.getPropertyValue('--ky-'+key).trim()
   const name='--puppy-'+key
   if(color && CSS.supports('color',color))host.style.setProperty(name,color)
   else host.style.removeProperty(name)
 }
}
const paths = {
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 bookmark:'<path d="M6 21V4q0-1 1-1h10q1 0 1 1v17l-6-4z"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
 person:'<circle cx="10" cy="7" r="4"/><path d="M3 21v-2q0-5 7-5h1"/><circle cx="16" cy="16" r="4"/><path d="m19 19 3 3"/>',
 edit:'<path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4"/>',
 back:'<path d="m14 5-7 7 7 7"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>',
 plus:'<path d="M12 4v16M4 12h16"/>'
}
const icon = name => '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
const dockSelector='[data-component="ChatView"] [data-spindle-mount="chat_top_dock"]'
const bodySelector='[data-component="MessageContent"]'
const theme = `
:host{all:initial;font:14px/1.55 system-ui,sans-serif;color:var(--puppy-ink,#332d27);--paper:var(--puppy-page,#fffdf9);--edge:var(--puppy-line,#e6ddd3);--ink:var(--puppy-ink,#332d27);--muted:var(--puppy-faint,#766b61);--accent:var(--puppy-copper,#934926);--tint:var(--puppy-card,#f6eee4)}
*{box-sizing:border-box}
[hidden]{display:none!important}
button,input{font:inherit;color:inherit;border:0;background:none;min-width:0}
button{padding:0 10px;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;cursor:pointer;border-radius:12px}
button:active,button:hover{background:var(--tint)}
button:disabled{opacity:.3;cursor:default}
svg{flex:none}
.view{position:fixed;z-index:2147483600;inset-inline:0;margin:auto;max-width:700px;pointer-events:none;display:flex;flex-direction:column;overflow:hidden}
.view>*{pointer-events:auto;background:var(--paper)}
header,footer,.row,.bar{display:flex;align-items:center;gap:5px}
header{padding:8px 9px 8px 16px;border-bottom:1px solid var(--edge)}
footer{margin-top:auto;padding:6px 12px max(7px,env(safe-area-inset-bottom));border-top:1px solid var(--edge)}
footer span{font-size:13px;color:var(--muted)}
main{overflow:auto;overscroll-behavior:contain;flex:1;padding:12px 17px 24px;scrollbar-width:thin}
b{font-size:15px}
.grow{flex:1;min-width:0}
.field{border:1px solid var(--edge);border-radius:13px;display:flex;align-items:center;gap:7px;padding-left:12px;color:var(--muted);background:#fff}
.field:focus-within{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 14%,transparent)}
input{outline:none;width:100%;height:42px;font-size:16px;color:var(--ink)}
input::placeholder{font-size:13px}
.row{border-bottom:1px solid var(--edge)}
.item{display:block;flex:1;text-align:left;padding:14px 5px;overflow-wrap:anywhere}
.item b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}
.desc{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;color:var(--puppy-body,#665d55);margin-top:5px}
mark{background:color-mix(in srgb,var(--accent) 14%,var(--paper));color:var(--accent);border-radius:3px}
.note{font-size:13px;color:var(--muted);text-align:center;margin:26px 0}
.bar{margin:10px 12px max(12px,env(safe-area-inset-bottom));padding:8px 10px 8px 16px;border-radius:18px;border:1px solid var(--edge);box-shadow:0 4px 24px color-mix(in srgb,var(--ink) 13%,transparent)}
.primary{background:var(--ink);color:white;padding:0 16px}
.primary:hover{background:var(--puppy-body,#544335)}
.danger{color:#ae3829}
label{display:block;font-weight:600;margin:10px 0}
blockquote{white-space:pre-wrap;overflow-wrap:anywhere;margin:18px 0;padding:16px;background:var(--tint);border-radius:12px;line-height:1.8}
`
function node(tag,cls='',text=''){
 const el=document.createElement(tag)
 el.className=cls
 el.textContent=text
 return el
}
function button(label,symbol,fn,visible=false){
 const b=node('button')
 b.type='button'
 b.title=label
 b.setAttribute('aria-label',label)
 if(symbol)b.innerHTML=icon(symbol)
 if(!symbol||visible)b.append(label)
 b.onclick=fn
 return b
}
function plain(s){
 return s.replace(/<br\s*\/?>/gi,'\n').replace(/<\/?[a-zA-Z][^>]*>/g,'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/[*`~]/g,'').trim()
}
// Keep text-node offsets so a highlight never modifies React's message tree.
function paragraphs(root){
 const out=[]
 let text='',parts=[]
 function finish(){
   if(text.trim())out.push({text:text.trim(),raw:text,parts})
   text='';parts=[]
 }
 function visit(n){
   if(n.nodeType===3){
     let pos=0
     for(const part of n.data.split('\n')){
       if(pos)finish()
       if(part)parts.push({n,pos,start:text.length,end:text.length+part.length})
       text+=part;pos+=part.length+1
     }
     return
   }
   if(n.matches('button,script,style,textarea,[hidden],[data-spindle-mount]'))return
   const block=n.matches('br,p,div,li,blockquote,pre,h1,h2,h3,h4,h5,h6')
   if(block)finish()
   for(const child of n.childNodes)visit(child)
   if(block)finish()
 }
 visit(root);finish()
 return out
}
function rangeOf(p,start=0,end=p.raw.length){
 const a=p.parts.find(x=>x.end>start),b=p.parts.find(x=>x.end>=end)
 if(!a||!b)return
 const r=new Range()
 r.setStart(a.n,a.pos+start-a.start)
 r.setEnd(b.n,b.pos+end-b.start)
 return r
}
export function setup(ctx){
 const ac=new AbortController(), opts={signal:ac.signal}
 const host=node('div'),root=host.attachShadow({mode:'open'})
 const view=node('section','view')
 view.lang='ko'
 root.append(node('style','',theme),view)
 const style=node('style','',`
 [data-cream-hide]{display:none!important}
 [data-cream-icon]{display:inline-flex;align-items:center;justify-content:center;width:35px;height:34px;color:inherit;cursor:pointer;background:transparent;border:none;padding:0}
 [data-cream-icon] svg{width:16px;height:16px}
 ::highlight(cream-hit){background:color-mix(in srgb,var(--ky-copper,#98492f) 24%,var(--ky-page,#fffdf9));color:var(--ky-ink,#432b1d)}
 [data-component="ChatView"][data-cream-pick] [data-message-id] [data-component="MessageContent"]{pointer-events:auto!important;cursor:crosshair;user-select:none;-webkit-user-select:none}
 [data-cream-hit]{background:color-mix(in srgb,var(--ky-copper,#98492f) 18%,transparent)!important}`)
 document.head.append(style);document.body.append(host)
 let dock,group,chat,mode='',version=0,jumpId=0,marks=[],results=[],current=-1,query='',filter='all',collection=null
 const requests=new Map()
 const off=ctx.onBackendMessage(r=>{
   const job=requests.get(r?.token)
   if(!job)return
   if(r.chunk)job.rows.push(...r.chunk)
   if(r.done||r.error){
     requests.delete(r.token);clearTimeout(job.timer)
     if(r.error)job.reject(Error(r.error))
     else job.resolve(r.data??job.rows)
   }
 })
 function request(action,details={}){
   return new Promise((resolve,reject)=>{
     const token=Date.now()+'-'+Math.random().toString(36).slice(2)
     const timer=setTimeout(()=>{requests.delete(token);reject(Error('응답이 늦어요. 연결과 확장 권한을 확인해 주세요.'))},30000)
     requests.set(token,{resolve,reject,timer,rows:[]})
     ctx.sendToBackend({action,chat,token,...details})
   })
 }
 function size(){
   const vv=window.visualViewport
   view.style.top=(vv?.offsetTop||0)+'px'
   view.style.height=(vv?.height||innerHeight)+'px'
 }
 window.visualViewport?.addEventListener('resize',size,opts)
 window.visualViewport?.addEventListener('scroll',size,opts)
 window.addEventListener('resize',size,opts)
 function clearHit(){
   CSS.highlights?.delete('cream-hit')
   document.querySelector('[data-cream-hit]')?.removeAttribute('data-cream-hit')
 }
 function screen(next){
   mode=next;version++;jumpId++
   clearHit()
   view.replaceChildren();size()
   dock?.closest('[data-component="ChatView"]')?.toggleAttribute('data-cream-pick',next==='pick')
   return version
 }
 function close(){
   screen('');collection=null;query='';filter='all';results=[];current=-1;marks=[]
 }
 const find=button('대화 검색','search',()=>{close();syncPalette(host,dock?.closest('[data-component="ChatView"]'));search(true)})
 const book=button('책갈피','bookmark',()=>{close();syncPalette(host,dock?.closest('[data-component="ChatView"]'));library()})
 function detach(){
   close();find.remove();book.remove()
   group?.querySelectorAll('[data-cream-hide]').forEach(el=>el.removeAttribute('data-cream-hide'))
 }
 function mount(){
   const d=document.querySelector(dockSelector)
   const g=d?.querySelector('[class*="nativeDockActions"]')||d
   const id=d?.dataset.spindleScope?.match(/^chat:(.+):top-dock$/)?.[1]
   if(g!==group||id!==chat){detach();dock=d;group=g;chat=id}
   if(!g||!id)return
   const arrow=g.querySelector('button[data-native-dock-action],button:has(.lucide-arrow-up)')
   const sample=arrow||g.querySelector('button:not([data-cream-icon])')
   for(const b of g.querySelectorAll(':scope > button:not([data-cream-icon])')){
     const hide=b.matches(':has(.lucide-list-checks),:has(.lucide-list),[aria-label="메시지 선택"],[aria-label="메시지 탐색"]')&&b.getAttribute('aria-pressed')!=='true'
     b.toggleAttribute('data-cream-hide',hide)
   }
   for(const b of [find,book]){
     b.dataset.creamIcon=''
     b.className=sample?.className||''
   }
   if(arrow){
     if(arrow.previousElementSibling!==find)arrow.before(find)
     if(arrow.nextElementSibling!==book)arrow.after(book)
   }else if(!g.contains(find)||!g.contains(book))g.append(find,book)
 }
 const observer=new MutationObserver(mount)
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-spindle-scope','aria-pressed']})
 mount()
 const exit=()=>button('닫기','close',close)
 const note=t=>node('div','note',t)
 function jump(item,term='',feedback){
   const serial=++jumpId
   clearHit()
   const selector='[data-message-id="'+CSS.escape(item.message)+'"] '+bodySelector
   let attempts=0
   if(!document.querySelector(selector)){
     const url=new URL(location.href)
     url.searchParams.set('message',item.message)
     const state={...history.state,key:'cm'+Date.now(),usr:{...history.state?.usr,historyQuery:''}}
     history.replaceState(state,'',url)
     window.dispatchEvent(new PopStateEvent('popstate',{state}))
   }
   function locate(){
     if(serial!==jumpId)return
     const body=document.querySelector(selector)
     const more=body?.closest('[data-part]')?.querySelector('[data-long-message-toggle][aria-expanded=false]')
     if(more)more.click()
     const ps=body?paragraphs(body):[]
     if((!ps.length||more)&&attempts++<70)return setTimeout(locate,110)
     if(!ps.length){feedback.textContent='원문을 찾지 못했어요';return}
     let p=item.whole?ps[0]:ps[item.index]
     if(!item.whole&&p?.text!==item.text)p=ps.find(x=>x.text===item.text)||ps.find(x=>x.text.includes(item.text))
     if(!p&&term)p=ps.find(x=>x.text.toLowerCase().includes(term))
     if(!p){
       feedback.textContent='문단이 바뀌어 메시지로 이동했어요'
       body.scrollIntoView({block:'center'});return
     }
     const start=term?p.raw.toLowerCase().indexOf(term):-1
     const r=start>=0?rangeOf(p,start,start+term.length):rangeOf(p)
     if(!r)return
     if(item.whole){
       const last=rangeOf(ps[ps.length-1])
       r.setEnd(last.endContainer,last.endOffset)
     }
     if(CSS.highlights&&window.Highlight)CSS.highlights.set('cream-hit',new Highlight(r))
     else (item.whole?body:r.startContainer.parentElement).setAttribute('data-cream-hit','')
     const scroller=body.closest('[data-chat-scroll]')||body.closest('[data-virtual-index]')?.parentElement?.parentElement
     if(scroller){
       const rect=scroller.getBoundingClientRect()
       scroller.scrollTop+=r.getBoundingClientRect().top-rect.top-Math.min(rect.height,view.clientHeight)*.36
     }else (item.whole?body:r.startContainer.parentElement).scrollIntoView({block:item.whole?'start':'center'})
   }
   setTimeout(locate,220)
 }
 function itemButton(m,term,fn){
   const b=button('',null,fn)
   b.className='item';b.removeAttribute('aria-label')
   b.append(node('b','',m.title))
   const desc=node('div','desc')
   if(term){
     const k=m.text.toLowerCase().indexOf(term)
     desc.append((k>28?'…':'')+m.text.slice(Math.max(0,k-28),k),node('mark','',m.text.slice(k,k+term.length)),m.text.slice(k+term.length,k+term.length+100))
   }else desc.textContent=m.text
   b.append(desc)
   return b
 }
 function search(focus=false,show=false){
   const stamp=screen('search')
   const header=node('header'),field=node('div','field grow'),input=node('input')
   field.innerHTML=icon('search')
   input.placeholder='검색어를 두 글자 이상 입력해주세요'
   input.setAttribute('aria-label','검색어')
   input.enterKeyHint='search';input.autocomplete='off';input.value=query
   const erase=button('입력 지우기','close',()=>{input.value='';update();input.focus()})
   field.append(input,erase);header.append(field,exit())
   const main=node('main'),footer=node('footer'),state=node('span','grow')
   const kinds=['all','user','assistant'],labels=['전체','나','AI']
   const who=button('작성자 필터','person',()=>{
     filter=kinds[(kinds.indexOf(filter)+1)%3];update()
   })
   const prev=button('이전 문단','up',()=>move(current<0?0:current+1))
   const next=button('다음 문단','down',()=>move(current<0?results.length-1:current-1))
   const list=button('결과 목록','list',()=>{update(true)})
   footer.append(who,state,list,prev,next)
   view.append(header,main,footer)
   const lookup=()=>query.trim().toLowerCase()
   function move(i){
     if(i<0||!results[i])return
     current=i;input.blur();main.hidden=true;list.hidden=false
     prev.disabled=i===results.length-1;next.disabled=i===0
     state.textContent=(i+1)+' / '+results.length
     jump(results[i],lookup(),state)
   }
   let timer,revision=0
   async function update(retain=false){
     const rev=++revision
     query=input.value
     clearTimeout(timer)
     if(!retain)current=-1
     ++jumpId;clearHit()
     const term=lookup()
     who.lastChild?.nodeType===3&&who.lastChild.remove()
     who.append(labels[kinds.indexOf(filter)])
     erase.hidden=!query;list.hidden=true;prev.disabled=next.disabled=true
     main.hidden=Array.from(term).length<2
     state.textContent=main.hidden&&query?'두 글자 이상 입력해 주세요':''
     main.replaceChildren();main.scrollTop=0
     if(main.hidden)return
     main.append(note('대화를 검색하고 있어요'))
     try{
       collection??=request('history')
       const all=await collection
       if(stamp!==version||rev!==revision)return
       results=[]
       const title=document.title.replace(/(?:^|\s+·\s+)Lumiverse$/i,'').trim() || '현재 대화'
       for(let i=all.length-1;i>=0;i--){
         const m=all[i]
         if(filter!=='all'&&m.role!==filter)continue
         const lines=plain(m.content).split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
         lines.forEach((text,index)=>{
           if(text.toLowerCase().includes(term))results.push({message:m.id,text,index,title:m.role==='user'?'나':title})
         })
       }
       const total=results.length
       main.replaceChildren(node('b','',total?'검색 결과 '+total+'건':'검색 결과가 없어요'))
       state.textContent=total?total+'건':''
       prev.disabled=next.disabled=!total
       let cursor=0
       function page(){
         const end=Math.min(total,cursor+50)
         while(cursor<end){
           const i=cursor++,row=node('div','row')
           row.append(itemButton(results[i],term,()=>move(i)))
           main.append(row)
         }
         if(cursor===total)main.append(note('대화 전체를 확인했어요'))
         else{
           const more=button('더 보기',null,()=>{more.remove();page()})
           main.append(more)
         }
       }
       page()
       while(current>=cursor&&cursor<total){main.lastChild.remove();page()}
       if(retain&&current>=0)main.querySelectorAll('.item')[current]?.scrollIntoView({block:'center'})
     }catch(e){
       if(stamp===version&&rev===revision){collection=null;main.replaceChildren(note(e.message))}
     }
   }
   input.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>update(),130)}
   input.onfocus=()=>{if(!list.hidden)update(true)}
   input.onkeydown=e=>{
     if(e.key==='Enter'&&!e.isComposing){e.preventDefault();input.blur();update()}
   }
   update(show)
   if(focus)input.focus()
 }
 async function library(){
   const stamp=screen('library')
   const header=node('header'),main=node('main')
   header.append(node('b','grow','책갈피'),button('추가','plus',pick,true),exit())
   view.append(header,main);main.append(note('책갈피를 불러오는 중이에요'))
   try{
     const data=await request('list')
     if(stamp!==version)return
     marks=data;main.replaceChildren()
     if(!marks.length)main.append(note('추가를 누르고 기억하고 싶은 메시지를 골라보세요.'))
     for(const m of marks){
       const row=node('div','row')
       row.append(itemButton(m,'',()=>{
         screen('reading')
         const bar=node('div','bar'),status=node('span','grow',m.title)
         status.style.cssText='white-space:nowrap;overflow:hidden;text-overflow:ellipsis'
         bar.style.marginTop='auto'
         bar.append(button('책갈피 목록','list',library),status,exit());view.append(bar)
         jump(m,'',status)
       }),button('책갈피 편집','edit',()=>edit(m)))
       main.append(row)
     }
   }catch(e){if(version===stamp)main.replaceChildren(note(e.message))}
 }
 function pick(){
   screen('pick')
   const bar=node('div','bar');bar.style.marginTop='auto'
   bar.append(node('span','grow','저장할 메시지를 눌러 주세요'),button('취소',null,library))
   view.append(bar)
 }
 function edit(m){
   const stamp=screen('edit')
   const header=node('header'),main=node('main'),foot=node('footer')
   const back=m.id?library:pick
   header.append(button('뒤로','back',back),node('b','grow',m.id?'책갈피 편집':'새 책갈피'),exit())
   const label=node('label','','제목'),input=node('input'),error=note('')
   input.maxLength=100;input.value=m.title||Array.from(m.text).slice(0,23).join('')
   input.className='field';input.style.width='100%';label.append(input)
   main.append(label,node('blockquote','',m.text),error)
   const save=button('저장',null,()=>commit(m.id?'rename':'add'));save.className='primary'
   if(m.id){
     const del=button('삭제',null,()=>{
       del.textContent='삭제 확정';del.onclick=()=>commit('remove')
       error.textContent='이 책갈피를 삭제할까요?'
     })
     del.className='danger';foot.append(del)
   }
   foot.append(node('div','grow'),button('취소',null,back),save)
   view.append(header,main,foot)
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save.click()}
   async function commit(action){
     if(action!=='remove'&&!input.value.trim()){error.textContent='제목을 입력해 주세요';return}
     const controls=root.querySelectorAll('button,input')
     controls.forEach(b=>b.disabled=true)
     try{
       await request(action,{...m,title:input.value.trim()})
       if(stamp===version)library()
     }catch(e){error.textContent=e.message;controls.forEach(b=>b.disabled=false)}
   }
 }
 function pickTarget(e){
   if(mode!=='pick'||host.contains(e.target))return
   const target=e.target
   if(!(target instanceof Element)||target.closest('button,textarea,input,select,video,audio,iframe,[data-spindle-message-widget-host]'))return
   const card=target.closest('[data-message-id]')
   if(!card||card.dataset.part==='streaming'||!dock?.closest('[data-component="ChatView"]')?.contains(card))return
   // Cream Puppy routes mobile taps to the card to support the native long-press menu.
   const body=target.closest(bodySelector)||card.querySelector(bodySelector)
   if(!body)return
   const box=body.getBoundingClientRect()
   const point=e.touches?.[0]||e
   if(!body.contains(target)&&box.height&&(point.clientY<box.top||point.clientY>box.bottom||point.clientX<box.left||point.clientX>box.right))return
   e.stopImmediatePropagation()
   if(e.type!=='click')return
   e.preventDefault()
   const message=card.dataset.messageId
   const existing=marks.find(m=>m.message===message&&m.whole)
   if(existing){edit(existing);return}
   const stamp=version
   function capture(attempt){
     if(stamp!==version||!card.isConnected||card.dataset.messageId!==message)return
     const more=card.querySelector('[data-long-message-toggle][aria-expanded=false]')
     if(more){
       if(!attempt)more.click()
       if(attempt<30)return setTimeout(()=>capture(attempt+1),100)
       view.querySelector('.bar span').textContent='메시지를 펼친 뒤 다시 눌러 주세요'
       return
     }
     const text=paragraphs(card.querySelector(bodySelector)||body).map(p=>p.text).join('\n\n')
     if(text)edit({message,text,whole:true})
   }
   capture(0)
 }
 for(const type of ['pointerdown','touchstart','mousedown','click'])window.addEventListener(type,pickTarget,{capture:true,signal:ac.signal})
 root.addEventListener("keydown",e=>e.stopPropagation(),opts)
 window.addEventListener('keydown',e=>{
   if(!mode)return
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
 },{signal:ac.signal,capture:true})
 return ()=>{
   observer.disconnect();ac.abort();detach();host.remove();style.remove()
   if(typeof off==='function')off()
   for(const job of requests.values()){clearTimeout(job.timer);job.reject(Error('종료'))}
   requests.clear()
 }
}
