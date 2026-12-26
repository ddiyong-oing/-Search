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
 plus:'<path d="M12 4v16M4 12h16"/>',
 menu:'<path d="M4 6.5h16M4 12h16M4 17.5h16"/>'
}
const icon = name => '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
const dockSelector='[data-component="ChatView"] [data-spindle-mount="chat_top_dock"]'
const bodySelector='[data-component="MessageContent"]'
const theme = `
:host{all:initial;font:14px/1.55 var(--puppy-font,system-ui,sans-serif);color:var(--puppy-ink,#332d27);--paper:var(--puppy-page,#fffdf9);--edge:var(--puppy-line,#e6ddd3);--ink:var(--puppy-ink,#332d27);--muted:var(--puppy-faint,#766b61);--accent:var(--puppy-copper,#836953);--tint:var(--puppy-card,#f6eee4)}
*{box-sizing:border-box}
[hidden]{display:none!important}
button,input{font:inherit;color:inherit;border:0;background:none;min-width:0}
button{padding:0 10px;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;cursor:pointer;border-radius:12px}
button:active{background:var(--tint)}
@media(hover:hover) and (pointer:fine){button:hover{background:var(--tint)}}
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

// ── 아이콘 메뉴 ───────────────────────────────────────────────
// 루미버스 메뉴(서랍)에 실제로 떠 있는 탭을 읽어 아이콘과 이름을 그대로 보여주고,
// 누르면 원래 탭을 대신 눌러 줍니다. 원래 탭을 찾지 못하면 아무것도 숨기지 않습니다.
const DRAWER='[data-lumiverse-surface="viewport-drawer"]'
const SETTINGS='@settings'
const START={
 home:['profile','loom','connections','personas','lorebook',SETTINGS],
 chat:['profile','loom','connections','personas','lorebook','summary','branches',SETTINGS]
}
// 펼친 목록의 묶음. 여기에 없는 기능과 새로 깐 확장은 마지막 묶음에 들어갑니다.
const GROUPS=[
 {title:'대화',ids:['profile','characters','personas','summary','branches','cortex','databank','multiplayer']},
 {title:'프롬프트',ids:['presets','loom','connections','lorebook','weaver','prompt','worldinfo','regex','council','browser']},
 {title:'꾸미기',ids:['create','imagegen','wallpaper','theme']},
 {title:'확장과 설정',ids:['spindle']}
]
// 테마가 --pb-hat 을 켜면 산타 모자를 씁니다.
const FACE='<svg style="overflow:visible" aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10C1 0 10-2 11 9h2C15-2 22 1 16 10 27 20 8 24 4 17q-2-4 4-7M9 14v.5m6-.5v.5M12 16h.1"/><g stroke-width="1.3" style="display:var(--pb-hat,none)"><path d="M11.4 7.9C12.2 3.2 15 .7 18.300 1.100c2.300.3 3.900 2 4.300 4.300-1-.7-1.800-.9-2.600-.6l.5 5.100Z" fill="#c23434" stroke="#a82a2a"/><path d="M10.900 7.300l10 2.200a1.350 1.350 0 0 1-.6 2.600l-10-2.200a1.350 1.350 0 0 1 .6-2.600Z" fill="#fff" stroke="#d3b9ae" stroke-width="1"/><circle cx="22.700" cy="6.600" r="1.700" fill="#fff" stroke="#d3b9ae" stroke-width="1"/></g></svg>'
const PIN='<path d="M12 17v5M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>'
const PICKER='html[data-puppy-skin] [role="dialog"]:has(>[class*="_searchRow_"]):has(>[class*="_header_"]>[class*="_headerActions_"]>[class*="_count_"])'
const MANAGE='html[data-puppy-skin] [role="dialog"]:has(>[class*="_header_"]>[class*="_headerLeft_"]):has(>[class*="_searchRow_"])'
const toolboxPage=`
html[data-puppy-menu] [class*="_drawerTab_"]{display:none!important}
html[data-puppy-menu] [class*="_wrapperRight_"]:not([class*="_wrapperOpen_"],[class*="_wrapperPinned_"]):has(>[data-lumiverse-surface="viewport-drawer"]){transform:translateX(100%)!important}
html[data-puppy-menu] [class*="_wrapperLeft_"]:not([class*="_wrapperOpen_"],[class*="_wrapperPinned_"]):has(>[data-lumiverse-surface="viewport-drawer"]){transform:translateX(-100%)!important}
@media(max-width:600px){html[data-puppy-menu] [data-lumiverse-surface="viewport-drawer"]>[data-spindle-mount="sidebar"]{display:none!important}}
html[data-puppy-menu="home"] [data-component="LandingPageHeader"]>:is([class*="_logo_"],[class*="_headerActions_"]){display:none!important}
html[data-puppy-menu="home"] [data-component="LandingPageCharacters"]{padding-top:0!important}
html[data-puppy-menu="home"] [data-component="LandingPageHeader"]{display:block;position:relative;z-index:6;margin:0 calc(50% - 50cqw) 14px!important;padding:0!important}
html[data-puppy-menu="home"] [data-component="LandingPageTabs"] button[class*="_iconButton_"]:not([aria-haspopup]){display:none!important}
html{--puppy-pin:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath transform='rotate(38 12 12)' d='M12 17v5M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'/%3E%3C/svg%3E") center/contain no-repeat}
puppy-bar{display:block}
html[data-puppy-menu="home"] [data-component="LandingPage"] :is([class*="_deleteBtn_"],[class*="_listDeleteBtn_"]){display:none!important}
[role="dialog"] [class*="_headerActions_"]:has(>[class*="_count_"])>[class*="_deleteAllBtn_"]{display:none!important}
[data-component="ChatView"] [data-component="ScrollToBottom"][data-component]{right:0;bottom:var(--lcs-input-safe-zone,100px);width:58px!important;min-width:58px;max-width:58px;height:38px!important;min-height:38px;max-height:38px;flex-basis:58px;padding:0;border:0!important;border-radius:0;background:none!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;color:color-mix(in srgb,var(--pb-body,var(--lumiverse-text-muted)) 32%,var(--pb-page,var(--lumiverse-bg)))!important}
[data-component="ChatView"] [data-component="ScrollToBottom"] svg{display:none}
[data-component="ChatView"]:has([data-composer-popover] [class*="_popover_"]) [data-component="ScrollToBottom"]{display:none}
[data-component="ChatView"] [data-component="ScrollToBottom"]::before{content:"";width:9px;height:9px;box-sizing:border-box;margin-top:-5px;border:solid currentColor;border-width:0 1.7px 1.7px 0;border-radius:1px;transform:rotate(45deg)}
html[data-puppy-skin] [data-puppy-prompt]{display:flex;flex-direction:column;height:min(780px,100%)!important;max-height:100%!important;border:0;border-radius:24px;background:var(--pb-page);color:var(--pb-ink);box-shadow:0 18px 44px color-mix(in srgb,var(--pb-ink) 24%,transparent);font-variant-numeric:tabular-nums}
html[data-puppy-skin] [data-puppy-prompt] [data-puppy-text]{font-size:0!important}
html[data-puppy-skin] [data-puppy-prompt] [data-puppy-text]::before{content:attr(data-puppy-text)}
html[data-puppy-skin] [data-puppy-prompt] [data-puppy-side]::after{content:attr(data-puppy-side)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_header_"]{position:relative;display:block;flex:none;padding:16px 60px 12px 20px;border-bottom:1px solid var(--pb-line)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_header_"]>:is(h2,h3){margin:0;font-size:calc(19px * var(--lumiverse-font-scale,1));line-height:1.35;font-weight:600;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_header_"]>span{display:none;max-width:100%;margin:2px 0 0;padding:0;border:0;background:none;color:var(--pb-body);font-weight:400}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_header_"]>span[data-puppy-text]{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_header_"]>span::before{font-size:calc(13px * var(--lumiverse-font-scale,1));line-height:18px}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_header_"]>button{position:absolute;top:14px;right:12px;width:40px;height:40px;margin:0;border:0;background:transparent;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_header_"]>button svg{width:19px;height:19px}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_body_"]{display:flex;flex-direction:column;flex:1 1 0;min-height:0;gap:8px;padding:14px 16px 18px;scrollbar-width:none}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_body_"]::-webkit-scrollbar{display:none}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_body_"]>*{flex:none;margin:0}
html[data-puppy-skin] [data-puppy-prompt] [class*="_findBar_"]{padding:4px 6px 4px 12px;border:1px solid var(--pb-line);border-radius:14px;background:var(--pb-card)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_findInput_"]{border:0;background:none;color:var(--pb-ink);font-size:16px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_rawView_"]{max-height:none;border:1px solid var(--pb-line);border-radius:14px;background:transparent;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_rawCaveat_"]{border-color:var(--pb-line);border-radius:14px;background:var(--pb-card);color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]{display:flex;flex-wrap:wrap;align-items:baseline;flex:none;gap:0 6px;padding:12px 16px 16px;border-top:1px solid var(--pb-line)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>span{margin:0!important;color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>span:first-child,html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>span[data-puppy-off]+span[data-puppy-side]{padding-left:4px}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>span[data-puppy-off]{display:none}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>span::before{font-size:calc(13px * var(--lumiverse-font-scale,1));line-height:20px;font-weight:400}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>span[data-puppy-side]::before{margin-right:6px;font-size:calc(16px * var(--lumiverse-font-scale,1));font-weight:600;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>span[data-puppy-side]::after{font-size:calc(13px * var(--lumiverse-font-scale,1));font-weight:400;color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>span[data-puppy-end]{margin-left:auto!important;padding-right:4px}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>[class*="_footerSpacer_"]{display:block;flex:0 0 100%;height:11px}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>button{flex:1 1 0;min-width:0;height:42px;padding:0 4px;border:1px solid var(--pb-line);border-radius:12px;background:transparent;color:var(--pb-ink);font-size:calc(13px * var(--lumiverse-font-scale,1));font-weight:400}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>button:is(:hover,:active){background:transparent;border-color:var(--pb-line)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>button:active{background:var(--pb-card)}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_footer_"]>button svg{width:15px;height:15px}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_collapsible_"],[class*="_accordion_"],[class*="_prefillSection_"]){flex:none;margin:0;overflow:hidden;border:1px solid var(--pb-line);border-radius:14px;background:transparent}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_collapsibleHeader_"],[class*="_accordionHeader_"]),html[data-puppy-skin] [data-puppy-prompt] [data-puppy-row]{display:flex;align-items:center;gap:0;width:100%;height:46px;box-sizing:border-box;padding:0 14px 0 16px;border:0;background:var(--pb-card)!important;color:var(--pb-ink);text-align:left}
html[data-puppy-skin] [data-puppy-prompt] [class*="_collapsibleHeader_"]>span{display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_collapsibleHeader_"]::before{flex:none;font-size:calc(14px * var(--lumiverse-font-scale,1));font-weight:600}
html[data-puppy-skin] [data-puppy-prompt] [class*="_collapsibleHeader_"]::after{flex:1;min-width:0;margin-left:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;font-size:calc(13px * var(--lumiverse-font-scale,1));font-weight:400;color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_chevron_"],[class*="_accordionChevron_"]){order:9;flex:none;width:14px;height:14px;margin-left:8px;color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_collapsibleHeader_"]:not([data-puppy-side])>[class*="_chevron_"]{margin-left:auto}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messagesCollapsibleBody_"]{padding:0}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messagesScroll_"]{box-sizing:border-box;padding:0;border:0;border-radius:0;background:transparent;scrollbar-width:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messagesScroll_"]::-webkit-scrollbar{display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messagesScroll_"]>div>div{padding-bottom:0!important}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageRow_"],html[data-puppy-skin] [data-puppy-prompt] [class*="_messageRow_"]:hover{justify-content:center;gap:5px;height:68px;box-sizing:border-box;padding:0 16px;overflow:hidden;border:0;border-top:1px solid var(--pb-line);border-radius:0;box-shadow:none;background:transparent;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageRow_"]:active{background:color-mix(in srgb,var(--pb-card) 55%,transparent)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageRowHeader_"]{gap:7px;min-width:0}
html[data-puppy-skin] [data-puppy-prompt] [class*="_roleBadge_"]{height:20px;padding:0 8px;border:0;border-radius:10px;background:var(--pb-card);color:var(--pb-body);letter-spacing:0;text-transform:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_roleBadge_"][class*="_info_"]{background:var(--pb-accent);color:#fff}
html[data-puppy-skin] [data-puppy-prompt] [class*="_roleBadge_"][class*="_primary_"]{padding:0;background:none;color:var(--pb-accent)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_roleBadge_"]::before{font-size:calc(11px * var(--lumiverse-font-scale,1));line-height:20px;font-weight:600}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_messageIndex_"],[class*="_messageMeta_"],[class*="_messageInspectorMeta_"],[class*="_messageCardIndex_"],[class*="_messageCardMeta_"]){color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_messageIndex_"],[class*="_messageMeta_"],[class*="_messageInspectorMeta_"],[class*="_messageCardIndex_"],[class*="_messageCardMeta_"])::before{font-size:calc(12px * var(--lumiverse-font-scale,1));line-height:18px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messagePreview_"]{font-size:calc(13.5px * var(--lumiverse-font-scale,1));line-height:19px;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_collapsibleBody_"]{max-height:none;padding:0;border-top:1px solid var(--pb-line)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_breakdownSummary_"]{flex-wrap:wrap;gap:2px 10px;margin:0;padding:10px 16px;color:var(--pb-ink);font-size:calc(13px * var(--lumiverse-font-scale,1))}
html[data-puppy-skin] [data-puppy-prompt] [class*="_breakdownList_"]{gap:0}
html[data-puppy-skin] [data-puppy-prompt] [class*="_breakdownEntry_"]{min-height:40px;margin:0!important;padding:8px 16px!important;border-radius:0;background:transparent;font-size:calc(13px * var(--lumiverse-font-scale,1))}
html[data-puppy-skin] [data-puppy-prompt] [class*="_breakdownEntry_"]+[class*="_breakdownEntry_"],html[data-puppy-skin] [data-puppy-prompt] [class*="_breakdownSummary_"]+[class*="_breakdownList_"]{border-top:1px solid var(--pb-line)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_breakdownEntry_"]:has(>[class*="_breakdownTokens_"])>:is([class*="_breakdownSource_"],[class*="_breakdownRole_"],[class*="_breakdownCacheHint_"]){display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_breakdownEntry_"]:has(>[class*="_breakdownTokens_"])>[class*="_breakdownLabel_"]{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_breakdownLabel_"],[class*="_breakdownTokens_"]){font-weight:400;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_breakdownTokens_"]{font-size:calc(13px * var(--lumiverse-font-scale,1))}
html[data-puppy-skin] [data-puppy-prompt] [class*="_parametersJson_"]{padding:12px 16px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_prefillSection_"]{padding:12px 16px}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_prefillLabel_"],[class*="_prefillContent_"]){color:var(--pb-ink);font-family:inherit}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageInspector_"]{border:0;border-radius:0;background:transparent}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageInspectorHeader_"]{box-sizing:border-box;padding:0 20px 0 8px;border-color:var(--pb-line)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageInspectorTitleRow_"]{flex:1;min-width:0;gap:7px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageInspectorHeader_"] [class*="_messageIndex_"]{display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageInspectorContent_"]{padding:16px 20px 20px;scrollbar-width:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageInspectorSection_"]:only-child>[class*="_messageInspectorLabel_"]{display:none}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_messageInspectorText_"],[class*="_entryInspectorContent_"],[class*="_messageCardContent_"]){padding:0;overflow:visible;border:0;border-radius:0;background:transparent;font-family:inherit;font-size:calc(14px * var(--lumiverse-font-scale,1));line-height:1.65;color:var(--pb-ink)}
@media(max-width:600px){
html[data-puppy-skin] [data-puppy-prompt] [class*="_messagesCollapsibleBody_"]{height:408px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageInspectorHeader_"]{flex-direction:row;align-items:center;height:48px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_mobileBackButton_"]{gap:4px;height:44px;margin-right:auto;padding:0 8px 0 6px;border:0;font-size:0;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_mobileBackButton_"] svg{width:18px;height:18px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_mobileBackButton_"]::after{content:"메시지 목록";font-size:calc(14px * var(--lumiverse-font-scale,1));font-weight:400}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_body_"]:has([class*="_messagesMobileInspectorVisible_"]){padding:0}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_body_"]:has([class*="_messagesMobileInspectorVisible_"])>[class*="_findBar_"]{margin:12px 16px 0}
html[data-puppy-skin] [data-puppy-prompt]>[class*="_body_"]:has([class*="_messagesMobileInspectorVisible_"])>:not([class*="_findBar_"],:has([class*="_messagesMobileInspectorVisible_"])){display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_collapsible_"]:has([class*="_messagesMobileInspectorVisible_"]){display:flex;flex-direction:column;flex:1 1 0;min-height:0;border:0;border-radius:0}
html[data-puppy-skin] [data-puppy-prompt] [class*="_collapsible_"]:has([class*="_messagesMobileInspectorVisible_"])>[class*="_collapsibleHeader_"]{display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messagesMobileInspectorVisible_"]{flex:1 1 0;min-height:0;height:auto}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messagesMobileInspectorVisible_"] [class*="_messageInspector_"]{height:100%}
}
html[data-puppy-skin] [data-puppy-prompt] [class*="_stackedBar_"]{gap:2px;height:14px;margin:2px 2px 6px;border-radius:7px;background:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_stackedBarSegment_"]{min-width:3px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_legend_"]{display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_cacheSummary_"]{order:1;justify-content:flex-end;gap:2px 12px;margin:0 4px 6px;font-size:calc(13px * var(--lumiverse-font-scale,1));color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_cacheSummary_"]>span:first-child{margin-right:auto}
html[data-puppy-skin] [data-puppy-prompt] [class*="_cacheSummary_"]>span::before{font-size:calc(13px * var(--lumiverse-font-scale,1));line-height:20px;color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_cacheSummaryMetric_"]{padding:0;border-radius:0;background:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_cacheSummaryMetric_"]::after{margin-left:4px;font-size:calc(13px * var(--lumiverse-font-scale,1));font-weight:600;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_cacheSummary_"][data-puppy-row]{order:2;flex-wrap:nowrap;gap:0;margin:0;padding-right:36px;border:1px solid var(--pb-line);border-radius:14px}
html[data-puppy-skin] [data-puppy-prompt] [data-puppy-tone]{background:var(--puppy-tone)!important}
html[data-puppy-skin] [data-puppy-prompt] [data-puppy-row]>i,html[data-puppy-skin] [data-puppy-prompt] [class*="_accordionDot_"]{flex:none;width:9px;height:9px;margin-right:9px;border-radius:50%}
html[data-puppy-skin] [data-puppy-prompt] :is([data-puppy-row]>span:nth-child(2),[class*="_accordionHeader_"]>span:not([class*="_accordionTokens_"])){flex:1;margin:0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html[data-puppy-skin] [data-puppy-prompt] :is([data-puppy-row]>span:nth-child(2),[class*="_accordionHeader_"]>span:not([class*="_accordionTokens_"]))::before{font-size:calc(14px * var(--lumiverse-font-scale,1));font-weight:600;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_accordionTokens_"],[data-puppy-row] [class*="_cacheSummaryMetric_"]){display:flex;align-items:center;margin:0}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_accordionTokens_"],[data-puppy-row] [class*="_cacheSummaryMetric_"])::before{font-size:calc(14px * var(--lumiverse-font-scale,1));font-weight:400;color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_accordionTokens_"],[data-puppy-row] [class*="_cacheSummaryMetric_"])::after{width:55px;margin:0;text-align:right;font-size:calc(13px * var(--lumiverse-font-scale,1));font-weight:400;color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_accordion_"],[class*="_sidecarDivider_"]){order:3}
html[data-puppy-skin] [data-puppy-prompt] [class*="_accordionBody_"]{max-height:none;border-color:var(--pb-line)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryRow_"],html[data-puppy-skin] [data-puppy-prompt] [class*="_entryRow_"]:hover{flex-direction:row;align-items:center;gap:9px;min-height:44px;padding:0 36px 0 34px;border-color:var(--pb-line);background:transparent;color:var(--pb-ink);font-size:calc(14px * var(--lumiverse-font-scale,1))}
html[data-puppy-skin] [data-puppy-prompt][data-puppy-picked] [class*="_entryRowActive_"]{background:color-mix(in srgb,var(--pb-card) 50%,transparent)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_tokenName_"]{flex:1;flex-wrap:nowrap}
html[data-puppy-skin] [data-puppy-prompt] [class*="_tokenName_"]>span:first-of-type{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_tokenColor_"],[class*="_entryRow_"] [class*="_tokenRole_"],[class*="_entryRow_"] [class*="_cacheHint_"]){display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryMetrics_"]{gap:0}
html[data-puppy-skin] [data-puppy-prompt] [class*="_tokenCount_"]{font-weight:400}
html[data-puppy-skin] [data-puppy-prompt] [class*="_tokenPct_"]{width:55px;font-size:calc(13px * var(--lumiverse-font-scale,1));color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspector_"]{order:4;min-height:200px;border:1px solid var(--pb-accent);border-radius:14px;background:transparent}
html[data-puppy-skin] [data-puppy-prompt]:not([data-puppy-picked],:has([class*="_findBar_"])) [class*="_entryInspector_"]{display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspectorHeader_"]{flex-direction:row;align-items:center;min-height:46px;box-sizing:border-box;padding:8px 16px;border:0;background:var(--pb-card)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspectorTitleWrap_"]{flex:1}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspectorEyebrow_"]{display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspectorTitleRow_"]{flex-wrap:nowrap}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspectorTitle_"]{flex:1;min-width:0;font-size:calc(14px * var(--lumiverse-font-scale,1));color:var(--pb-ink)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspectorTitleRow_"]>:not([class*="_entryInspectorTitle_"],[class*="_headerBadge_"]){display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspectorTitleRow_"]>[class*="_headerBadge_"]{flex:none;padding:0;background:none;color:var(--pb-body);font-size:calc(13px * var(--lumiverse-font-scale,1));font-weight:400}
html[data-puppy-skin] [data-puppy-prompt] [class*="_entryInspectorTitleRow_"]>[class*="_headerBadge_"]~[class*="_headerBadge_"]{display:none}
html[data-puppy-skin] [data-puppy-prompt] :is([class*="_entryInspectorContent_"],[class*="_messageInspectorList_"]){padding:14px 16px 18px}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageCard_"]{padding:12px 14px;border-color:var(--pb-line);border-radius:12px;background:transparent}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageCardPreview_"]{display:none}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageCard_"] [class*="_tokenRole_"]{height:20px;padding:0 8px;border-radius:10px;background:var(--pb-card);color:var(--pb-body)}
html[data-puppy-skin] [data-puppy-prompt] [class*="_messageCard_"] [class*="_tokenRole_"]::before{font-size:calc(11px * var(--lumiverse-font-scale,1));line-height:20px;font-weight:600}
[data-puppy-pop]{position:fixed;z-index:11000;min-width:172px;padding:4px;border:1px solid var(--pb-line,var(--lumiverse-border));border-radius:12px;background:color-mix(in srgb,var(--pb-card,var(--lumiverse-bg-deep)) 55%,var(--pb-page,var(--lumiverse-bg)));box-shadow:0 6px 18px color-mix(in srgb,var(--pb-ink,#000) 16%,transparent)}
[data-puppy-pop] button{display:flex;align-items:center;gap:9px;width:100%;height:38px;padding:0 13px;border:0;border-radius:8px;background:none;color:var(--pb-ink,var(--lumiverse-text));font:inherit;font-size:13px;text-align:left}
[data-puppy-pop] button:active{background:color-mix(in srgb,var(--pb-accent,var(--lumiverse-primary)) 12%,transparent)}
[data-puppy-pop] svg{flex:none;width:15px;height:15px}
[data-puppy-pop] .bad{color:var(--lumiverse-error,#c8382f)}
[data-puppy-cachebar]{position:relative;display:flex;flex:none;align-items:center;gap:7px;width:100%;height:32px;box-sizing:border-box;margin:0 0 2px;padding:1px 8px 0;border-bottom:1px solid var(--pb-line,var(--lumiverse-border));color:var(--pb-body,var(--lumiverse-text-muted));font:400 12.5px/1.4 var(--ky-font,inherit);font-variant-numeric:tabular-nums;white-space:nowrap}
[data-puppy-cachebar][hidden]{display:none}
[data-puppy-key][aria-expanded=true]{background:var(--lumiverse-fill-subtle)}
/* 손가락으로 누르면 떼고 나서도 마우스를 올린 것처럼 남아서, 눌러 둔 동안과 열려 있는 동안만 칠합니다. */
@media(pointer:coarse){[data-puppy-key]:not(:active,[aria-expanded=true]){background:transparent!important;border-color:transparent!important}}
[data-puppy-cachebar] i{display:flex;align-items:center;gap:4px;font-style:normal}
[data-puppy-cachebar] i:empty{display:none}
[data-puppy-cachebar] i u{width:6px;height:6px;box-sizing:border-box;border:1px solid var(--pb-accent,var(--lumiverse-primary));border-radius:50%;text-decoration:none}
[data-puppy-cachebar] i u.on{background:var(--pb-accent,var(--lumiverse-primary))}
[data-puppy-cachebar] i u.new{animation:puppy-kong .5s ease-out}
@keyframes puppy-kong{0%{transform:scale(.4)}45%{transform:translateY(-4px) scale(1.25)}75%{transform:translateY(1px)}100%{transform:none}}
@media(prefers-reduced-motion:reduce){[data-puppy-cachebar] i u.new{animation:none}}
[data-puppy-cachebar] small{margin-left:2px;font-size:11.5px}
[data-puppy-cachebar] b{font-weight:600;color:var(--pb-ink,var(--lumiverse-text))}
[data-puppy-cachebar] [data-puppy-chapter]{display:flex;align-items:center;gap:5px;margin-left:auto}
[data-puppy-cachebar] [data-puppy-chapter] svg{flex:none;width:15px;height:15px;color:var(--pb-ink,var(--lumiverse-text))}
[data-puppy-cachebar] [data-near] svg{width:13px;height:13px;color:inherit}
[data-puppy-cachebar] [data-puppy-chapter] b{line-height:18px}
@media(max-width:350px){[data-puppy-cachebar]:has([data-puppy-chapter]:not([hidden])){gap:5px;padding-inline:4px;font-size:11.5px}[data-puppy-cachebar] [data-near]{padding:0 7px;font-size:11px}}
[data-puppy-cachebar] [data-puppy-chapter][hidden]{display:none}
[data-puppy-cachebar] [data-puppy-chapter][hidden]+span{margin-left:auto}
[data-puppy-cachebar] [data-puppy-chapter]:not([hidden],[data-near])+span:not(:empty){padding-left:8px;background:linear-gradient(var(--pb-line,var(--lumiverse-border)),var(--pb-line,var(--lumiverse-border))) left/1px 11px no-repeat}
[data-puppy-cachebar] [data-near]{height:21px;padding:0 9px;border-radius:11px;background:var(--pb-accent,var(--lumiverse-primary));color:#fff;font-size:11.5px;line-height:21px;font-weight:600}
[data-puppy-cachebar] [data-near] b{color:inherit}
html[data-puppy-skin] .lv-receipt-bridge,[data-virtual-index]:has(>[data-puppy-foot])>.ky-cream-count{display:none!important}
[data-puppy-foot]{position:relative;z-index:1;display:flex;align-items:center;justify-content:flex-end;height:30px;margin:-14px 0 var(--puppy-foot-gap,8px);padding:0 12px;box-sizing:border-box;font:400 11px/16px var(--ky-font,inherit);font-variant-numeric:tabular-nums;color:color-mix(in srgb,var(--pb-body,#5a514a) 82%,transparent);user-select:none;-webkit-user-select:none}
[data-select-mode] [data-puppy-foot]{display:none}
[data-puppy-foot] button{display:flex;align-items:center;justify-content:center;order:2;width:36px;height:36px;margin:0 -10px 0 -4px;padding:0;border:0;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
[data-puppy-foot] button[aria-expanded=true]{color:var(--pb-accent)}
[data-puppy-slip]{position:fixed;z-index:9000;width:180px;filter:drop-shadow(0 0 .7px color-mix(in srgb,var(--pb-ink,#000) 55%,transparent)) drop-shadow(0 7px 12px color-mix(in srgb,var(--pb-ink,#000) 16%,transparent));font-family:var(--puppy-font,inherit);font-size:12.5px;line-height:23px;font-variant-numeric:tabular-nums;color:var(--pb-body,var(--lumiverse-text-muted));animation:puppy-slip .13s ease-out}
[data-puppy-slip]>div{padding:14px 15px 17px;border-radius:10px 10px 0 0;background:var(--pb-page,var(--lumiverse-bg));clip-path:polygon(0 0,100% 0,180px calc(100% - 6px),174px 100%,168px calc(100% - 6px),162px 100%,156px calc(100% - 6px),150px 100%,144px calc(100% - 6px),138px 100%,132px calc(100% - 6px),126px 100%,120px calc(100% - 6px),114px 100%,108px calc(100% - 6px),102px 100%,96px calc(100% - 6px),90px 100%,84px calc(100% - 6px),78px 100%,72px calc(100% - 6px),66px 100%,60px calc(100% - 6px),54px 100%,48px calc(100% - 6px),42px 100%,36px calc(100% - 6px),30px 100%,24px calc(100% - 6px),18px 100%,12px calc(100% - 6px),6px 100%,0px calc(100% - 6px))}
[data-puppy-slip] header{display:flex;flex-direction:column;align-items:center;margin-bottom:7px;padding-bottom:10px;border-bottom:1.5px dashed var(--pb-line,var(--lumiverse-border));color:var(--pb-accent,var(--lumiverse-primary))}
[data-puppy-slip] header svg{width:24px;height:24px}
[data-puppy-slip] h2{max-width:100%;margin:3px 0 0;font-size:13.5px;line-height:19px;font-weight:600;color:var(--pb-ink,var(--lumiverse-text));overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
[data-puppy-slip] small{margin-top:3px;font-size:11px;line-height:15px;color:var(--pb-body,var(--lumiverse-text-muted))}
[data-puppy-slip] p{display:flex;align-items:center;margin:0}
[data-puppy-slip] p span{flex:1}
[data-puppy-slip] p b{font-weight:400;color:var(--pb-ink,var(--lumiverse-text))}
[data-puppy-slip] .turn{margin-top:7px;padding-top:8px;border-top:1.5px dashed var(--pb-line,var(--lumiverse-border));line-height:24px;color:var(--pb-ink,var(--lumiverse-text))}
[data-puppy-slip] .turn span{font-weight:600}[data-puppy-slip] .turn b{font-size:18px;font-weight:600}
[data-puppy-slip] s{margin-right:6px;font-size:12px;color:var(--pb-body,var(--lumiverse-text-muted))}
[data-component="InputArea"] [data-composer-action="connections"]>button[title]>svg{display:none!important}
[data-component="InputArea"] [class*="_popover_"]:not([class*="_lorebookPopover_"])>[class*="_picker_"]>[class*="_searchField_"]{display:none!important}
@keyframes puppy-slip{from{opacity:0;transform:translateY(4px)}}
@media(prefers-reduced-motion:reduce){[data-puppy-slip]{animation:none}}
[data-puppy-pin] [class*="_cardTitleRow_"]::before{content:"";flex:none;width:15px;height:15px;background:var(--pb-accent,var(--lumiverse-primary));-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath transform='rotate(38 12 12)' d='M12 17v5M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath transform='rotate(38 12 12)' d='M12 17v5M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'/%3E%3C/svg%3E") center/contain no-repeat}
html[data-puppy-menu="home"] [data-component="LandingPage"]{scrollbar-width:none}
html[data-puppy-menu="home"] [data-component="LandingPage"]::-webkit-scrollbar{display:none}
puppy-pop{position:fixed;z-index:2147483500;top:0;left:0}

html[data-puppy-skin] [class*="_page_"]:has(>[data-component="LandingPage"]){background:var(--pb-home);overflow:hidden}
html[data-puppy-skin] [class*="_page_"]:has(>[data-component="LandingPage"]) [class*="_bgGlow_"]{display:none}
html[data-puppy-skin]{--puppy-font:"Pretendard Puppy","Pretendard",-apple-system,BlinkMacSystemFont,"Noto Sans KR","Noto Sans CJK KR",sans-serif;--lumiverse-font-family:var(--puppy-font)!important}
html[data-puppy-skin] [data-component="ChatView"]{--ky-font:var(--puppy-font)}
html[data-puppy-skin] [data-component="InputArea"] [data-composer-action="connections"]>button[title]::after{font-family:var(--puppy-font)!important}
html[data-puppy-skin] [data-component="InputArea"] div:has(>textarea[name="chat-message"]:placeholder-shown)::after,html[data-puppy-skin] input[placeholder^="꒰"]::placeholder{font-family:"Pretendard","Noto Sans KR","Noto Sans CJK KR",sans-serif}
html[data-puppy-skin] [data-component="LandingPageTabs"]{position:relative;height:44px;box-sizing:border-box;gap:0;padding:0 5px 0 0;border:1px solid var(--pb-line);border-radius:22px;background:var(--pb-page)}
html[data-puppy-skin] [data-component="LandingPageTabs"] :is([class*="_searchField_"],[class*="_iconButton_"],[class*="_hiddenManagerBtn_"]){height:42px;box-sizing:border-box;border:0;border-radius:21px;background:none;color:var(--pb-body)}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_searchField_"]{padding:0 8px 0 15px}
html[data-puppy-skin] [data-component="LandingPageTabs"] :is([class*="_iconButton_"],[class*="_hiddenManagerBtn_"]){width:40px;flex:0 0 40px}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_searchField_"]+*{background:linear-gradient(var(--pb-line),var(--pb-line)) left/1px 16px no-repeat}
html[data-puppy-skin] [data-component="LandingPageTabs"] :is([class*="_galleryWidthBtn_"],[class*="_hiddenManagerBtn_"]){display:none}
[data-puppy-star],[data-puppy-seek]{display:none}
html[data-puppy-skin] [data-puppy-seek]{position:absolute;z-index:1;top:calc(16px + 12.8px * var(--lumiverse-font-scale,1) - 20px);right:52px;display:flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:none;color:var(--pb-ink);cursor:pointer;-webkit-tap-highlight-color:transparent}
html[data-puppy-skin] [data-puppy-seek][aria-expanded=true]{background:var(--pb-card);color:var(--pb-accent)}
html[data-puppy-skin] [data-puppy-star]{display:flex;flex:0 0 40px;align-items:center;justify-content:center;width:40px;height:42px;padding:0;border:0;border-radius:21px;background:none;color:var(--pb-body);cursor:pointer;-webkit-tap-highlight-color:transparent}
html[data-puppy-skin] [data-puppy-star][aria-pressed=true]{color:var(--pb-accent)}
[data-puppy-star][aria-pressed=true] svg{fill:currentColor}
html[data-puppy-stars] [data-component="LandingPageMain"] [class*="_cardTilt_"]:not(:has([class*="_favoriteCard_"])),html[data-puppy-stars] [data-component="LandingPageMain"] [class*="_listItem_"]:not([class*="_favoriteListItem_"]){display:none!important}
html[data-puppy-stars] [data-component="LandingPageMain"] [class*="_virtualChats_"]{overflow:hidden}
[data-puppy-nostar]{margin:44px 0 0;text-align:center;font-size:13.5px;line-height:22px;color:var(--pb-body);white-space:pre-line}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_searchIcon_"]{color:var(--pb-body)}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_historySearchBtn_"]{display:none}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_searchInput_"]{color:var(--pb-ink);font-size:14px}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_searchInput_"]::placeholder{color:var(--pb-body)}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_dropdown_"]{width:140px;margin-top:6px;padding:5px;border-color:var(--pb-line);border-radius:14px;background:var(--pb-page);box-shadow:0 10px 26px color-mix(in srgb,var(--pb-ink) 14%,transparent)}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_dropdown_"]>button{min-height:40px;padding:0 12px;border-radius:10px;font-size:13.5px;color:var(--pb-ink)}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_dropdown_"]>[class*="_itemActive_"]{color:var(--pb-accent);background:var(--pb-card);font-weight:600}
[data-puppy-order]{display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:5px;padding:6px 10px;border:0;border-top:1px solid var(--lumiverse-border);background:none;color:var(--lumiverse-text);font-size:12px;text-align:left;cursor:pointer}
html[data-puppy-skin] [data-component="LandingPageTabs"] [data-puppy-order]{border-radius:0 0 10px 10px}
html[data-puppy-skin] [data-component="LandingPage"] [class*="_gridCards_"] [class*="_card_"],html[data-puppy-skin] [data-component="LandingPage"] [class*="_cardTilt_"]>[class*="_card_"]{border-color:var(--pb-line);background:var(--pb-page);box-shadow:none}
html[data-puppy-skin] [data-component="LandingPage"] [class*="_cardImageOverlay_"]{background:linear-gradient(to top,var(--pb-page) 66px,transparent 122px)}
html[data-puppy-skin] [data-component="LandingPage"] [class*="_cardContent_"]{padding:0 14px 13px}
html[data-puppy-skin] [data-component="LandingPage"] [class*="_cardName_"]{color:var(--pb-ink);font-size:calc(15px * var(--lumiverse-font-scale,1))}
html[data-puppy-skin] [data-component="LandingPage"] [class*="_cardMeta_"]{margin-top:5px;gap:7px}
html[data-puppy-skin] [data-component="LandingPage"] [class*="_cardTime_"]{color:var(--pb-body);font-size:calc(12px * var(--lumiverse-font-scale,1))}
html[data-puppy-skin] [data-component="LandingPage"] [class*="_chatCountBadge_"]{background:var(--pb-card);border-color:var(--pb-line)}

${MANAGE}:has(>[class*="_searchRow_"])>[class*="_searchRow_"]{display:none}
${MANAGE}[data-puppy-search]>[class*="_header_"]{border-bottom:0}
${MANAGE}[data-puppy-search]>[class*="_searchRow_"]{display:block;padding:2px 16px 14px;border-bottom:1px solid var(--pb-line);animation:puppy-slip .13s ease-out}
${MANAGE} [class*="_searchRow_"] [class*="_searchField_"]{height:42px;box-sizing:border-box;padding:0 12px 0 14px;border:1px solid var(--pb-line);border-radius:21px;background:none}
${MANAGE} [class*="_searchRow_"] [class*="_searchField_"]:focus-within{border-color:var(--pb-accent)}
${MANAGE} [class*="_searchRow_"] :is(input::placeholder,[class*="_searchIcon_"]){color:var(--pb-body)}
${MANAGE} [class*="_searchRow_"] input{height:40px;min-height:0;color:var(--pb-ink)}
${MANAGE} [class*="_searchRow_"] select{appearance:none;-webkit-appearance:none;box-sizing:border-box;width:auto;max-width:none;height:40px;min-height:0;padding:0 17px 0 13px;border:0;border-radius:0;outline-offset:-4px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' fill='none' stroke='%2368636e' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 3.5l3 3 3-3'/%3E%3C/svg%3E") right 2px center/10px no-repeat,linear-gradient(var(--pb-line),var(--pb-line)) left/1px 16px no-repeat;color:var(--pb-body);font-size:13.5px}
${PICKER}:has(>[class*="_searchRow_"])>[class*="_searchRow_"]{display:none}
${PICKER}[data-puppy-search]>[class*="_header_"]{border-bottom:0}
${PICKER}[data-puppy-search]>[class*="_searchRow_"]{display:block;padding:2px 16px 14px;border-bottom:1px solid var(--pb-line);animation:puppy-slip .13s ease-out}
${PICKER} [class*="_searchRow_"] [class*="_searchField_"]{height:42px;box-sizing:border-box;padding:0 12px 0 14px;border:1px solid var(--pb-line);border-radius:21px;background:none}
${PICKER} [class*="_searchRow_"] [class*="_searchField_"]:focus-within{border-color:var(--pb-accent)}
${PICKER} [class*="_searchRow_"] :is(input::placeholder,[class*="_searchIcon_"]){color:var(--pb-body)}
${PICKER} [class*="_searchRow_"] input{height:40px;min-height:0;color:var(--pb-ink)}
${PICKER} [class*="_searchRow_"] select{appearance:none;-webkit-appearance:none;box-sizing:border-box;width:auto;max-width:none;height:40px;min-height:0;padding:0 17px 0 13px;border:0;border-radius:0;outline-offset:-4px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' fill='none' stroke='%2368636e' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 3.5l3 3 3-3'/%3E%3C/svg%3E") right 2px center/10px no-repeat,linear-gradient(var(--pb-line),var(--pb-line)) left/1px 16px no-repeat;color:var(--pb-body);font-size:13.5px}
${MANAGE}{height:min(660px,100%)!important;border:0;border-radius:24px;background:var(--pb-page);color:var(--pb-ink);box-shadow:0 18px 44px color-mix(in srgb,var(--pb-ink) 24%,transparent)}
${MANAGE}>[class*="_header_"]{padding:16px 140px 12px 20px;border-bottom:1px solid var(--pb-line)}
${MANAGE} [class*="_title_"]{font-size:calc(19px * var(--lumiverse-font-scale,1));line-height:1.35;font-weight:600;color:var(--pb-ink)}
${MANAGE} [class*="_subtitle_"]{color:var(--pb-body);font-size:13px}
${MANAGE}>button[class*="_closeBtn_"]{top:calc(16px + 12.8px * var(--lumiverse-font-scale,1) - 20px);right:12px;width:40px;height:40px;border:0;background:transparent;color:var(--pb-red,var(--pb-accent))}
${MANAGE} [class*="_management_"]{scrollbar-width:none;border-radius:0 0 24px 24px}
${MANAGE} [class*="_toolbar_"]{flex-wrap:nowrap;gap:6px;padding:12px 16px 0;border:0}
${MANAGE} [class*="_toolbar_"]>button{flex:1 1 auto;width:auto;min-width:0;height:38px;min-height:38px;padding:0 6px;gap:5px;border:1px solid var(--pb-line)!important;border-radius:12px;background:transparent;color:var(--pb-body);font-size:12.5px;font-weight:400;white-space:nowrap}
${MANAGE} [class*="_toolbar_"]>button[class*="_bulkModeBtn_"]::after{content:"선택"}
${MANAGE} [class*="_toolbar_"]>button[class*="_bulkModeBtnActive_"]{border-color:var(--pb-accent)!important;background:var(--pb-card)!important;color:var(--pb-accent)!important}
${MANAGE} [class*="_toolbar_"]>button[class*="_bulkModeBtnActive_"]::after{content:"취소"}
${MANAGE} [class*="_bulkBar_"]{margin:10px 16px 0;padding:10px 12px;border:1px solid var(--pb-line);border-radius:14px;background:var(--pb-card)}
${MANAGE} [class*="_bulkActionBtn_"]{min-height:36px;border-color:var(--pb-line);border-radius:10px;background:var(--pb-page);color:var(--pb-ink)}
${MANAGE} [class*="_body_"]{display:flex;flex-direction:column;gap:10px;padding:10px 16px 18px}
${MANAGE} :is([class*="_management_"],[class*="_body_"]){position:static}
${MANAGE} [class*="_newChatBtn_"]{position:absolute;z-index:1;top:calc(16px + 12.8px * var(--lumiverse-font-scale,1) - 20px);right:92px;display:flex;align-items:center;justify-content:center;gap:0;width:40px;height:40px;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:none!important;color:var(--pb-ink)!important;font-size:0}
${MANAGE} [class*="_newChatBtn_"] svg{flex:none;width:19px;height:19px;color:inherit;stroke-width:1.8}
${MANAGE} [class*="_card_"]{position:relative;flex:none;gap:10px;margin:0;padding:14px 16px 13px;border:1px solid var(--pb-line);border-radius:16px;background:var(--pb-page);cursor:pointer}
${MANAGE} [class*="_cardActive_"]{border-color:var(--pb-accent);background:var(--pb-card)}
${MANAGE} [class*="_cardSelected_"]{border-color:var(--pb-accent);background:var(--pb-card)}
${MANAGE} [class*="_cardIcon_"],${MANAGE} [class*="_cardActions_"],${MANAGE} [class*="_cardMetaItem_"] svg{display:none}
${MANAGE} [class*="_cardInfo_"]{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:0 8px}
${MANAGE} [class*="_cardMeta_"]{display:contents}
${MANAGE} [class*="_cardName_"]{grid-row:1;grid-column:1/4;padding-right:34px;font-size:calc(16px * var(--lumiverse-font-scale,1));line-height:22px;font-weight:600;color:var(--pb-ink)}
${MANAGE} [class*="_cardActive_"] [class*="_cardName_"]{grid-column:1/4;padding-right:108px}
${MANAGE} [class*="_editInput_"]{grid-row:1;grid-column:1/4;width:calc(100% - 36px);height:36px;border-color:var(--pb-accent);border-radius:10px;background:var(--pb-page);color:var(--pb-ink);font-size:16px}
${MANAGE} [class*="_cardPreview_"]{grid-row:2;grid-column:1/4;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;margin:8px 0 9px;white-space:normal;font-size:calc(13.5px * var(--lumiverse-font-scale,1));line-height:1.5;color:var(--pb-body)}
${MANAGE} [class*="_cardMetaItem_"]{grid-row:3;grid-column:1/3;font-size:calc(12.5px * var(--lumiverse-font-scale,1));white-space:nowrap;color:var(--pb-body)}
${MANAGE} [class*="_cardMetaItem_"]:nth-child(2){grid-column:3;justify-self:end}
${MANAGE} [class*="_activeBadge_"]{position:absolute;top:15px;right:52px;height:20px;padding:0 9px;border:0;border-radius:10px;background:var(--pb-accent);color:#fff;font-size:0}
${MANAGE} [class*="_activeBadge_"]::after{content:"지금 채팅";font-size:11px;line-height:20px;letter-spacing:0}
${MANAGE} [data-puppy-pin] [class*="_cardName_"]::before{content:"";display:inline-block;width:15px;height:15px;margin-right:6px;vertical-align:-2px;background:var(--pb-accent);-webkit-mask:var(--puppy-pin);mask:var(--puppy-pin)}
${MANAGE} [data-puppy-dots]{position:absolute;right:6px;top:5px;width:40px;height:40px;padding:0;border:0;border-radius:10px;background:none;color:var(--pb-body);display:flex;align-items:center;justify-content:center}
${MANAGE} [class*="_cardSelectable_"] [data-puppy-dots]{display:none}
${MANAGE} [class*="_selectionBtn_"]{color:var(--pb-accent)}
${PICKER}{height:min(660px,100%)!important;border:0;border-radius:24px;background:var(--pb-page);color:var(--pb-ink);box-shadow:0 18px 44px color-mix(in srgb,var(--pb-ink) 24%,transparent)}
${PICKER}>[class*="_header_"]{padding:16px 140px 12px 20px;gap:2px;border-bottom:1px solid var(--pb-line)}
${PICKER}>[class*="_header_"]>[class*="_title_"]{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
${PICKER} [class*="_title_"]{font-size:calc(19px * var(--lumiverse-font-scale,1));line-height:1.35;font-weight:600;color:var(--pb-ink)}
${PICKER} h3[data-puppy-name]{font-size:0}
${PICKER} h3[data-puppy-name]::after{content:attr(data-puppy-name);font-size:calc(19px * var(--lumiverse-font-scale,1))}
${PICKER} [class*="_count_"]{padding:0;background:none;color:var(--pb-body);font-size:13px}
${PICKER}>[class*="_closeBtnPos_"]{top:calc(16px + 12.8px * var(--lumiverse-font-scale,1) - 20px);right:12px;width:40px;height:40px;border:0;background:transparent;color:var(--pb-red,var(--pb-accent))}
${PICKER}>[class*="_list_"]{padding:14px 16px;gap:10px;border-radius:0 0 24px 24px}
${PICKER} [class*="_freshChatCard_"]{display:none}
${PICKER} [class*="_card_"]{gap:6px;padding:14px 16px 13px;border:1px solid var(--pb-line);border-radius:16px;background:var(--pb-page);box-shadow:none;transform:none}
${PICKER} [class*="_card_"]::before{display:none}
${PICKER} [class*="_cardActive_"]{border-color:var(--pb-accent);background:var(--pb-card)}
${PICKER}>[class*="_list_"]{position:static}
${PICKER} [class*="_list_"]>[class*="_newChatCard_"]{position:absolute;z-index:1;top:calc(16px + 12.8px * var(--lumiverse-font-scale,1) - 20px);right:92px;display:flex;align-items:center;justify-content:center;gap:0;width:40px;height:40px;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:none!important;color:var(--pb-ink)!important;animation:none}
${PICKER} [class*="_newChatIcon_"] svg{width:19px;height:19px;stroke-width:1.8}
${PICKER} [class*="_newChatIcon_"]{width:19px;height:19px;background:none;color:inherit}
${PICKER} [class*="_newChatCard_"] [class*="_cardHeader_"]{flex:none;width:0;overflow:hidden}
${PICKER} [class*="_cardLabel_"]{font-size:calc(16px * var(--lumiverse-font-scale,1));color:var(--pb-ink)}
${PICKER} [class*="_newChatCard_"] [class*="_cardLabel_"]{font-size:0}
${PICKER} [class*="_activeBadge_"]{background:var(--pb-accent);color:#fff}
${PICKER} [class*="_cardPreview_"]{margin:0}
${PICKER} [class*="_previewText_"]{margin-bottom:9px;font-size:calc(13.5px * var(--lumiverse-font-scale,1));line-height:1.5;color:var(--pb-body)}
${PICKER} [class*="_metaRow_"]{justify-content:space-between;font-size:calc(12.5px * var(--lumiverse-font-scale,1));color:var(--pb-body)}
${PICKER} [class*="_menuBtn_"]{color:var(--pb-body)}
`
const toolboxSkin=`
:host{--page:var(--tb-page,var(--pb-page,var(--lumiverse-bg-elevated,#fffdf9)));--ink:var(--tb-ink,var(--pb-ink,var(--lumiverse-text,#282421)));--soft:var(--tb-body,var(--pb-body,var(--lumiverse-text-muted,#5f564f)));--line:var(--tb-line,var(--pb-line,var(--lumiverse-border,#e4dbd2)));--accent:var(--tb-copper,var(--pb-accent,var(--lumiverse-primary,#836953)));--tint:color-mix(in srgb,var(--accent) 11%,transparent);letter-spacing:-.01em}
*{box-sizing:border-box}[hidden]{display:none!important}
button{font:inherit;letter-spacing:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.ic{display:flex;align-items:center;justify-content:center;height:22px;pointer-events:none}
.ic svg,.ic img{width:21px;height:21px;display:block}
.tx{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:14px;pointer-events:none}
.bar{position:relative;background:var(--page);border-bottom:1px solid var(--line);user-select:none;-webkit-user-select:none}
.bar,.bar *{touch-action:pan-x}
.row{display:flex;align-items:center;padding:calc(6px + var(--app-interactive-safe-top,0px)) 14px 0 12px}
nav{display:flex;flex:1;min-width:0;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none}
nav::-webkit-scrollbar{display:none}
nav.long{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 34px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 34px),transparent)}
nav.long button{flex-basis:calc(100% / 6.45)}
nav.long::after{content:"";flex:0 0 30px}
nav button{flex:0 0 calc(100% / 6);min-width:0;height:58px;padding:0 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;color:var(--ink);border-radius:12px}
nav .tx{color:var(--soft)}
nav button:active{background:var(--tint)}
nav p{margin:0;padding:0 8px;height:58px;display:flex;align-items:center;font-size:13px;color:var(--soft)}
.fold{display:flex;align-items:center;justify-content:center;width:100%;height:22px;color:var(--soft)}
.more{display:flex;align-items:flex-start;gap:8px;margin:6px 16px 4px;animation:open .18s ease-out}
.more{max-height:calc(100dvh - 190px);overflow-y:auto;scrollbar-width:none}.more::-webkit-scrollbar{display:none}
.more,.more *{touch-action:none;-webkit-touch-callout:none}
.more.tall,.more.tall *{touch-action:pan-y}
.more.still{animation:none}
.col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:8px}
.more.even{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch}
.more.even .col{display:contents}
.box.folded>button{display:none}
.box .cap{display:flex;height:34px}
.box .cap>button{flex:1;min-width:34px;padding:0 10px;display:flex;align-items:center;justify-content:flex-end;color:var(--soft)}
.box .cap>button svg{transition:transform .18s ease-out}
.box.folded .cap>button svg{transform:rotate(180deg)}
.box{min-width:0;padding:5px 6px;border:1px solid var(--line);border-radius:16px}
.box.none{display:none}.sorting .box.none{display:block;min-height:52px}
.box h2{display:flex;min-width:0;height:34px;margin:0;font-weight:400}
.box h2 button{max-width:100%;height:34px;padding:0 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:17px;font-weight:600;color:var(--accent)}
.box h2 input{width:100%;height:30px;margin:2px 0;padding:0 9px;border:1px solid var(--accent);border-radius:9px;outline:0;background:var(--page);color:var(--ink);font-family:inherit;font-size:16px;font-weight:600;touch-action:auto;user-select:text;-webkit-user-select:text}
.box>button{width:100%;height:38px;padding:0 10px;display:flex;align-items:center;gap:11px;border-radius:10px;color:var(--ink)}
.box>button .ic{flex:none;height:auto;color:var(--soft)}
.box>button .ic svg,.box>button .ic img{width:18px;height:18px}
.box>button .ic>span{width:18px!important;height:18px!important}
.box>button .tx{min-width:0;font-size:14px;line-height:20px;letter-spacing:-.01em}
.box>button:active{background:var(--tint)}
.box>button.lift{opacity:.28}
.ghost{position:fixed;z-index:3;left:0;top:0;height:42px;padding:0 13px;display:flex;align-items:center;gap:9px;border:1px solid var(--accent);border-radius:12px;background:var(--page);color:var(--ink);box-shadow:0 8px 20px color-mix(in srgb,var(--ink) 20%,transparent);pointer-events:none}
.ghost .ic svg,.ghost .ic img{width:17px;height:17px}.ghost .tx{font-size:14px;line-height:20px}
@keyframes open{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.more{animation:none}.box .cap>button svg{transition:none}}
.gear{flex:0 0 40px;width:40px;height:44px;display:flex;align-items:center;justify-content:center;color:var(--accent)}
.gear svg{box-sizing:content-box;padding:7px;border-radius:50%;background:var(--tint)}
.head .gear{height:40px}.head .gear svg{padding:4px;background:none}
.pop{position:fixed;right:12px;width:min(296px,calc(100vw - 24px));display:flex;flex-direction:column;padding:8px;border:1px solid var(--line);border-radius:18px;color:var(--ink);background:color-mix(in srgb,var(--page) 72%,transparent);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);box-shadow:0 10px 30px color-mix(in srgb,var(--ink) 15%,transparent)}
.head{flex:none;display:flex;align-items:center;justify-content:space-between;height:28px;padding-left:8px;margin-bottom:3px}
.head b{font-size:13px;font-weight:600}
.done{height:40px;padding:0 10px;font-size:13px;font-weight:600;color:var(--accent)}
.hint{flex:none;margin:0 8px 6px;font-size:12px;line-height:17px;color:var(--soft)}
.list{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;min-height:0}
.list::-webkit-scrollbar{display:none}
.grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}
.grid+.grid{margin-top:5px;padding-top:5px;border-top:1px solid var(--line)}
.grid button{position:relative;height:54px;padding:0 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1px solid transparent;border-radius:12px}
.grid button:active{background:var(--tint)}
.pop.edit{background:color-mix(in srgb,var(--page) 90%,transparent)}
.pop.solid{background:var(--page);backdrop-filter:none;-webkit-backdrop-filter:none}
.edit .grid button{color:var(--soft)}
.edit .grid button[aria-pressed=true]{color:var(--accent);background:var(--tint);border-color:var(--line)}
.no{position:absolute;top:2px;right:2px;min-width:14px;height:14px;padding:0 3px;border-radius:7px;background:var(--accent);color:#fff;font-size:9px;line-height:14px;font-weight:600;text-align:center}
`
const ledgerSkin=`
:host{display:block;position:fixed;inset:0;z-index:10500;--card:var(--pb-card,var(--lumiverse-fill-subtle,#f5eee6));color:var(--ink);--page:var(--tb-page,var(--pb-page,var(--lumiverse-bg-elevated,#fffdf9)));--ink:var(--tb-ink,var(--pb-ink,var(--lumiverse-text,#282421)));--soft:var(--tb-body,var(--pb-body,var(--lumiverse-text-muted,#5f564f)));--line:var(--tb-line,var(--pb-line,var(--lumiverse-border,#e4dbd2)));--accent:var(--tb-copper,var(--pb-accent,var(--lumiverse-primary,#836953)));--tint:color-mix(in srgb,var(--accent) 11%,transparent);letter-spacing:-.01em}
*{box-sizing:border-box}[hidden]{display:none!important}
button{font:inherit;letter-spacing:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.dim{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:calc(12px + var(--app-interactive-safe-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px));background:var(--lumiverse-modal-backdrop,rgba(40,34,30,.38));animation:in .15s ease-out}
.book{position:relative;display:flex;flex-direction:column;width:100%;max-width:560px;height:min(780px,100%);overflow:hidden;border-radius:24px;background:var(--page);font-variant-numeric:tabular-nums;box-shadow:0 18px 44px color-mix(in srgb,var(--ink) 24%,transparent)}
header{flex:none;display:flex;align-items:center;padding:16px 8px 12px 20px;border-bottom:1px solid var(--line)}
header>div{flex:1;min-width:0}h1{margin:0;font-size:19px;line-height:26px;font-weight:600}
header p{margin:2px 0 0;font-size:13px;line-height:18px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center}
main{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:14px 16px 18px;display:flex;flex-direction:column;gap:12px}
main::-webkit-scrollbar{display:none}main>*{flex:none}
.tabs{display:flex;height:40px;padding:3px;border-radius:13px;background:var(--card)}
.tabs button{flex:1;border-radius:10px;font-size:13.5px;color:var(--soft)}
.tabs button[aria-selected=true]{background:var(--page);font-weight:600;color:var(--ink)}
.top{position:relative;display:flex;align-items:center;padding:2px 4px 0}
.top p{margin:0;font-size:13px;line-height:18px;color:var(--soft)}
.top strong{display:block;margin-top:1px;font-size:28px;line-height:36px;font-weight:600;letter-spacing:-.02em}
.top>div{flex:1}
.hold{position:relative;flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:var(--accent);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.hold::before{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--card)}
.hold svg{position:relative;width:20px;height:20px;pointer-events:none}
.hold .ring{position:absolute;inset:0;width:44px;height:44px;transform:rotate(-90deg)}
.ring circle{stroke-dasharray:120;stroke-dashoffset:120;opacity:0;transition:stroke-dashoffset .12s linear}
.hold.down .ring circle{stroke-dashoffset:0;opacity:1;transition:stroke-dashoffset .6s linear}
.sum{position:absolute;z-index:2;right:4px;bottom:54px;height:40px;padding:0 15px;display:flex;align-items:center;gap:7px;border-radius:20px;background:var(--accent);color:#fff;font-size:14px;white-space:nowrap;box-shadow:0 6px 16px color-mix(in srgb,var(--ink) 18%,transparent);pointer-events:none}
.sum::after{content:"";position:absolute;right:17px;bottom:-4px;width:10px;height:10px;border-radius:2px;background:var(--accent);transform:rotate(45deg)}
.sum b{font-weight:600}
.sub{display:flex;align-items:center;margin-top:2px;padding-left:4px;font-size:14px;font-weight:600}
.sub span{flex:1}
.sub button{height:34px;padding:0 11px;border:1px solid var(--line);border-radius:11px;color:var(--soft);font-size:12.5px;font-weight:400}
.list{overflow:hidden;border:1px solid var(--line);border-radius:14px}
.day{display:flex;align-items:center;height:40px;padding:0 16px;background:var(--card);font-size:13.5px;font-weight:600}
.day span{flex:1}.day small{font-size:13px;font-weight:400;color:var(--soft)}
.turn+.turn,.day+.turn{border-top:1px solid var(--line)}
.turn.open{background:color-mix(in srgb,var(--card) 50%,transparent)}
.row{display:flex;align-items:center;gap:12px;width:100%;height:64px;padding:0 16px;text-align:left}
.row>span{flex:1;min-width:0}.row em,.row small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row em{font-style:normal;font-size:14px;line-height:20px}.row small{margin-top:2px;font-size:12px;line-height:17px;color:var(--soft)}
.row b{flex:none;font-size:16px;font-weight:600}
.row .fold{flex:none;width:16px;height:16px;margin-left:-4px;color:var(--soft)}.old{margin-top:4px}.more small{margin-left:5px;font-size:12px}
.more{padding:0 16px 14px}.more p{display:flex;align-items:center;height:28px;margin:0;font-size:13px;color:var(--soft)}.more p span{flex:1}.more p b{font-weight:400;color:var(--ink)}
.go,.next{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;height:40px;border:1px solid var(--line);border-radius:12px;background:var(--page);font-size:13px}.go{margin-top:8px}
.clear{align-self:center;height:40px;margin-bottom:-6px;padding:0 16px;font-size:13px;color:var(--soft)}
.wipe{position:absolute;inset:0;z-index:3;display:flex;align-items:flex-end;background:rgba(40,34,30,.34);animation:in .15s ease-out}
.wipe>div{width:100%;padding:20px 16px 12px;border-radius:22px 22px 0 0;background:var(--page)}
.wipe h2{margin:0;padding:0 4px 6px;font-size:17px;line-height:24px;font-weight:600}.wipe p{margin:10px 4px 0;font-size:13px;line-height:18px;color:var(--soft)}
.pick{display:flex;align-items:center;gap:12px;width:100%;height:60px;margin-top:8px;padding:0 16px;border:1px solid var(--line);border-radius:14px;text-align:left}
.pick span{flex:1;min-width:0}.pick em,.pick small{display:block}.pick em{font-style:normal;font-size:14.5px;line-height:20px;font-weight:600}.pick small{margin-top:2px;font-size:12px;line-height:17px;color:var(--soft)}.pick b{flex:none;font-size:15px;font-weight:600}
.pick.on{border-color:transparent;background:var(--accent);color:#fff}.pick.on small{color:inherit}
.stop{width:100%;height:46px;margin-top:6px;font-size:14px;color:var(--soft)}
.none{padding:44px 20px;text-align:center;font-size:14px;line-height:22px;color:var(--soft)}
@keyframes in{from{opacity:0}}
@media(prefers-reduced-motion:reduce){.dim{animation:none}}
`
// ── 버니 가계부 ───────────────────────────────────────────────
// 답장에 같이 저장된 실제 청구액만 모읍니다. 한 답장이 한 턴이고, 다시 생성한 것까지 더합니다.
const LEDGER='@ledger'
function ledger(ctx,visit){
 const ac=new AbortController(),opts={signal:ac.signal},obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
 const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null
 // turns: 메시지 → {c:채팅, w:캐릭터, t:첫 문장, s:{받은 시각:[달러, 환율, 입력, 출력, 모델]}}
 // old: 최근 3000턴보다 오래되어 달마다 채팅별로 접어 둔 합계. cut 이하의 답장은 이미 접혀 있습니다.
 let turns={},old={cut:0,m:{}},ready=false,seen=new Map(),fx=null,asking=0,scanned=''
 const token='led-'+Date.now()+'-'+Math.random().toString(36).slice(2)
 try{fx=JSON.parse(localStorage.getItem('puppy-fx')||'null')}catch{}
 const key=(stamp,v)=>stamp+'|'+v[0]+'|'+v[2]+'|'+v[3]
 function put(id,e){turns[id]=e;for(const [k,v] of Object.entries(e.s))seen.set(key(k,v),id)}
 let wiping=null
 const off=ctx.onBackendMessage(r=>{
   if(r?.token===token+'-clear'){wiping?.(num(r.data));return}
   if(r?.token!==token||ready)return
   ready=true;old={cut:num(r.old?.cut)||0,m:obj(r.old?.m)}
   for(const [id,e] of Object.entries(obj(r.data)))if(e?.s&&typeof e.s==='object')put(id,e)
   scan();if(host)draw()
 })
 const ask=()=>{if(!ready)try{ctx.sendToBackend({action:'led-load',token})}catch{}}
 ask();setTimeout(ask,4000)
 async function rate(){
   if(fx?.rate&&Date.now()-fx.at<432e5||Date.now()-asking<6e5)return
   asking=Date.now()
   try{
     const r=await fetch('https://api.frankfurter.dev/v1/latest?from=USD&to=KRW',{credentials:'omit',signal:ac.signal}),v=num((await r.json())?.rates?.KRW)
     if(v){fx={rate:v,at:Date.now()};try{localStorage.setItem('puppy-fx',JSON.stringify(fx))}catch{};if(host)draw()}
   }catch{}
 }
 const snippet=t=>{
   const lines=plain(String(t||'').replace(/<(think|thinking)>[\s\S]*?<\/\1>/gi,'')).split(/\n+/).map(x=>x.trim()).filter(Boolean)
   return (lines.find(x=>!/^[›>#|\-=─✦]|[┆┊│]/.test(x)&&x.length>5)||lines[0]||'').slice(0,70)
 }
 function scan(){
   if(!ready)return
   const chat=ctx.getActiveChat?.()?.chatId
   if(!chat)return
   let list=[];try{list=ctx.messages?.getRecent?.(scanned===chat?6:200)||[]}catch{return}
   const fresh={}
   for(const m of list){
     if(m.chat_id!==chat||m.is_user||!m.id)continue
     const x=obj(m.extra),n=Math.max(1,m.swipe_dates?.length||0),kept=turns[m.id],add={}
     for(let i=0;i<n;i++){
       const pick=k=>obj(Array.isArray(x[k+'BySwipe'])&&x[k+'BySwipe'][i]||(i===(m.swipe_id||0)?x[k]:null))
       const u=pick('usage'),raw=obj(u.provider_raw),model=pick('generationMetrics').model,stamp=num(m.swipe_dates?.[i])||num(m.send_date)||num(m.created_at)
       if(!stamp||!model||num(u.prompt_tokens)===null)continue
       let usd=num(raw.cost)
       // 자기 키를 연결해 쓰면 cost 는 수수료뿐이라, 실제 요금을 더합니다.
       if(usd!==null&&raw.is_byok===true)usd+=num(obj(raw.cost_details).upstream_inference_cost)||0
       const at=Math.round(stamp<1e12?stamp*1000:stamp),v=[usd,null,num(u.prompt_tokens),num(u.completion_tokens)||0,String(model).slice(0,120)],had=kept?.s[at]
       // 갈라져 나온 채팅에 복사된 답장은 한 번만 셉니다. 이어쓰기로 늘어난 금액은 새로 고칩니다.
       if(had?had[0]===v[0]&&had[3]===v[3]:at<=old.cut||seen.has(key(at,v)))continue
       v[1]=had?.[1]||fx?.rate||null;add[at]=v
     }
     if(!Object.keys(add).length)continue
     const e={c:chat,w:String(m.name||kept?.w||'').slice(0,60),t:snippet(m.content)||kept?.t||'',s:{...kept?.s,...add}}
     put(m.id,e);fresh[m.id]=e
   }
   if(list.length)scanned=chat
   if(Object.keys(fresh).length){rate();try{ctx.sendToBackend({action:'led-add',token:token+'-add',value:fresh,zone:new Date().getTimezoneOffset()})}catch{};if(host)draw()}
 }
 const clock=setInterval(()=>{if(!document.hidden)scan()},4000)

 let host=null,root=null,all=false,dear=false,openId='',shown=60
 const comma=n=>n.toLocaleString('en-US')
 const money=(won,usd)=>won===null?usd===null?'-':'$'+usd.toFixed(3):'₩'+comma(won>0&&won<1?Math.round(won*10)/10:Math.round(won))
 const nice=m=>{
   const t=m.slice(m.lastIndexOf('/')+1).replace(/\[[^\]]*\]$|:[\w-]+$/g,''),c=/^claude-([a-z]+)-([\d.]+)/.exec(t),g=/^gemini-[\d.]+-([a-z]+)$/.exec(t)
   if(g&&!/^(pro|flash|ultra|nano)$/.test(g[1]))return g[1][0].toUpperCase()+g[1].slice(1)
   return c?c[1][0].toUpperCase()+c[1].slice(1)+' '+c[2]:t.replace(/[-_]+/g,' ').replace(/(^|\s)[a-z]/g,x=>x.toUpperCase()).slice(0,28)
 }
 function view(){
   const chat=ctx.getActiveChat?.()?.chatId||''
   return Object.entries(turns).filter(([,e])=>all||e.c===chat).map(([id,e])=>{
     const parts=Object.entries(e.s).sort((a,b)=>a[0]-b[0]),paid=parts.map(p=>p[1]).filter(v=>v[0]!==null),usd=paid.length?paid.reduce((a,v)=>a+v[0],0):null
     const won=paid.length&&paid.every(v=>v[1]||fx?.rate)?paid.reduce((a,v)=>a+v[0]*(v[1]||fx.rate),0):null
     return {id,here:e.c===chat,who:e.w,text:e.t,at:+parts[parts.length-1][0],model:nice(parts[parts.length-1][1][4]),n:parts.length,usd,won,in:parts.reduce((a,p)=>a+p[1][2],0),out:parts.reduce((a,p)=>a+p[1][3],0)}
   }).sort((a,b)=>b.at-a.at)
 }
 function past(){
   const chat=ctx.getActiveChat?.()?.chatId||'',out=[]
   for(const [month,chats] of Object.entries(old.m)){
     const who=new Map()
     for(const [c,x] of Object.entries(obj(chats)))if((all||c===chat)&&num(x?.n)){
       const k=x.w||'',g=who.get(k)||{who:k,n:0,p:0,won:0,usd:0,sum:0,in:0,out:0}
       for(const f of ['n','p','won','usd','sum','in','out'])g[f]+=num(x[f])||0
       who.set(k,g)
     }
     if(!who.size||!/^\d{4}-\d\d$/.test(month))continue
     const list=[...who.values()].map(g=>({...g,won:!g.p||g.usd&&!fx?.rate?null:g.won+g.usd*(fx?.rate||0),usd:g.p?g.sum:null})).sort((a,b)=>b.n-a.n),add=k=>list.reduce((a,g)=>a+(g[k]||0),0),paid=list.filter(g=>g.p)
     out.push({month,list,n:add('n'),p:add('p'),in:add('in'),out:add('out'),usd:paid.length?add('usd'):null,won:paid.length&&paid.every(g=>g.won!==null)?add('won'):null})
   }
   return out.sort((a,b)=>a.month<b.month?1:-1)
 }
 const CLOCK=new Intl.DateTimeFormat('ko-KR',{hour:'numeric',minute:'2-digit'}),DAY=new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric'})
 const dayOf=t=>{const d=new Date(t),n=new Date(),gap=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return gap===0?'오늘':gap===1?'어제':(d.getFullYear()===n.getFullYear()?'':d.getFullYear()+'년 ')+DAY.format(d)}
 const line=d=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 const press=(cls,label,fn)=>{const b=node('button',cls,label);b.type='button';b.onclick=fn;return b}
 function holder(count,won,usd){
   const box=node('button','hold');box.type='button';box.setAttribute('aria-label','합계 보기, 꾹 누르고 있기')
   box.innerHTML='<svg class="ring" aria-hidden="true" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'+FACE
   let timer=0,tip=null
   const up=()=>{clearTimeout(timer);box.classList.remove('down');tip?.remove();tip=null}
   const down=()=>{up();box.classList.add('down');timer=setTimeout(()=>{
     tip=node('div','sum');tip.setAttribute('role','status');tip.append(node('span','','총 '+comma(count)+'턴'),node('b','',money(won,usd)));box.parentElement?.append(tip)
   },600)}
   box.addEventListener('pointerdown',e=>{if(e.button===0){try{box.setPointerCapture(e.pointerId)}catch{};down()}})
   for(const t of ['pointerup','pointercancel','lostpointercapture','blur'])box.addEventListener(t,up)
   box.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();down()}});box.addEventListener('keyup',up)
   box.addEventListener('contextmenu',e=>e.preventDefault())
   return box
 }
 // 창을 닫으면 뒤로가기 기록이 하나 줄어듭니다. 그게 끝난 뒤에 답장으로 옮깁니다.
 function leave(id){
   const depth=()=>+history.state?.puppyBack||0,before=depth();let left=20
   close()
   const wait=()=>{if(before&&depth()>=before&&left-->0)setTimeout(wait,60);else setTimeout(()=>visit(id),before?150:0)}
   wait()
 }
 function turnRow(x){
   const box=node('div','turn'+(openId===x.id?' open':'')),b=press('row','',()=>{openId=openId===x.id?'':x.id;draw()}),mid=node('span')
   mid.append(node('em','',x.text||'(내용 없음)'),node('small','',[all?/^[가-힣]{2,}\s/.test(x.who)?x.who.split(/\s+/)[0]:x.who:'',(dear?dayOf(x.at)+' ':'')+CLOCK.format(x.at),x.model,x.n>1?x.n+'번 생성':''].filter(Boolean).join(' · ')))
   b.append(mid,node('b','',money(x.won,x.usd)));b.setAttribute('aria-expanded',String(openId===x.id));box.append(b)
   if(openId===x.id){
     const more=node('div','more')
     for(const [k,v] of [['입력',comma(x.in)+' 토큰'],['출력',comma(x.out)+' 토큰'],...(x.n>1?[['다시 생성한 것까지',x.n+'번 합친 금액']]:[]),...(x.usd===null?[['금액','청구액 기록이 없어요']]:[])]){const p=node('p');p.append(node('span','',k),node('b','',v));more.append(p)}
     if(x.here){const g=press('go','이 답장으로 가기',()=>leave(x.id));g.insertAdjacentHTML('beforeend',line('M9 6l6 6-6 6').replace(/20/g,'14'));more.append(g)}
     box.append(more)
   }
   return box
 }
 function monthRow(x){
   const id='m'+x.month,on=openId===id,box=node('div','turn'+(on?' open':'')),b=press('row','',()=>{openId=on?'':id;draw()}),mid=node('span'),[y,m]=x.month.split('-')
   mid.append(node('em','',y+'년 '+ +m+'월'),node('small','',comma(x.n)+'턴'));b.append(mid,node('b','',money(x.won,x.usd)));b.insertAdjacentHTML('beforeend',line(on?'M6 15l6-6 6 6':'M6 9l6 6 6-6').replace('<svg','<svg class="fold"'));b.setAttribute('aria-expanded',String(on));box.append(b)
   if(on){
     const more=node('div','more')
     for(const [k,n,v] of all?x.list.map(g=>[g.who||'이름 없음',comma(g.n)+'턴',money(g.won,g.usd)]):[['입력','',comma(x.in)+' 토큰'],['출력','',comma(x.out)+' 토큰']]){const p=node('p'),t=node('span','',k);if(n)t.append(node('small','',n));p.append(t,node('b','',v));more.append(p)}
     box.append(more)
   }
   return box
 }
 // 비우기는 한 번 고르고, 같은 칸을 한 번 더 눌러야 지워집니다.
 function wipeSheet(){
   root.querySelector('.wipe')?.remove()
   const was=all;all=true;const list=view(),months=past();all=was
   const sum=(a,k)=>a.reduce((t,x)=>t+(x[k]||0),0),worth=a=>{const p=a.filter(x=>x.usd!==null);return p.length?money(p.every(x=>x.won!==null)?sum(p,'won'):null,sum(p,'usd')):''}
   const back=node('div','wipe'),card=node('div'),shut=()=>back.remove(),folds=sum(months,'n');let sure='',busy=false
   back.setAttribute('role','alertdialog');back.setAttribute('aria-modal','true');back.setAttribute('aria-label','기록 비우기')
   const paint=note=>{
     card.replaceChildren(node('h2','','어디까지 비울까?'))
     for(const [scope,name,text,won] of [...(folds?[['old','지난 기록만','달로 묶은 '+comma(folds)+'턴',worth(months)]]:[]),['all','전부',(folds?'최근 기록까지 ':'')+comma(folds+list.length)+'턴',worth([...list,...months])]]){
       const on=sure===scope,b=press('pick'+(on?' on':''),'',()=>{
         if(busy)return
         if(!on){sure=scope;paint();card.querySelector('.on')?.focus();return}
         busy=true
         const fail=()=>{clearTimeout(timer);wiping=null;busy=false;sure='';paint('비우지 못했어. 잠시 뒤에 다시 해 줘')},timer=setTimeout(fail,8000)
         wiping=cut=>{
           if(cut===null){fail();return}
           clearTimeout(timer);wiping=null;old={cut,m:{}}
           if(scope==='all'){turns={};seen=new Map();scanned=''}
           openId='';shown=60;shut();if(root){draw();root.querySelector('main').scrollTop=0}
         }
         try{ctx.sendToBackend({action:'led-clear',token:token+'-clear',scope})}catch{fail()}
       }),t=node('span')
       t.append(node('em','',on?'한 번 더 누르면 비워져':name),node('small','',on?name+' · 되돌릴 수 없어':text));b.append(t,node('b','',won));card.append(b)
     }
     if(note){const p=node('p','',note);p.setAttribute('role','status');card.append(p)}
     card.append(press('stop','그만두기',shut))
   }
   paint();back.append(card);back.addEventListener('click',e=>{if(e.target===back)shut()});root.querySelector('.book').append(back)
 }
 function draw(){
   if(!root)return
   const main=root.querySelector('main'),y=main.scrollTop,list=view(),months=past(),paid=[...list,...months].filter(x=>x.usd!==null)
   root.querySelector('header p').textContent=all?'모든 채팅':list[0]?.who||months[0]?.list[0].who||'이 채팅'
   const tabs=node('div','tabs');tabs.setAttribute('role','tablist')
   for(const [label,v] of [['이 채팅',false],['전체',true]]){const b=press('',label,()=>{all=v;openId='';shown=60;draw();main.scrollTop=0});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(all===v));tabs.append(b)}
   if(!list.length&&!months.length){main.replaceChildren(tabs,node('p','none',ready?'아직 기록이 없어요.\n답장을 받으면 여기에 한 턴씩 쌓여요.':'기록을 불러오는 중이에요.'));main.lastChild.style.whiteSpace='pre-line';return}
   const out=[tabs]
   if(paid.length){
     const top=node('div','top'),left=node('div'),ok=paid.every(x=>x.won!==null),sum=k=>paid.reduce((a,x)=>a+x[k],0),count=paid.reduce((a,x)=>a+(x.p??1),0)
     left.append(node('p','','한 턴 평균'),node('strong','',money(ok?sum('won')/count:null,sum('usd')/count)));top.append(left,holder(count,ok?sum('won'):null,sum('usd')))
     out.push(top)
   }
   if(list.length){const sub=node('div','sub');sub.append(node('span','','턴별 기록'),press('',dear?'비싼 순':'최신순',()=>{dear=!dear;openId='';shown=60;draw()}));out.push(sub)}
   const rows=dear?[...list].sort((a,b)=>(b.usd??-1)-(a.usd??-1)):list,cut=rows.slice(0,shown)
   if(!dear){
     const days=new Map(),count=new Map();for(const x of rows){const d=dayOf(x.at);count.set(d,(count.get(d)||0)+1)}
     for(const x of cut){const d=dayOf(x.at);if(!days.has(d)){const box=node('div','list'),h=node('div','day');h.append(node('span','',d),node('small','',count.get(d)+'턴'));box.append(h);days.set(d,box);out.push(box)}days.get(d).append(turnRow(x))}
   }else if(cut.length){const box=node('div','list');for(const x of cut)box.append(turnRow(x));out.push(box)}
   if(rows.length>shown)out.push(press('next','더 보기',()=>{shown+=100;draw()}))
   if(months.length){const sub=node('div','sub old'),box=node('div','list');sub.append(node('span','','지난 기록'));for(const x of months)box.append(monthRow(x));out.push(sub,box)}
   if(all&&ready)out.push(press('clear','기록 비우기',wipeSheet))
   main.replaceChildren(...out);main.scrollTop=y
 }
 function open(){
   if(host)return
   host=document.createElement('puppy-book');host.dataset.modal='puppy-book';root=host.attachShadow({mode:'open'})
   const dim=node('div','dim'),book=node('section','book'),head=node('header'),title=node('div'),x=press('x','',close)
   book.setAttribute('role','dialog');book.setAttribute('aria-modal','true');book.setAttribute('aria-label','버니 가계부')
   x.setAttribute('aria-label','닫기');x.innerHTML=line('M6 6l12 12M18 6 6 18');title.append(node('h1','','버니 가계부'),node('p'));head.append(title,x)
   book.append(head,node('main'));dim.append(book);root.append(node('style','',ledgerSkin),dim)
   dim.addEventListener('click',e=>{if(e.target===dim)close()})
   // 뒤로가기로 닫을 때는 바깥쪽 상자에 직접 신호가 옵니다.
   host.addEventListener('click',e=>{if(e.composedPath()[0]===host)close()})
   root.addEventListener('keydown',e=>e.stopPropagation())
   all=!ctx.getActiveChat?.()?.chatId||!document.querySelector('[data-component="ChatView"]');dear=false;openId='';shown=60
   document.body.append(host);scanned='';ask();rate();scan();draw()
 }
 function close(){host?.remove();host=null;root=null}
 window.addEventListener('keydown',e=>{if(host&&e.key==='Escape'){e.preventDefault();e.stopPropagation();const w=root.querySelector('.wipe');if(w)w.remove();else close()}},{capture:true,...opts})
 const icon=node('span');icon.style.cssText='display:inline-flex;width:20px;height:20px'
 icon.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m7.3 8.5 2 7 2.7-7 2.7 7 2-7M6.5 12h11"/></svg>'
 return {money,nice,rate:()=>{rate();return fx?.rate||null},tab:{id:LEDGER,name:'가계부',title:'버니 가계부',ext:true,icon,button:{click:open}},dispose(){ac.abort();clearInterval(clock);close();if(typeof off==='function')off()}}
}
function toolbox(ctx,onReady,visit){
 const book=ledger(ctx,visit)
 const page=node('style','',toolboxPage);document.head.append(page)
 const bar=document.createElement('puppy-bar'),pop=document.createElement('puppy-pop')
 const barRoot=bar.attachShadow({mode:'open'}),popRoot=pop.attachShadow({mode:'open'})
 const strip=node('div','bar'),panel=node('section','pop')
 barRoot.addEventListener('keydown',e=>e.stopPropagation())
 barRoot.append(node('style','',toolboxSkin),strip)
 popRoot.append(node('style','',toolboxSkin),panel);panel.hidden=true
 const ac=new AbortController(),opts={signal:ac.signal}

 // 고른 목록: 화면에는 바로 쓰고, 확장 저장소에도 남깁니다.
 const clean=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.length<200))].slice(0,60):null
 const name=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,20):''
 const readGroups=v=>GROUPS.map((g,i)=>({name:name(v?.[i]?.name),ids:clean(v?.[i]?.ids)||[...g.ids],folded:v?.[i]?.folded===true}))
 // 가계부 아이콘은 처음 한 번만 채팅방 메뉴에 넣어 두고, 그 뒤로는 고른 대로 따릅니다.
 const once=(v,list)=>v?.led||list.includes(LEDGER)?list:[...list,LEDGER]
 const pageRule=v=>({w:v?.w>0?Math.floor(v.w):8,l:v?.l>=0?Math.floor(v.l):6,wu:v?.wu==='tokens'?'tokens':'messages',lu:v?.lu==='tokens'?'tokens':'messages',on:v?.on!==false,off:v?.off===true})
 const read=v=>({led:true,lmb:pageRule(v?.lmb),home:clean(v?.home)||[...START.home],chat:once(v,clean(v?.chat)||[...START.chat]),pins:clean(v?.pins)||[],groups:readGroups(v?.groups)})
 let picks,touched=false
 try{picks=read(JSON.parse(localStorage.getItem('puppy-menu')||'null'))}catch{picks=read(null)}
 const token='menu-'+Date.now()+'-'+Math.random().toString(36).slice(2)
 const off=ctx.onBackendMessage(r=>{
   if(r?.token!==token||!r.data||touched)return
   picks=read(r.data);last='';sync()
 })
 try{ctx.sendToBackend({action:'menu-load',token})}catch{}
 function save(){
   touched=true
   try{localStorage.setItem('puppy-menu',JSON.stringify(picks))}catch{}
   try{ctx.sendToBackend({action:'menu-save',token:token+'-save',value:picks})}catch{}
 }

 // 끝의 번호는 확장을 다시 켤 때마다 바뀌므로 떼고 기억합니다.
 const stable=id=>/^(spindle:.*:tab:.*):\d+$/.exec(id)?.[1]??id
 function tabs(){
   const drawer=document.querySelector(DRAWER)
   if(!drawer)return []
   const out=[],seen=new Set()
   for(const b of drawer.querySelectorAll('button[data-tab-id]')){
     const id=stable(b.dataset.tabId)
     if(seen.has(id))continue
     seen.add(id)
     const label=b.querySelector('[class*="_tabLabel_"]')?.textContent.trim()
     out.push({id,name:label||b.title||id,title:b.title||label||id,ext:b.className.includes('tabBtnExtension'),icon:b.firstElementChild,button:b})
   }
   const gear=[...drawer.querySelectorAll('[data-spindle-mount="sidebar"] button:not([data-tab-id])')].filter(b=>b.querySelector('svg.lucide-settings')&&!b.closest('[data-drawer-folder-slot]')).pop()
   if(out.length)out.push(book.tab)
   if(gear)out.push({id:SETTINGS,name:'설정',title:'설정',ext:false,icon:gear.firstElementChild,button:gear})
   return out
 }
 function iconOf(tab){
   const box=node('span','ic')
   if(tab.icon)box.append(tab.icon.cloneNode(true))
   return box
 }
 function go(id){
   shut()
   tabs().find(t=>t.id===id)?.button.click()
 }
 function cell(tab,fn){
   const b=node('button');b.type='button';b.title=tab.title
   b.append(iconOf(tab),node('span','tx',tab.name));b.onclick=fn
   return b
 }
 const chosen=(where,all)=>picks[where].map(id=>all.find(t=>t.id===id)).filter(Boolean)
 function faceButton(fn){
   const b=node('button','gear');b.type='button';b.innerHTML=FACE
   b.title='보여줄 아이콘 고르기';b.setAttribute('aria-label',b.title);b.onclick=fn
   return b
 }
 let wide=false
 const CHEVRON=d=>'<svg aria-hidden="true" width="22" height="10" viewBox="0 0 22 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 function foldButton(out){
   const b=node('button','fold');b.type='button'
   b.title=out?'전체 보기':'접기';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',String(!out))
   b.innerHTML=CHEVRON(out?'M5 3l6 4 6-4':'M5 7l6-4 6 4');b.onclick=()=>spread(out)
   return b
 }
 function spread(on){
   if(wide===on)return
   wide=on
   drawBar(tabs())
 }
 function navOf(list,label){
   const nav=node('nav');nav.setAttribute('aria-label',label)
   for(const t of list)nav.append(cell(t,()=>go(t.id)))
   return nav
 }
 // 고른 아이콘은 윗줄 한 줄에 두고, 나머지는 묶음으로 나눠 아래에 펼칩니다.
 function placed(all){
   const rest=all.filter(t=>!picks.home.includes(t.id)),out=picks.groups.map(()=>[]),seen=new Set()
   picks.groups.forEach((g,i)=>{for(const id of g.ids){const t=rest.find(x=>x.id===id);if(t&&!seen.has(id)){seen.add(id);out[i].push(t)}}})
   const last=out[out.length-1],left=rest.filter(t=>!seen.has(t.id))
   last.push(...left.filter(t=>t.id!==SETTINGS),...left.filter(t=>t.id===SETTINGS))
   return out
 }
 function moreList(all){
   const box=node('div','more'),cols=[node('div','col'),node('div','col')],lists=placed(all)
   // 모두 펼쳤을 때는 옆 칸과 키를 맞추고, 하나라도 접으면 아래 칸이 위로 올라옵니다.
   box.classList.toggle('even',!lists.some((list,i)=>list.length&&picks.groups[i].folded))
   box.append(...cols)
   lists.forEach((list,i)=>{
     const part=node('section','box'+(list.length?'':' none')),head=node('div','cap'),h=node('h2'),title=picks.groups[i].name||GROUPS[i].title,b=node('button','',title)
     part.dataset.group=i;b.type='button';b.title='이름 바꾸기';b.setAttribute('aria-label',title+', 이름 바꾸기')
     b.onclick=()=>rename(h,i);h.append(b)
     const f=node('button'),label=()=>{const on=picks.groups[i].folded;part.classList.toggle('folded',on);f.title=title+(on?' 펼치기':' 접기');f.setAttribute('aria-label',f.title);f.setAttribute('aria-expanded',String(!on))}
     f.type='button';f.innerHTML='<svg aria-hidden="true" width="13" height="8" viewBox="0 0 13 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6l4.5-4L11 6"/></svg>'
     f.onclick=()=>{
       if(busy)return
       picks.groups[i].folded=!picks.groups[i].folded;save();label()
       box.classList.toggle('even',!lists.some((l,k)=>l.length&&picks.groups[k].folded));fit(box)
     }
     label();head.append(h,f);part.append(head);part.style.order=i;cols[i%2].append(part)
     for(const t of list){
       const c=cell(t,()=>go(t.id));c.dataset.id=t.id;part.append(c)
     }
   })
   return box
 }
 function fit(list){list.classList.remove('tall');list.classList.toggle('tall',list.scrollHeight>list.clientHeight+1)}
 function drawBar(all){
   if(busy){later=true;return}
   const show=chosen('home',all),x=strip.querySelector('nav')?.scrollLeft||0,had=!!strip.querySelector('.more'),y=strip.querySelector('.more')?.scrollTop||0
   const row=node('div','row'),nav=navOf(show,'바로가기')
   nav.classList.toggle('long',show.length>6)
   if(!show.length)nav.append(node('p','','토끼를 눌러 아이콘을 골라줘'))
   row.append(nav,faceButton(()=>opened==='home'?shut():open('home',true,wide?strip.querySelector('.row'):strip)))
   strip.replaceChildren(row,...(wide?[moreList(all)]:[]),foldButton(!wide))
   nav.scrollLeft=x
   const list=strip.querySelector('.more')
   if(list){list.classList.toggle('still',had);fit(list);list.scrollTop=y}
   if(opened==='home')anchor=wide?row:strip
 }
 // 이름 바꾸기나 순서 바꾸기를 하는 동안에는 줄을 다시 그리지 않습니다.
 let busy=false,later=false
 function free(){busy=false;later=false;drawBar(tabs())}
 function rename(h,i){
   if(busy)return
   busy=true
   const input=node('input');input.value=picks.groups[i].name||GROUPS[i].title;input.maxLength=20
   input.setAttribute('aria-label','묶음 이름');input.enterKeyHint='done'
   let done=false
   const end=keep=>{
     if(done)return
     done=true
     if(keep){const v=name(input.value);picks.groups[i].name=v===GROUPS[i].title?'':v;save()}
     free()
   }
   input.onkeydown=e=>{
     e.stopPropagation()
     if(e.isComposing)return
     if(e.key==='Enter'){e.preventDefault();end(true)}else if(e.key==='Escape')end(false)
   }
   input.onblur=()=>end(true)
   h.replaceChildren(input);input.focus();input.select()
 }
 let hold=0,lift=null,ghost=null
 function startLift(b,e){
   const box=b.closest('.more');if(!box)return
   busy=true;lift=b;swiped=true
   b.classList.add('lift');box.classList.add('sorting')
   ghost=node('div','ghost');for(const c of b.childNodes)ghost.append(c.cloneNode(true))
   popRoot.append(ghost);moveLift(e)
   try{strip.setPointerCapture(e.pointerId)}catch{}
   try{navigator.vibrate?.(12)}catch{}
 }
 function moveLift(e){
   ghost.style.transform='translate('+(e.clientX-ghost.offsetWidth/2)+'px,'+(e.clientY-58)+'px)'
   const box=lift.closest('.more');if(!box)return
   const at=barRoot.elementFromPoint(e.clientX,e.clientY)?.closest('.box>button,.box>.cap,.box')
   if(!at||at===lift)return
   if(at.matches('.cap')){if(at.nextElementSibling!==lift)at.after(lift);return}
   if(at.matches('.box')){if(at.lastElementChild!==lift&&e.clientY>at.lastElementChild.getBoundingClientRect().bottom)at.append(lift);return}
   const q=at.getBoundingClientRect(),after=e.clientY>q.top+q.height/2
   if(after?at.nextElementSibling!==lift:at.previousElementSibling!==lift)after?at.after(lift):at.before(lift)
 }
 function endLift(keep){
   const box=lift.closest('.more')
   ghost.remove();ghost=null;lift=null
   if(keep&&box){
     const now=picks.groups.map(()=>[])
     for(const part of box.querySelectorAll('.box'))for(const el of part.children)if(el.dataset.id)now[+part.dataset.group].push(el.dataset.id)
     const shown=new Set(now.flat())
     picks.groups.forEach((g,k)=>{g.ids=[...now[k],...g.ids.filter(id=>!shown.has(id))]})
     save()
   }
   free()
 }

 // 줄을 아래로 쓸면 펼치고 위로 쓸면 접습니다. 쓸어 넘긴 손가락은 누른 것으로 치지 않습니다.
 let from=null,swiped=false
 strip.addEventListener('pointerdown',e=>{
   if(lift||e.isPrimary===false)return
   from={x:e.clientX,y:e.clientY};swiped=false;clearTimeout(hold)
   const b=e.target.closest?.('.box>button')
   if(b&&!busy)hold=setTimeout(()=>{if(from&&!swiped&&b.isConnected)startLift(b,e)},380)
 },opts)
 strip.addEventListener('pointermove',e=>{
   if(lift){e.preventDefault();moveLift(e);return}
   if(!from||swiped)return
   const x=e.clientX-from.x,y=e.clientY-from.y
   if(Math.hypot(x,y)>9)clearTimeout(hold)
   if(!busy&&Math.abs(y)>22&&Math.abs(y)>Math.abs(x)){swiped=true;try{strip.setPointerCapture(e.pointerId)}catch{};spread(y>0)}
 },opts)
 for(const type of ['pointerup','pointercancel'])strip.addEventListener(type,()=>{
   clearTimeout(hold);from=null
   if(lift)endLift(type==='pointerup')
   setTimeout(()=>{swiped=false},60)
 },opts)
 strip.addEventListener('touchmove',e=>{if(lift)e.preventDefault()},{...opts,passive:false})
 strip.addEventListener('contextmenu',e=>{if(!e.target.closest?.('input'))e.preventDefault()},opts)
 strip.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopPropagation()}},{capture:true,signal:ac.signal})

 let opened='',editing=false,anchor=null
 function shut(){opened='';menu.setAttribute('aria-expanded','false');editing=false;anchor=null;panel.hidden=true;panel.replaceChildren()}
 function place(){
   if(!anchor?.isConnected){shut();return}
   const y=Math.max(8,anchor.getBoundingClientRect().bottom+4),h=window.visualViewport?.height||innerHeight
   panel.style.top=y+'px';panel.style.maxHeight=Math.max(180,h-y-16)+'px'
 }
 function open(where,edit,from){
   opened=where;editing=edit;anchor=from
   const view=document.querySelector('[data-component="ChatView"]'),style=view&&getComputedStyle(view)
   for(const key of ['page','ink','body','line','copper']){
     const color=style?.getPropertyValue('--ky-'+key).trim()
     if(color&&CSS.supports('color',color))pop.style.setProperty('--tb-'+key,color)
     else pop.style.removeProperty('--tb-'+key)
   }
   // 채팅방에서는 입력창과 똑같은 색으로, 비치지 않게 칠합니다.
   const box=where==='chat'&&view?.querySelector('[data-component="InputArea"]'),paint=box?getComputedStyle(box).backgroundColor:'',solid=/^rgb\(/.test(paint)
   if(solid)pop.style.setProperty('--tb-page',paint)
   panel.classList.toggle('solid',solid)
   menu.setAttribute('aria-expanded',String(where==='chat'))
   panel.hidden=false;drawPanel();place()
 }
 function drawPanel(){
   const all=tabs(),y=panel.querySelector('.list')?.scrollTop||0
   panel.classList.toggle('edit',editing)
   panel.setAttribute('aria-label',editing?'보여줄 아이콘':'메뉴')
   const head=node('div','head'),list=node('div','list')
   head.append(node('b','',editing?'보여줄 아이콘':'메뉴'))
   if(editing){
     const done=node('button','done','완료');done.type='button'
     done.onclick=()=>{if(opened==='chat'){editing=false;drawPanel()}else shut()}
     head.append(done)
   }else head.append(faceButton(()=>{editing=true;drawPanel()}))
   const groups=editing?[all.filter(t=>!t.ext),all.filter(t=>t.ext)]:[chosen(opened,all)]
   for(const group of groups){
     if(!group.length)continue
     const grid=node('div','grid')
     for(const t of group){
       if(!editing){grid.append(cell(t,()=>go(t.id)));continue}
       const rank=chosen(opened,all).findIndex(x=>x.id===t.id)
       const b=cell(t,()=>{
         const list=picks[opened]
         picks[opened]=list.includes(t.id)?list.filter(x=>x!==t.id):[...list,t.id]
         save();drawPanel();if(opened==='home')drawBar(tabs())
       })
       b.setAttribute('aria-pressed',String(rank>=0))
       if(rank>=0)b.append(node('span','no',String(rank+1)))
       grid.append(b)
     }
     list.append(grid)
   }
   panel.replaceChildren(head)
   if(!editing&&!chosen(opened,all).length)list.append(node('p','hint','토끼를 눌러 아이콘을 골라줘'))
   panel.append(list);list.scrollTop=y
 }
 window.addEventListener('pointerdown',e=>{
   if(!opened)return
   const path=e.composedPath()
   if(!path.includes(pop)&&!path.includes(bar)&&!path.includes(menu))shut()
 },{capture:true,signal:ac.signal})
 window.addEventListener('keydown',e=>{if(opened&&e.key==='Escape'){e.preventDefault();e.stopPropagation();shut()}},{capture:true,signal:ac.signal})
 window.addEventListener('resize',()=>opened&&place(),opts)
 popRoot.addEventListener('keydown',e=>e.stopPropagation(),opts)

 const menu=button('메뉴','menu',()=>opened==='chat'?shut():open('chat',false,menu))
 menu.dataset.puppyKey='';menu.setAttribute('aria-expanded','false')

 function sortMenu(){
   const list=document.querySelector('[data-component="LandingPageTabs"] [class*="_dropdown_"][role="menu"]')
   if(!list||list.querySelector('[data-puppy-order]'))return
   const way=()=>list.parentElement?.querySelector(':scope>button:not([aria-haspopup])')
   if(!way())return
   const b=node('button');b.type='button';b.dataset.puppyOrder='';b.setAttribute('role','menuitem')
   const label=()=>{b.replaceChildren(node('span','',way()?.title||'순서'),node('span','','바꾸기'))}
   b.onclick=()=>{way()?.click();setTimeout(label,40)}
   label();list.append(b)
 }
 const HELLO='꒰ᐢ. .ᐢ꒱ · · ·'
 function hello(input,on){
   if(!input)return
   if(on&&input.placeholder!==HELLO){input.dataset.puppyHint=input.placeholder;input.placeholder=HELLO}
   else if(!on&&'puppyHint' in input.dataset){input.placeholder=input.dataset.puppyHint;delete input.dataset.puppyHint}
 }
 function words(on){
   hello(document.querySelector('[data-component="LandingPageTabs"] input[type="search"]'),on)
   const box=document.querySelector(PICKER.replace('html[data-puppy-skin] ',''))
   if(!box)return
   hello(box.querySelector('[class*="_searchRow_"] input'),on)
   const h=box.querySelector('h3'),who=h?.textContent.split(' · ').slice(1).join(' · ').trim()
   if(on&&who){if(h.dataset.puppyName!==who)h.dataset.puppyName=who}
   else if(h)delete h.dataset.puppyName
 }
 // 채팅 고르는 창에서 고정한 채팅을 '새 채팅 시작' 바로 밑에 모읍니다.
 const BOX=PICKER.replace('html[data-puppy-skin] ','')
 function chatId(card){
   const key=Object.keys(card).find(k=>k.startsWith('__reactFiber$')),id=key&&card[key]?.key
   return typeof id==='string'&&id.length<200?id:''
 }
 function pinned(){
   managed();favorites();seekers()
   const box=document.querySelector(BOX)
   if(!box)return
   for(const card of box.querySelectorAll('[class*="_list_"]>[class*="_card_"]')){
     const fixed=card.matches('button'),at=fixed?-1:picks.pins.indexOf(chatId(card)),order=fixed?'-1000':at<0?'':String(at-500)
     if(card.style.order!==order)card.style.order=order
     // '4일 전 업데이트됨'에서 '4일 전'만 남깁니다.
     for(const m of card.querySelectorAll('[class*="_metaItem_"]')){
       short(m);const t=m.lastChild
       if(t?.nodeType===3&&/^\s*메시지 [\d,]+개\s*$/.test(t.data))t.data=t.data.replace(/^\s*메시지 /,'')
     }
     if(card.hasAttribute('data-puppy-pin')!==(at>=0))card.toggleAttribute('data-puppy-pin',at>=0)
   }
 }
 // 즐겨찾기만 보기. 루미버스가 별표 단 캐릭터를 앞에 모아 주므로 나머지만 숨깁니다.
 const star=node('button');star.type='button';star.dataset.puppyStar='';star.setAttribute('aria-label','즐겨찾기만 보기')
 star.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2.800 2.850 5.800 6.400.9-4.650 4.500 1.100 6.350L12 17.350l-5.700 3 1.100-6.350L2.750 9.500l6.400-.9Z"/></svg>'
 const noStar=node('p','','즐겨찾기가 아직 없어요.\n카드를 길게 누르면 추가할 수 있어요.');noStar.dataset.puppyNostar=''
 let stars=false
 function favorites(){
   const root=document.documentElement,bar=document.querySelector('[data-component="LandingPageTabs"]'),on=stars&&!!bar&&root.hasAttribute('data-puppy-skin')
   if(bar&&star.parentElement!==bar)bar.append(star)
   if(star.getAttribute('aria-pressed')!==String(stars))star.setAttribute('aria-pressed',String(stars))
   if(root.hasAttribute('data-puppy-stars')!==on)root.toggleAttribute('data-puppy-stars',on)
   const main=on&&document.querySelector('[data-component="LandingPageMain"]'),box=main&&main.querySelector('[class*="_virtualChats_"]')
   for(const x of document.querySelectorAll('[data-puppy-cut]'))if(x!==box){x.style.removeProperty('max-height');delete x.dataset.puppyCut}
   if(!main){noStar.remove();return}
   const cards=[...main.querySelectorAll('[class*="_favoriteCard_"],[class*="_favoriteListItem_"]')]
   // 숨긴 카드가 있던 만큼 아래가 비지 않게 마지막 즐겨찾기까지만 남깁니다.
   if(box){
     let low=0;for(const c of cards){const row=c.closest('[class*="_virtualRow_"]')||c;low=Math.max(low,row.getBoundingClientRect().bottom)}
     const scale=parseFloat(getComputedStyle(root).getPropertyValue('--lumiverse-ui-scale'))||1,max=Math.max(0,Math.ceil((low-box.getBoundingClientRect().top)/scale))+'px'
     if(box.style.maxHeight!==max){box.style.setProperty('max-height',max,'important');box.dataset.puppyCut=''}
   }
   const none=!cards.length&&!!box
   if(none&&noStar.parentElement!==main)main.append(noStar);else if(!none)noStar.remove()
 }
 star.onclick=()=>{stars=!stars;favorites()}
 // 채팅 목록과 채팅 관리의 검색창은 돋보기를 눌러야 나옵니다.
 function seekers(){
   if(!document.documentElement.hasAttribute('data-puppy-skin'))return
   for(const box of document.querySelectorAll(BOX+','+MBOX)){
     const row=box.querySelector(':scope>[class*="_searchRow_"]'),input=row?.querySelector('input'),kind=row?.querySelector('select')
     if(!input)continue
     let b=box.querySelector(':scope>[data-puppy-seek]')
     const show=(on,user)=>{
       box.toggleAttribute('data-puppy-search',on);b.setAttribute('aria-expanded',String(on))
       if(on){if(user)input.focus({preventScroll:true});return}
       // 접을 때는 찾던 말을 지우고 전체 목록으로 돌아갑니다.
       if(input.value){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'');input.dispatchEvent(new Event('input',{bubbles:true}))}
       if(kind&&!kind.disabled&&kind.selectedIndex>0){Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(kind,kind.options[0].value);kind.dispatchEvent(new Event('change',{bubbles:true}))}
     }
     if(!b){
       b=node('button');b.type='button';b.dataset.puppySeek='';b.setAttribute('aria-label','검색');b.title='검색'
       b.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>'
       b.onclick=e=>{e.stopPropagation();b.show(!box.hasAttribute('data-puppy-search'),true)};box.append(b)
       b.show=show;show(!!input.value||kind?.selectedIndex>0,false)
     }
     b.show=show
     if(input.value&&!box.hasAttribute('data-puppy-search'))show(true,false)
   }
 }
 const MBOX=MANAGE.replace('html[data-puppy-skin] ',''),DOTS='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>'
 const pressed=(card,name)=>card.querySelector('[class*="_cardActions_"] button:has(svg[class*="lucide-'+name+'"])')
 let cardPop=null
 function closePop(){cardPop?.remove();cardPop=null}
 function openPop(card,dots){
   closePop()
   const id=chatId(card),on=picks.pins.includes(id),box=node('div');box.dataset.puppyPop='';box.setAttribute('role','menu')
   const add=(label,path,run,cls='')=>{
     const b=node('button',cls);b.type='button';b.setAttribute('role','menuitem')
     b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'
     b.append(label);b.onclick=e=>{e.stopPropagation();closePop();run()};box.append(b)
   }
   if(id)add(on?'고정 풀기':'고정하기',PIN,()=>{picks.pins=on?picks.pins.filter(x=>x!==id):[...picks.pins,id];save();pinned()})
   for(const [label,path,name,cls] of [['이름 변경','<path d="M21.2 6.8a1 1 0 0 0-4-4L3.8 16.2 2.5 21.5l5.3-1.3ZM15 5l4 4"/>','pencil'],['내보내기','<path d="M12 15V3M7 10l5 5 5-5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>','download'],['삭제',TRASH,'trash','bad']])
     if(pressed(card,name))add(label,path,()=>pressed(card,name)?.click(),cls)
   document.body.append(box);cardPop=box
   const scale=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lumiverse-ui-scale'))||1,q=dots.getBoundingClientRect()
   box.style.left=Math.max(8,q.right/scale-box.offsetWidth-6)+'px'
   box.style.top=Math.max(8,Math.min(q.bottom/scale+2,innerHeight/scale-box.offsetHeight-8))+'px'
 }
 for(const t of ['pointerdown','wheel'])document.addEventListener(t,e=>{if(cardPop&&!cardPop.contains(e.target)&&!e.target.closest?.('[data-puppy-dots]'))closePop()},{capture:true,passive:true,signal:ac.signal})
 document.addEventListener('scroll',e=>{if(cardPop&&!cardPop.contains(e.target))closePop()},{capture:true,passive:true,signal:ac.signal})
 window.addEventListener('popstate',closePop,opts)
 // 카드를 누르면 그 채팅으로 갑니다. 여러 개 고르는 중에는 루미버스가 하던 대로 둡니다.
 document.addEventListener('click',e=>{
   if(!document.documentElement.hasAttribute('data-puppy-skin'))return
   const card=e.target.closest?.(MBOX+' [class*="_card_"]')
   if(!card||card.matches('[class*="_cardSelectable_"]')||e.target.closest('button,input,a'))return
   const go=pressed(card,'arrow-right')
   if(go)go.click();else card.closest('[role="dialog"]')?.querySelector(':scope>button[class*="_closeBtn_"]')?.click()
 },opts)
 function managed(){
   const box=document.documentElement.hasAttribute('data-puppy-skin')&&document.querySelector(MBOX)
   if(!box){closePop();return}
   hello(box.querySelector('[class*="_searchRow_"] input'),true)
   for(const b of box.querySelectorAll('[class*="_toolbar_"]>button'))for(const t of b.childNodes)if(t.nodeType===3&&t.data.trim()==='ST 가져오기')t.data='ST'
   for(const card of box.querySelectorAll('[class*="_body_"]>[class*="_card_"]')){
     const at=picks.pins.indexOf(chatId(card)),order=at<0?'':String(at-500)
     if(card.style.order!==order)card.style.order=order
     if(card.hasAttribute('data-puppy-pin')!==(at>=0))card.toggleAttribute('data-puppy-pin',at>=0)
     for(const m of card.querySelectorAll('[class*="_cardMetaItem_"]'))short(m)
     if(!card.querySelector('[data-puppy-dots]')){
       const b=node('button');b.type='button';b.dataset.puppyDots='';b.setAttribute('aria-label','추가 옵션');b.innerHTML=DOTS
       b.onclick=e=>{e.stopPropagation();cardPop?closePop():openPop(card,b)}
       card.append(b)
     }
   }
 }
 // 프롬프트 모의 실행과 세부 구성 창. 루미버스가 그린 글은 건드리지 않고, 보여줄 말만 속성으로 붙입니다.
 const cls=n=>'[class*="_'+n+'_"]'
 const GROUP=[[/^(chat history|채팅 기록)$/i,'채팅 기록'],[/^(lumiverse prompts|lumiverse 프롬프트)$/i,'프롬프트'],[/^(long-term memory|장기 기억)$/i,'장기 기억'],[/^(world info|월드 정보)$/i,'로어북'],[/^(extensions|확장 기능)/i,'확장 · 작가 노트'],[/^(sidecar|보조 분석)/i,'보조 분석'],[/^(system|시스템)$/i,'시스템'],[/^(assembly breakdown|조합 분석)$/i,'프롬프트 구성'],[/^(context budget|컨텍스트 예산)$/i,'글자 수 한도'],[/^(messages?|메시지)$/i,'메시지'],[/^(parameters|매개변수)$/i,'매개변수']]
 const TONES={'#66755a':['#66755a','#a3ad8f','#d2d6c4','#c2a88c','#cfcabd','#8f9c9a','#8a7a66'],'#526179':['#526179','#8795ab','#b4bfce','#7f9c9b','#c9ced6','#a08f9c','#5f7672'],'#836953':['#836953','#b4957c','#dac5b1','#9c9f80','#cfc6bd','#c08e7a','#6f7462']}
 const groupName=t=>GROUP.find(g=>g[0].test(t))?.[1]||t
 const say=(el,text,side)=>{
   if(!el)return
   for(const [k,v] of [['puppyText',text],['puppySide',side]]){if(v===undefined||v===''){if(k in el.dataset)delete el.dataset[k]}else if(el.dataset[k]!==v)el.dataset[k]=v}
 }
 const digits=t=>Number((t.match(/\d[\d.,\s\u00a0\u202f]*/)?.[0]||'').replace(/\D/g,''))||0
 const comma=n=>n.toLocaleString('en-US')
 const modelName=t=>{const at=t.indexOf(' / ');if(at<0)return t;const m=t.slice(at+3).trim();return m.slice(m.lastIndexOf('/')+1).replace(/\[[^\]]*\]$/,'')+' · '+t.slice(0,at).trim()}
 function castName(){
   let n='';try{n=(ctx.messages?.getRecent?.(12)||[]).filter(m=>!m.is_user&&m.name).pop()?.name||''}catch{}
   n=String(n).trim();return (/^[가-힣]{2,}\s/.test(n)||n.length>8?n.split(/\s+/)[0]:n).slice(0,12)||'캐릭터'
 }
 const roleName=(t,who)=>({system:'시스템',user:'나',assistant:who})[t.trim().toLowerCase()]||t.trim()
 const sizes=t=>t.trim().replace(/\d{4,}/g,n=>comma(+n)).replace(/\s*•\s*/g,' · ')
 let promptBox=null,promptWho='';const promptWatch=new MutationObserver(()=>drawPrompt())
 function prompts(){
   let box=null
   if(document.documentElement.hasAttribute('data-puppy-skin'))for(const d of document.querySelectorAll('body>*>[class*="_modal_"]')){
     const h=d.querySelector(':scope>'+cls('header')+'>:is(h2,h3)');if(!h)continue
     const known=/^(프롬프트 (모의 실행|세부 구성)|Prompt (Dry Run|Breakdown))$/.test(h.textContent.trim())
     if(known||d.querySelector(':scope>'+cls('footer')+'>'+cls('footerTotal'))&&d.querySelector(':scope>'+cls('body'))){box=d;break}
   }
   if(box!==promptBox){
     clearPrompt();promptBox=box
     if(box){promptWho=castName();box.dataset.puppyPrompt=box.querySelector(':scope>'+cls('header')+'>'+cls('headerTitle'))?'dry':'items';promptWatch.observe(box,{childList:true,subtree:true,characterData:true})}
   }
   if(box)drawPrompt()
 }
 function clearPrompt(){
   promptWatch.disconnect()
   if(!promptBox)return
   for(const el of [promptBox,...promptBox.querySelectorAll('[data-puppy-text],[data-puppy-side],[data-puppy-tone],[data-puppy-row],[data-puppy-off],[data-puppy-end]')]){for(const k of ['Prompt','Picked','Text','Side','Tone','Row','Off','End'])delete el.dataset['puppy'+k];el.style.removeProperty('--puppy-tone')}
   for(const i of promptBox.querySelectorAll('i[data-puppy-dot]'))i.remove()
   promptBox=null
 }
 function drawPrompt(){
   const box=promptBox;if(!box?.isConnected)return
   const all=n=>box.querySelectorAll(cls(n)),dry=box.dataset.puppyPrompt==='dry'
   const badge=box.querySelector(':scope>'+cls('header')+'>span');if(badge)say(badge,modelName(badge.textContent))
   for(const b of all('roleBadge'))say(b,roleName(b.textContent,promptWho))
   for(const b of box.querySelectorAll(cls('messageCard')+' '+cls('tokenRole')))say(b,roleName(b.textContent,promptWho))
   for(const n of ['messageIndex','messageCardIndex'])for(const e of all(n))say(e,e.textContent.trim().replace(/^#(\d+)$/,'$1번'))
   for(const n of ['messageMeta','messageInspectorMeta','messageCardMeta'])for(const e of all(n))say(e,sizes(e.textContent))
   for(const h of all('collapsibleHeader')){
     const t=h.textContent.replace(/\s+/g,' ').trim(),m=/^(.*?)\s*\((.*)\)$/.exec(t),side=(m?.[2]||'').replace(/^(\d+)(?=,|$)/,'$1개').replace(/개 활성화/,'개 켜짐').replace(/^예산 범위 내$/,'여유 있음')
     say(h,groupName(m?m[1]:t),side)
   }
   const spans=[...box.querySelectorAll(':scope>'+cls('footer')+'>span')],total=spans.find(x=>x.matches(cls('footerTotal')))
   const off=(el,on)=>{if(el.hasAttribute('data-puppy-off')!==on)el.toggleAttribute('data-puppy-off',on)}
   const end=el=>{if(!el.hasAttribute('data-puppy-end'))el.setAttribute('data-puppy-end','')}
   let sum=0
   if(dry){
     const history=spans.find(x=>/^\+/.test(x.textContent.trim())),count=spans.find(x=>x!==total&&x!==history)
     if(count){off(total,true);say(count,comma(digits(count.textContent)),'토큰')}
     if(history){say(history,'그중 채팅 기록 '+comma(digits(history.textContent)));end(history)}
     return
   }
   if(total){
     sum=digits(total.textContent)
     const max=spans.find(x=>/^\//.test(x.textContent.trim())),m=max&&/^\/\s*([^(]+)\(([\d.]+)%\)/.exec(max.textContent.trim())
     say(total,comma(sum),m?'/ '+comma(digits(m[1]))+' 토큰':'토큰')
     if(m){say(max,Math.round(+m[2])+'% 사용');end(max)}
     for(const x of spans)if(/^\+\s*(채팅 기록|[\d,.\s]+history)/i.test(x.textContent.trim()))off(x,true)
   }
   const share=n=>sum?(n/sum*100).toFixed(1)+'%':''
   const legend=[...all('legendDot')].map(d=>d.style.background),accent=getComputedStyle(box).getPropertyValue('--pb-accent').trim().toLowerCase(),tones=TONES[accent]||TONES['#836953']
   const tone=(el,color)=>{const at=legend.indexOf(color);if(at<0)return;const v=tones[at%tones.length];if(el.style.getPropertyValue('--puppy-tone')!==v)el.style.setProperty('--puppy-tone',v);if(!el.hasAttribute('data-puppy-tone'))el.setAttribute('data-puppy-tone','')}
   for(const n of ['stackedBarSegment','accordionDot'])for(const d of all(n))tone(d,d.style.background)
   for(const h of all('accordionHeader')){
     const [name,count]=h.querySelectorAll(':scope>span');if(!name||!count)continue
     const label=groupName(name.textContent.trim()),n=digits(count.textContent)
     say(name,label);say(count,comma(n),label==='보조 분석'?' ':share(n))
   }
   for(const row of all('cacheSummary')){
     const [name,...parts]=row.querySelectorAll(':scope>span');if(!name)continue
     if(/캐시|cache/i.test(name.textContent)){
       say(name,'캐시')
       for(const p of parts){const m=/^(.*?)\s*([\d,.\s\u00a0\u202f]+)$/.exec(p.textContent.trim());if(m)say(p,m[1],m[2].trim())}
     }else if(parts[0]){
       const n=digits(parts[0].textContent)
       if(!row.querySelector('[data-puppy-dot]')){const i=node('i');i.dataset.puppyDot='';row.prepend(i)}
       tone(row.firstElementChild,legend[0])
       if(!('puppyRow' in row.dataset))row.dataset.puppyRow=''
       say(name,groupName(name.textContent.trim()));say(parts[0],comma(n),share(n))
     }
   }
 }
 document.addEventListener('click',e=>{
   if(!promptBox||!e.target.closest?.('[data-puppy-prompt="items"] '+cls('entryRow')))return
   const box=promptBox;box.dataset.puppyPicked=''
   // 고른 내용은 목록 맨 아래에 있어서, 그 자리까지 내려 줍니다.
   setTimeout(()=>{
     const body=box.querySelector(':scope>'+cls('body')),to=body?.querySelector(cls('entryInspector'))
     if(to)body.scrollBy({top:to.getBoundingClientRect().top-body.getBoundingClientRect().top-12,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
   },60)
 },opts)
 // 답변 아래 줄: 오른쪽 끝에 글자 수와 영수증 동전을 나란히 둡니다.
 const COIN='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m7.3 8.5 2 7 2.7-7 2.7 7 2-7M6.5 12h11"/></svg>'
 // 구글 카본·아르곤의 기본 단가(100만 토큰당 달러). Flex 는 기본 단가의 반값이라, 청구액이 반이면 Flex 로 봅니다.
 const LIST=[{model:/gemini-4-(carbon|argon)/i,prices:[[Date.UTC(2026,11,1),4,.2,20],[0,2,.1,10]]}]
 let paid=new Map(),paidAt=0
 function usageOf(m){
   const x=obj(m.extra),i=m.swipe_id||0,pick=k=>obj(Array.isArray(x[k+'BySwipe'])&&x[k+'BySwipe'][i]||x[k]),u=pick('usage'),raw=obj(u.provider_raw),meta=pick('generationMetrics'),total=num(u.prompt_tokens)
   if(total===undefined)return null
   const d=obj(raw.prompt_tokens_details),read=num(d.cached_tokens,obj(raw.input_tokens_details).cached_tokens,raw.cache_read_input_tokens,raw.prompt_cache_hit_tokens,raw.cachedContentTokenCount)||0
   const write=num(d.cache_write_tokens,raw.cache_creation_input_tokens,raw.cache_write_tokens)||0,out=num(u.completion_tokens)||0
   let usd=num(raw.cost);if(usd!==undefined&&raw.is_byok===true)usd+=num(obj(raw.cost_details).upstream_inference_cost)||0
   const model=String(meta.model||''),stamp=num(m.swipe_dates?.[i],m.send_date,m.created_at)||0,at=stamp<1e12?stamp*1000:stamp
   let flex=/(^|[-:/_])flex($|[-:/_])/i.test(model)||[meta.serviceTier,raw.service_tier].some(t=>String(t||'').toLowerCase()==='flex')
   const p=LIST.find(l=>l.model.test(model))?.prices.find(l=>at>=l[0])
   if(!flex&&p&&usd){const full=(Math.max(0,total-read)*p[1]+read*p[2]+out*p[3])/1e6;flex=usd/full>.45&&usd/full<.57}
   return {at,in:Math.max(0,total-read-write),read,write,out,model,usd:usd??null,flex:flex&&usd>0}
 }
 function learn(){
   paidAt=Date.now()
   try{const list=ctx.messages?.getRecent?.(200)||[];paid=new Map(list.map(m=>[m.id,!m.is_user&&!!usageOf(m)]))}catch{}
   for(const v of paid.values())if(v){book.rate();break}
 }
 const WHEN=new Intl.DateTimeFormat('ko-KR',{year:'2-digit',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})
 let slip=null,slipFor=null
 function closeSlip(){slip?.remove();slip=null;slipFor?.setAttribute('aria-expanded','false');slipFor=null}
 function openSlip(id,button){
   let m=null;try{m=(ctx.messages?.getRecent?.(200)||[]).find(x=>x.id===id)}catch{}
   const u=m&&usageOf(m);if(!u)return
   const fx=book.rate(),won=v=>book.money(fx&&v!==null?v*fx:null,v),box=node('div'),paper=node('div'),head=node('header'),row=(cls,k,...v)=>{const p=node('p',cls);p.append(node('span','',k),...v);paper.append(p)}
   box.dataset.puppySlip='';box.setAttribute('role','dialog');box.setAttribute('aria-label','영수증')
   head.innerHTML=FACE;if(u.model)head.append(node('h2','',book.nice(u.model)))
   if(u.at)head.append(node('small','',WHEN.format(u.at)));paper.append(head);box.append(paper)
   for(const [k,v] of [['입력 토큰',u.in],['캐시 읽기',u.read],['캐시 쓰기',u.write],['출력·추론',u.out]])row('',k,node('b','',v.toLocaleString('en-US')))
   row('turn','합계',...(u.flex?[node('s','',won(u.usd*2))]:[]),node('b','',won(u.usd)))
   document.body.append(box);slip=box;slipFor=button;button.setAttribute('aria-expanded','true')
   const scale=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lumiverse-ui-scale'))||1,q=button.getBoundingClientRect(),above=q.top/scale-box.offsetHeight-2
   box.style.left=Math.max(8,Math.min(q.left/scale,innerWidth/scale-box.offsetWidth-8))+'px'
   box.style.top=(above>=8?above:Math.min(q.bottom/scale+2,innerHeight/scale-box.offsetHeight-8))+'px'
 }
 document.addEventListener('pointerdown',e=>{if(slip&&!slip.contains(e.target)&&!slipFor?.contains(e.target))closeSlip()},{capture:true,passive:true,signal:ac.signal})
 document.addEventListener('scroll',e=>{if(slip&&!slip.contains(e.target))closeSlip()},{capture:true,passive:true,signal:ac.signal})
 document.addEventListener('keydown',e=>{if(slip&&e.key==='Escape')closeSlip()},{capture:true,...opts})
 window.addEventListener('popstate',closeSlip,opts)
 function counts(){
   const on=document.documentElement.hasAttribute('data-puppy-skin')&&!!ctx.messages?.getContent,cards=[...document.querySelectorAll('[data-component="ChatView"] [data-virtual-index]>[data-component="MinimalMessage"][data-message-id]')]
   if(slip&&!slipFor?.isConnected)closeSlip()
   // 사용량은 답장이 끝난 뒤에 저장되므로, 아직 없는 답장은 잠시 뒤 다시 봅니다.
   if(on&&cards.some(c=>c.dataset.part==='character'&&!paid.get(c.dataset.messageId))&&(cards.some(c=>!paid.has(c.dataset.messageId))&&Date.now()-paidAt>300||Date.now()-paidAt>4000))learn()
   for(const card of cards){
     const row=card.parentElement,old=row.querySelector(':scope>[data-puppy-foot]'),id=card.dataset.messageId
     let text=null
     if(on&&card.dataset.part==='character'&&!card.querySelector('textarea'))try{text=ctx.messages.getContent(id)}catch{}
     if(typeof text==='string')text=text.replace(/<(think|thinking)>[\s\S]*?<\/\1>/gi,'').trim()
     if(!text){old?.remove();continue}
     let el=old
     if(!el){el=node('div');el.dataset.puppyFoot='';el.append(node('span'))}
     const count=el.lastChild,label=text.length+' 자',coin=el.querySelector('button')
     if(count.textContent!==label)count.textContent=label
     if(!coin&&paid.get(id)){
       const b=node('button');b.type='button';b.innerHTML=COIN;b.setAttribute('aria-label','영수증');b.setAttribute('aria-expanded','false')
       b.onclick=e=>{e.stopPropagation();const same=slipFor===b;closeSlip();if(!same)openSlip(el.dataset.puppyFoot,b)};el.prepend(b)
     }else if(coin&&!paid.get(id))coin.remove()
     if(el.dataset.puppyFoot!==id)el.dataset.puppyFoot=id
     if(row.lastElementChild!==el)row.append(el)
   }
 }
 // 글자 수 아래 간격을 구분선 아래 간격과 맞춥니다. 화면마다 줄 사이 여백이 달라 실제로 재고, 두 번 같을 때만 바꿉니다.
 let gapSeen=null
 // 글자가 실제로 그려진 위끝과 아래끝을 화면에서 잽니다.
 const pen=document.createElement('canvas').getContext('2d')
 function inked(el,text,scale){
   const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let t=null
   while((t=walk.nextNode())&&!t.data.trim());
   if(!t||!pen)return null
   const c=getComputedStyle(t.parentElement),range=document.createRange(),from=t.data.search(/\S/);range.setStart(t,from);range.setEnd(t,from+1)
   const q=range.getClientRects()[0];if(!q?.height)return null
   pen.font=c.fontWeight+' '+parseFloat(c.fontSize)*20+'px '+c.fontFamily
   const m=pen.measureText(text),box=m.fontBoundingBoxAscent+m.fontBoundingBoxDescent,base=q.top+q.height*m.fontBoundingBoxAscent/box
   return {top:base-m.actualBoundingBoxAscent/20*scale,bottom:base+m.actualBoundingBoxDescent/20*scale}
 }
 function footGap(){
   const root=document.documentElement,scale=parseFloat(getComputedStyle(root).getPropertyValue('--lumiverse-ui-scale'))||1
   for(const foot of document.querySelectorAll('[data-virtual-index]>[data-puppy-foot]')){
     const row=foot.parentElement,next=document.querySelector('[data-chat-scroll] [data-virtual-index="'+(+row.dataset.virtualIndex+1)+'"]>[data-component="MinimalMessage"][data-part="user"]')
     const body=next?.querySelector('[data-component="MessageContent"]'),up=next&&inked(foot.lastChild,'자',scale),down=body&&inked(body,'가',scale)
     if(!up||!down)continue
     // 구분선은 내 메시지 맨 위에서 6px 아래에 있습니다. 작은 글자 위쪽은 더 넓어 보여 1px 좁게 둡니다.
     const line=next.getBoundingClientRect().top+6*scale,now=parseFloat(getComputedStyle(foot).marginBottom)||0
     const want=Math.round((now+((down.top-line)-(line-up.bottom))/scale-1)*2)/2
     if(!(want>=-8&&want<=16))return
     if(want===gapSeen&&Math.abs(want-now)>=.5)root.style.setProperty('--puppy-foot-gap',want+'px')
     gapSeen=want;return
   }
 }
 const countClock=setInterval(()=>{if(!document.hidden){counts();footGap()}},4500)

 // 루미북스 챕터까지 남은 턴. 숨겨지지 않은 메시지가 지연+윈도우만큼 모이면 챕터가 만들어집니다.
 const BOOKS='button[data-tab-id*="lumi_books"]',books=()=>!!(document.querySelector(DRAWER)?.querySelector(BOOKS)||document.querySelector('.lmb-root'))
 // 설정은 루미북스 조정 화면이 열려 있을 때 적힌 값을 그대로 따라갑니다.
 function readBooks(){
   const root=document.querySelector('.lmb-root')
   if(!root)return
   const next={...picks.lmb},put=()=>{if(JSON.stringify(next)!==JSON.stringify(picks.lmb)){picks.lmb=next;save();drawCache()}}
   // 루미북스 안의 전체 스위치. 조정 화면의 체크나 홈 화면의 '꺼져 있어요' 안내로 알 수 있습니다.
   const main=root.querySelector('[data-lesson="tuning.profile.select"]')?.parentElement?.querySelector('.lmb-check input[type="checkbox"]')
   if(main)next.off=!main.checked
   else if(root.querySelector('[data-lesson^="home."]'))next.off=[...root.querySelectorAll('.lmb-help')].some(x=>/^(확장 기능이 꺼져 있어요|Extension is off)/.test(x.textContent.trim()))
   const box=root.querySelector('[data-lesson="tuning.chapter"]')
   if(!box){put();return}
   for(const f of box.querySelectorAll('.lmb-field')){
     const name=f.querySelector(':scope>.lmb-field-label')?.textContent.trim().toLowerCase(),c=f.querySelector('select,input'),k={'윈도우 단위':'wu','window unit':'wu','윈도우':'w','window':'w','지연 단위':'lu','lag unit':'lu','지연':'l','lag':'l'}[name]
     if(!k||!c||c===document.activeElement&&c.localName==='input')continue
     if(k==='wu'||k==='lu')next[k]=c.value==='tokens'?'tokens':'messages'
     else{const v=parseInt(c.value||c.placeholder);if(v>=0)next[k]=v}
   }
   // 캐시 친화 모드가 잠근 체크는 켜진 것으로 봅니다.
   const boxes=[box.closest('.lmb-root').querySelector('[data-lesson="tuning.auto"]'),[...box.querySelectorAll('.lmb-check')].pop()].filter(Boolean)
   next.on=boxes.every(x=>x.closest('.lmb-cache-locked')||x.querySelector('input')?.checked!==false)
   put()
 }
 for(const t of ['change','focusout'])document.addEventListener(t,e=>{if(e.target.closest?.('.lmb-root'))setTimeout(readBooks,80)},{capture:true,...opts})
 const leftToken='left-'+Date.now()+'-'+Math.random().toString(36).slice(2)
 let pages={chat:'',list:null},asked={sign:'',times:[]}
 const offLeft=ctx.onBackendMessage(m=>{
   if(m?.token!==leftToken||!Array.isArray(m.data)||m.chat!==(ctx.getActiveChat?.()?.chatId||''))return
   pages={chat:m.chat,list:m.data};drawCache()
 })
 function askLeft(chat){
   if(!chat||!books())return
   let sign=chat;try{const m=ctx.messages?.getRecent?.(1)?.[0];sign+='|'+(m?.id||'')+'|'+(m?.content?.length||0)}catch{}
   const now=Date.now()
   // 챕터는 답장이 끝난 뒤에 만들어지므로, 새 답장이 오면 몇 번 더 확인합니다.
   if(asked.sign!==sign)asked={sign,times:[0,12e3,35e3,9e4,18e4].map(t=>now+t)}
   if(!asked.times.length||now<asked.times[0])return
   while(asked.times.length&&asked.times[0]<=now)asked.times.shift()
   try{ctx.sendToBackend({action:'pages',token:leftToken,chat})}catch{}
 }
 function turnsLeft(chat){
   if(pages.chat!==chat||!pages.list||!picks.lmb.on||picks.lmb.off||!books())return null
   const {w,l,wu,lu}=picks.lmb,list=pages.list,size=(a,u)=>u==='tokens'?a.reduce((t,n)=>t+Math.ceil(n/4),0):a.length
   // 한참 전에 만들어졌어야 할 만큼 쌓였으면 루미북스가 쉬고 있는 채팅입니다.
   if(size(list,wu)>w*2+(lu===wu?l:0)+(wu==='tokens'?4000:4))return null
   const made=a=>{
     let cut=a.length,n=0
     if(l>0){while(cut>0&&n<l){cut--;n+=lu==='tokens'?Math.ceil(a[cut]/4):1}if(n<l)return false}
     return size(a.slice(0,cut),wu)>=Math.max(1,w)
   }
   // 다음에 주고받을 글의 길이는 최근 것과 비슷하다고 봅니다.
   const a=[...list],pair=list.length>1?list.slice(-2):[600,2000]
   for(let t=0;t<200;t++){if(made(a))return t;a.push(...pair)}
   return null
 }
 const short=m=>{for(const t of m.childNodes)if(t.nodeType===3&&/\s*업데이트됨$/.test(t.data))t.data=t.data.replace(/\s*업데이트됨$/,'')}
 function fitMenu(menu){
   // 한 줄 늘어난 만큼 화면 아래로 넘치면 올립니다.
   const scale=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lumiverse-ui-scale'))||1
   const over=menu.offsetTop+menu.offsetHeight-(innerHeight-8)/scale
   if(over>0)menu.style.top=Math.max(8,menu.offsetTop-over)+'px'
 }
 function pinMenu(){
   const menu=document.querySelector('body>[class*="_contextMenu_"]:not([data-puppy-menu-pin])')
   const dots=menu&&document.querySelector(BOX+' [class*="_menuBtnActive_"]'),id=dots&&chatId(dots.closest('[class*="_card_"]'))
   const like=id&&menu.querySelector('button')
   if(!like)return
   menu.dataset.puppyMenuPin=''
   const on=picks.pins.includes(id),b=like.cloneNode(true),icon=b.querySelector('svg')
   if(icon){icon.innerHTML=PIN;icon.setAttribute('class','')}
   const words=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),text=words.nextNode()
   if(!text)return
   text.data=on?'고정 풀기':'고정하기'
   b.dataset.puppyPinItem=''
   b.onclick=e=>{
     e.stopPropagation()
     picks.pins=on?picks.pins.filter(x=>x!==id):[...picks.pins,id];save()
     dots.click();pinned()
     if(!on)document.querySelector(BOX+' [class*="_list_"]')?.scrollTo({top:0,behavior:'smooth'})
   }
   like.before(b)
   fitMenu(menu)
 }
 // 메인에서 캐릭터를 꾹 누르면 나오는 메뉴 맨 아래에 삭제를 넣습니다. 경고 창은 루미버스 것을 그대로 씁니다.
 const TRASH='<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>'
 let held=null,heldAt=0
 const hold1=e=>{const c=e.target.closest?.('[data-component="LandingPage"] :is([class*="_cardTilt_"],[class*="_listItem_"],[class*="_card_"])');held=c||null;heldAt=performance.now()}
 for(const t of ['pointerdown','touchstart','contextmenu'])document.addEventListener(t,hold1,{capture:true,passive:true,signal:ac.signal})
 function trashMenu(){
   const menu=document.querySelector('body>[class*="_contextMenu_"]:not([data-puppy-menu-trash])')
   if(!menu||!held?.isConnected||performance.now()-heldAt>4000||document.querySelector(BOX))return
   const bin=held.querySelector('[class*="_deleteBtn_"],[class*="_listDeleteBtn_"]'),like=[...menu.querySelectorAll('button')].pop()
   if(!bin||!like)return
   menu.dataset.puppyMenuTrash=''
   const b=like.cloneNode(true),icon=b.querySelector('svg'),text=document.createTreeWalker(b,NodeFilter.SHOW_TEXT).nextNode()
   if(!text)return
   if(icon){icon.innerHTML=TRASH;icon.setAttribute('class','')}
   const n=parseInt(held.querySelector('[class*="_chatCountBadge_"]')?.textContent.replace(/\D/g,'')||'')
   text.data=(bin.title||'채팅 삭제')+(n>1?' ('+n+'개)':'')
   b.dataset.puppyPinItem='';b.disabled=false;b.style.color='var(--lumiverse-error,#e54545)'
   b.onclick=e=>{
     e.stopPropagation()
     document.dispatchEvent(new PointerEvent('pointerdown'))
     bin.click()
   }
   const line=menu.querySelector('[class*="_divider_"]')?.cloneNode(true)
   menu.append(...(line?[line]:[]),b);fitMenu(menu)
 }
 const menuWatch=new MutationObserver(()=>{pinMenu();trashMenu()})
 menuWatch.observe(document.body,{childList:true})
 // 캐시 상태: 답장에 같이 저장된 사용량 기록만 읽습니다. 따로 요청을 보내지 않아 비용이 들지 않습니다.
 const cacheBar=node('div');cacheBar.dataset.puppyCachebar='';cacheBar.setAttribute('role','status');cacheBar.hidden=true
 cacheBar.append(node('span'),node('b'),node('i'),node('span'),node('span'));cacheBar.children[3].dataset.puppyChapter=''
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
 const num=(...v)=>v.find(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0)
 function lastCache(){
   const id=ctx.getActiveChat?.().chatId
   if(!id)return null
   const found=[],recent=ctx.messages?.getRecent?.(50)||[]
   for(const m of recent){
     if(m.chat_id!==id||m.is_user)continue
     const extra=obj(m.extra),count=Math.max(1,m.swipe_dates?.length||0)
     // 다시 생성한 답장도 캐시를 쓰므로, 가장 최근에 받은 것을 고릅니다.
     for(let at=0;at<count;at++){
       const pick=k=>obj(Array.isArray(extra[k+'BySwipe'])&&extra[k+'BySwipe'][at]||(at===(m.swipe_id||0)?extra[k]:null))
       const u=pick('usage'),raw=obj(u.provider_raw),meta=pick('generationMetrics'),total=num(u.prompt_tokens)
       if(!total||!meta.model)continue
       const d=obj(raw.prompt_tokens_details),read=num(d.cached_tokens,obj(raw.input_tokens_details).cached_tokens,raw.cache_read_input_tokens,raw.prompt_cache_hit_tokens,raw.cachedContentTokenCount)
       const write=num(d.cache_write_tokens,raw.cache_creation_input_tokens,raw.cache_write_tokens)
       if(read===undefined&&write===undefined)continue
       const stamp=num(m.swipe_dates?.[at],m.send_date,m.created_at)
       if(!stamp)continue
       // 유효 시간은 보낸 순간부터라, 답장이 걸린 시간만큼 앞당겨 셉니다.
       const time=(stamp<1e12?stamp*1000:stamp)-Math.min(num(meta.durationMs)||0,300000)
       const made=obj(raw.cache_creation),short=made.ephemeral_5m_input_tokens>0&&!(made.ephemeral_1h_input_tokens>0)
       found.push({time,read:read||0,write:write||0,total,model:meta.model,claude:/claude|anthropic/i.test(meta.model),life:short?300:3600})
     }
   }
   found.sort((a,b)=>a.time-b.time)
   const best=found.pop()
   if(!best)return null
   // 새로 저장한 뒤로 캐시를 읽은 횟수. 거의 다 다시 저장했으면 새로 시작한 것으로 봅니다.
   const reused=x=>x.read>0&&x.read>=x.write
   let used=0,at=best,start=false
   while(at){
     if(!reused(at)){start=true;break}
     used++
     const before=found.pop()
     if(before&&(before.model!==at.model||at.claude&&at.time-before.time>at.life*1000)){start=true;break}
     at=before
   }
   return {...best,used,more:!start&&recent.length>=50}
 }
 let seen={chat:'',at:0,data:null}
 const BOOK='<svg aria-hidden="true" viewBox="0 .5 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 4.800 7 4.200 3 4.200v14.300c4 0 7 .6 9 2.300 2-1.700 5-2.300 9-2.300V4.200c-4 0-7 .6-9 2.300ZM12 6.500v14.300"/></svg>'
 // 글꼴마다 글자가 줄 가운데에서 조금씩 벗어나므로, 실제 글자의 가운데에 책을 맞춥니다.
 const ruler=document.createElement('canvas').getContext('2d')
 function level(el){
   const b=el.querySelector('b'),icon=el.querySelector('svg');if(!b||!icon||!ruler)return
   el.dataset.level=''
   const c=getComputedStyle(b),mark=node('u');mark.style.cssText='display:inline-block;width:0;height:0';b.append(mark)
   icon.style.transform='';const base=mark.getBoundingClientRect().bottom,q=icon.getBoundingClientRect(),zoom=q.height/(parseFloat(getComputedStyle(icon).height)||1);mark.remove()
   if(!q.height)return
   // 작은 글자는 값이 반올림되어 나오므로 글자 모양은 스무 배로 키워 잽니다.
   ruler.font=c.fontWeight+' '+parseFloat(c.fontSize)*20+'px '+c.fontFamily
   const m=ruler.measureText(b.textContent),off=(base-q.top-q.height/2)/zoom-(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/40
   icon.style.transform=Math.abs(off)<4?'translateY('+off.toFixed(2)+'px)':'';el.dataset.level='1'
 }
 document.fonts?.ready?.then(()=>level(cacheBar.children[3])).catch(()=>{})
 document.fonts?.addEventListener?.('loadingdone',()=>level(cacheBar.children[3]),{signal:ac.signal})
 function drawCache(){
   const area=document.querySelector('[data-component="ChatView"] [data-component="InputArea"]'),slot=area?.querySelector('[data-spindle-mount="chat_composer_above"]')
   let c=null
   // 기록은 4초마다만 다시 읽고, 그 사이에는 남은 시간만 줄입니다.
   const chat=ctx.getActiveChat?.().chatId||''
   if(slot&&(chat!==seen.chat||Date.now()-seen.at>4000)){try{seen={chat,at:Date.now(),data:lastCache()}}catch{seen={chat,at:Date.now(),data:null}}}
   c=slot?seen.data:null
   if(slot)askLeft(chat)
   const turns=slot?turnsLeft(chat):null
   if(!c&&turns===null){if(!cacheBar.hidden)cacheBar.hidden=true;if(!slot)cacheBar.remove();return}
   if(cacheBar.parentElement!==slot)slot.append(cacheBar)
   const left=c?Math.ceil(c.life-(Date.now()-c.time)/1000):0,alive=!!c&&(!c.claude||left>0),hit=!!c&&c.read>0
   const state=!c?['','','']:!alive?['캐시 만료','','']:[hit?'캐시 적중':c.write>0?'캐시 저장':'캐시 없음',hit?Math.max(1,Math.min(100,Math.round(c.read/c.total*100)))+'%':'',
     !c.claude?'자동':hit||c.write>0?Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' 남음':'']
   const [label,value,dots,pagesLeft,rest]=cacheBar.children
   for(const [el,t] of [[label,state[0]],[value,state[1]],[rest,state[2]]])if(el.textContent!==t)el.textContent=t
   // 점 두 개: 처음 저장하면 비어 있고, 캐시를 쓸 때마다 하나씩 켜집니다. 두 번이 넘으면 숫자로 알려줍니다.
   const show=alive&&(hit||c.write>0),key=show?chat+'|'+c.used+c.more:'',word=turns===null?'':turns===0?'지금':turns===1?'다음 턴':turns+'턴'
   if(dots.dataset.key!==key){
     const old=(dots.dataset.key||'').split('|'),was=old[0]===chat&&show?parseInt(old[1])||0:c?.used||0
     dots.dataset.key=key
     dots.replaceChildren(...(show?[0,1].map(i=>node('u',i<c.used?i>=was?'on new':'on':'')):[]),...(show&&c.used>2?[node('small','',c.used+(c.more?'번+':'번'))]:[]))
     if(show){dots.setAttribute('role','img');dots.setAttribute('aria-label','캐시 '+c.used+'번 사용')}else dots.removeAttribute('aria-label')
   }
   if(pagesLeft.dataset.word!==word){
     pagesLeft.dataset.word=word;pagesLeft.replaceChildren();delete pagesLeft.dataset.level
     pagesLeft.toggleAttribute('data-near',turns!==null&&turns<=2)
     if(word){
       pagesLeft.innerHTML=BOOK;pagesLeft.append(node('b','',word));pagesLeft.setAttribute('role','img');pagesLeft.setAttribute('aria-label',turns<2?word+' 챕터':'챕터까지 '+word)
       pagesLeft.dataset.level=''
     }
   }
   if(pagesLeft.hidden!==(turns===null))pagesLeft.hidden=turns===null
   cacheBar.hidden=false
   if(pagesLeft.dataset.level==='')level(pagesLeft)
   const up=getComputedStyle(area).paddingTop,pull=up==='0px'?'':'-'+up
   if(cacheBar.style.marginTop!==pull)cacheBar.style.marginTop=pull
 }
 const cacheClock=setInterval(()=>{if(!document.hidden)drawCache()},1000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)drawCache()},opts)
 // 크림 버니·더스트 퍼피를 쓸 때만 메인과 채팅 목록의 모양을 바꿉니다.
 function skin(){
   const root=document.documentElement,on=!!getComputedStyle(root).getPropertyValue('--pb-page').trim()
   if(root.hasAttribute('data-puppy-skin')!==on)root.toggleAttribute('data-puppy-skin',on)
   words(on)
 }
 const skinWatch=new MutationObserver(skin)
 skinWatch.observe(document.head,{childList:true,subtree:true,characterData:true})
 skin()

 let last='',ready=false,frame=0
 function sync(){
   const all=tabs(),usable=all.some(t=>!t.ext&&t.id!==SETTINGS)&&all.some(t=>t.id===SETTINGS)
   const header=document.querySelector('[data-component="LandingPageHeader"]')
   const sign=all.map(t=>[t.id,t.name,t.icon?.outerHTML.length].join('\u0001')).join('\u0002')
   if(header&&usable){
     if(bar.parentElement!==header)header.append(bar)
     if(sign!==last||!strip.firstChild)drawBar(all)
   }else bar.remove()
   if(header&&usable)sortMenu()
   words(document.documentElement.hasAttribute('data-puppy-skin'));pinned();prompts();counts();readBooks()
   if(usable&&!pop.isConnected)document.body.append(pop)
   if(opened&&(!anchor?.isConnected||!usable))shut()
   else if(opened&&sign!==last)drawPanel()
   last=sign
   // 새 메뉴가 실제로 화면에 있을 때만 원래 버튼을 숨깁니다.
   const state=bar.isConnected?'home':menu.isConnected?'chat':''
   const root=document.documentElement
   if(state){if(root.dataset.puppyMenu!==state)root.dataset.puppyMenu=state}
   else if('puppyMenu' in root.dataset)delete root.dataset.puppyMenu
   if(ready!==usable){ready=usable;onReady()}
 }
 const observer=new MutationObserver(()=>{frame||=requestAnimationFrame(()=>{frame=0;sync()})})
 observer.observe(document.body,{childList:true,subtree:true})
 sync()
 return {
   menu,sync,get ready(){return ready},
   dispose(){
     observer.disconnect();skinWatch.disconnect();cancelAnimationFrame(frame);ac.abort();shut()
     delete document.documentElement.dataset.puppyMenu;document.documentElement.removeAttribute('data-puppy-skin')
     document.querySelector('[data-puppy-order]')?.remove();stars=false;favorites();star.remove();for(const b of document.querySelectorAll('[data-puppy-seek]')){b.parentElement.removeAttribute('data-puppy-search');b.remove()}
     clearTimeout(hold);ghost?.remove();words(false);closePop();clearPrompt();clearInterval(countClock);document.documentElement.style.removeProperty('--puppy-foot-gap');closeSlip();if(typeof offLeft==='function')offLeft();for(const c of document.querySelectorAll('[data-puppy-foot]'))c.remove();for(const b of document.querySelectorAll('[data-puppy-dots]'))b.remove();clearInterval(cacheClock);cacheBar.remove();menuWatch.disconnect();document.querySelector('[data-puppy-pin-item]')?.remove();for(const c of document.querySelectorAll('[data-puppy-pin]')){c.removeAttribute('data-puppy-pin');c.style.order=''}
     book.dispose()
     for(const el of [page,bar,pop,menu])el.remove()
     if(typeof off==='function')off()
   }
 }
}

// 안드로이드 뒤로가기: 기능창이나 창을 열 때 방문 기록을 하나 남겨, 뒤로 가면 그 창만 닫습니다.
// 앱은 뒤로 갈 기록이 없을 때만 'Reload / Change server' 메뉴를 띄웁니다.
function backKey(){
 const ac=new AbortController()
 const DRAWER='[data-lumiverse-surface="viewport-drawer"]'
 const depth=()=>+history.state?.puppyBack||0
 const place=()=>location.pathname+location.search+'#'+(history.state?.idx??'')
 let at=place(),moving=0,wrap=null,frame=0,closing=new WeakSet()
 const wrapWatch=new MutationObserver(check)
 function drawer(){
   const w=document.querySelector(DRAWER)?.parentElement
   if(w!==wrap){wrapWatch.disconnect();wrap=w||null;if(w)wrapWatch.observe(w,{attributes:true,attributeFilter:['class']})}
   return !!w&&/(^|\s)_wrapperOpen_/.test(w.className)&&!/(^|\s)_wrapperPinned_/.test(w.className)
 }
 const CLOSE='button[class*="_closeBtn_"]'
 // 화면을 덮는 창들. 아래에 깔린 것부터 순서대로 돌려줍니다.
 function windows(){
   const out=[]
   for(const el of document.body.children){
     if(closing.has(el)||!el.matches('[data-modal]')&&!el.querySelector(CLOSE))continue
     if(el.id==='root'||el.id==='app'||el.querySelector(DRAWER))continue
     const q=el.getBoundingClientRect(),css=getComputedStyle(el)
     if(css.position!=='fixed'||css.visibility==='hidden'||q.width<innerWidth*.8||q.height<innerHeight*.5)continue
     out.push({el,z:+css.zIndex||0})
   }
   return out.sort((a,b)=>a.z-b.z).map(x=>x.el)
 }
 const layers=()=>(drawer()?1:0)+windows().length
 function closeTop(){
   const el=windows().pop()
   if(el){
     closing.add(el)
     const b=[...el.querySelectorAll(CLOSE)].find(x=>x.getClientRects().length)
     if(b){b.click();return}
     el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))
     el.dispatchEvent(new MouseEvent('click',{bubbles:true}))
   }else if(drawer())wrap.querySelector('[class*="_drawerTab_"]')?.click()
 }
 // 열린 창 수와 남긴 기록 수를 맞춥니다. 닫히는 움직임이 끝날 때까지는 기다립니다.
 function wait(ms){clearTimeout(moving);moving=setTimeout(()=>{moving=0;closing=new WeakSet();check()},ms)}
 function check(){
   at=place()
   if(moving)return
   const want=layers(),have=depth()
   if(want>have){for(let i=have;i<want;i++)history.pushState({...history.state,puppyBack:i+1},'')}
   else if(want<have){wait(500);history.go(want-have)}
 }
 window.addEventListener('popstate',()=>{
   const now=place()
   if(now!==at){at=now;wait(120);return}
   if(layers()>depth()){closeTop();wait(450)}
 },{signal:ac.signal})
 const bodyWatch=new MutationObserver(()=>{frame||=requestAnimationFrame(()=>{frame=0;check()})})
 bodyWatch.observe(document.body,{childList:true,subtree:true})
 check()
 return {dispose(){ac.abort();bodyWatch.disconnect();cancelAnimationFrame(frame);wrapWatch.disconnect();clearTimeout(moving);moving=1}}
}

// 명령어(빠른 답장): 고르면 내용 대신 이름만 보여주고, 보낼 때 내용을 함께 보냅니다.
// 메시지에는 내용이 그대로 저장되고, 화면에서만 이름으로 가립니다. 빈 입력창은 전송을 막습니다.
const commandStyle=`
[data-puppy-type]{display:none}
@media(max-width:820px),(pointer:coarse){
html[data-puppy-skin] [data-component="ChatView"] [data-component="InputArea"]>div:has(>[data-spindle-mount="chat_actions"]>[data-puppy-type]):has(>[data-spindle-mount="chat_actions"]){width:auto!important;max-width:calc(100% - 44px);align-self:flex-start}
html[data-puppy-skin] [data-puppy-type]{order:-30;position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;flex:0 0 34px;width:34px;height:39px;margin:0;padding:0;border:0;background:none;color:var(--ky-body,var(--pb-body));cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html[data-puppy-skin] [data-puppy-type]::before{content:"";position:absolute;z-index:-1;inset:6.5px 4px;border:1px solid var(--ky-line,var(--pb-line));border-radius:50px}
html[data-puppy-skin] [data-puppy-type]:active::before,html[data-puppy-skin] [data-puppy-tools] [data-puppy-type][aria-expanded=true]::before{background:var(--pb-card)}
html[data-puppy-skin] [data-puppy-type=next]{position:absolute;z-index:3;bottom:5px;color:var(--pb-accent)}
html[data-puppy-skin] [data-component="InputArea"][data-puppy-tools]>div:has(>[data-spindle-mount="chat_actions"]>[data-puppy-type]):has(>[data-spindle-mount="chat_actions"]){max-width:calc(100% - 86px)}
html[data-puppy-skin] [data-puppy-type] svg{width:14px;height:14px}
html[data-puppy-skin] [data-puppy-type][aria-expanded]{color:var(--pb-accent)}
html[data-puppy-skin] :is([data-puppy-type=next],[data-puppy-type][aria-expanded]) svg{width:17px;height:17px}
html[data-puppy-skin] [data-component="InputArea"]:not([data-puppy-tools]) :has(>[data-spindle-mount="chat_actions"]>[data-puppy-type])>[data-composer-action]:not([data-composer-action="connections"])>*,
html[data-puppy-skin] [data-component="InputArea"] :has(>[data-spindle-mount="chat_actions"]>[data-puppy-type])>[data-composer-pinned],
html[data-puppy-skin] [data-component="InputArea"] [data-spindle-mount="chat_actions"]:has(>[data-puppy-type])>:not([data-puppy-type]),
html[data-puppy-skin] [data-component="InputArea"][data-puppy-tools] [data-composer-action="connections"]>button[title]{display:none!important}
html[data-puppy-skin] [data-component="InputArea"][data-puppy-tools] [data-composer-action="extras"]>button{margin-right:0!important}
html[data-puppy-skin] [data-component="InputArea"][data-puppy-tools] [data-composer-action]>button{animation:puppy-tool .16s ease-out both}
html[data-puppy-skin] [data-component="InputArea"][data-puppy-tools] [data-composer-action]>button:not([class*="_actionBtnActive_"],[class*="_actionBtnHasSelection_"])::before{border-color:transparent}
html[data-puppy-skin] [data-component="InputArea"][data-puppy-tools] [data-composer-action]:not([data-composer-action="home"])>button svg{width:15px;height:15px}
}
@keyframes puppy-tool{from{opacity:0;transform:translateX(-10px)}}
@media(prefers-reduced-motion:reduce){html[data-puppy-skin] [data-puppy-tools] [data-composer-action]>button{animation:none!important}}

[data-component="InputArea"] [class*="_popover_"]:has(>[class*="_quickSet_"]){position:relative;max-height:min(260px,38vh);padding:8px 8px 10px;gap:12px;border:0;border-bottom:1px solid var(--pb-line,var(--lumiverse-border));border-radius:0;background:none}
[data-component="InputArea"] [class*="_quickSet_"]{display:flex;flex-wrap:wrap;gap:7px;padding:0;border:0}
[data-component="InputArea"] [class*="_quickSetName_"]{flex:0 0 100%;padding:0 60px 1px 0;font-size:12px;line-height:17px;font-weight:600;color:var(--pb-accent,var(--lumiverse-primary))}
[data-component="InputArea"] [class*="_quickSet_"]>button[class*="_popRowBtn_"]{min-height:36px;padding:0 14px;border:1px solid var(--pb-line,var(--lumiverse-border));border-radius:18px;background:var(--pb-card,var(--lumiverse-fill-subtle));color:var(--pb-ink,var(--lumiverse-text));font-size:13.5px}
[data-component="InputArea"] [class*="_popover_"]:has(>[class*="_quickSet_"])>[class*="_popLink_"]{position:absolute;top:0;right:4px;height:34px;padding:0 6px;font-size:0;color:var(--pb-body,var(--lumiverse-text-muted))}
[data-component="InputArea"] [class*="_popover_"]:has(>[class*="_quickSet_"])>[class*="_popLink_"]::after{content:"관리";font-size:12px}
/* 작가 노트: 입력창 위에 뜨는 메모. 키보드가 올라오면 남는 높이만큼만 씁니다. */
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]){position:absolute;z-index:2;left:-1px;right:-1px;bottom:calc(100% + 10px);display:block;box-sizing:border-box;padding:10px 10px 8px 18px;overflow:visible;border:1px solid var(--pb-line);border-radius:20px;background:var(--pb-page);color:var(--pb-ink);box-shadow:0 10px 30px rgba(43,43,58,.15);animation:puppy-note .16s ease-out}
@keyframes puppy-note{from{opacity:0;transform:translateY(8px)}}
@media(prefers-reduced-motion:reduce){html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]){animation:none}}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_header_"]{min-height:36px;padding:0;border:0}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_row_"]{display:none}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) textarea::-webkit-scrollbar{display:none}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_title_"]{display:block;white-space:nowrap;font-size:0;letter-spacing:0}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_title_"]::before{content:"작가 노트";font-size:15.5px;line-height:22px;font-weight:600;color:var(--pb-ink)}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]):not(:has(textarea[name="authors-note"]:placeholder-shown)) [class*="_title_"]::after{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;margin-left:8px;vertical-align:3px;transform:translateY(.5px);background:var(--pb-red,var(--pb-accent))}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_header_"]>button{width:36px;height:36px;background:none;color:var(--pb-red,var(--pb-accent))}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_header_"]>button svg{width:18px;height:18px}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_body_"]{gap:0;padding:0}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) textarea[name="authors-note"]{display:block;height:clamp(72px,calc(var(--app-visual-viewport-height,100dvh)/var(--lumiverse-ui-scale,1) - 320px),216px);min-height:0;max-height:none;padding:4px 10px 8px 0;border:0;border-radius:0;background:none;color:var(--pb-ink);font-size:14.5px;line-height:1.65;overscroll-behavior:contain;scrollbar-width:none}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) textarea[name="authors-note"]::placeholder{color:var(--pb-body);opacity:.75}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_expandBtn_"]{top:-36px;right:36px;width:36px;height:36px;border:0;background:none;color:var(--pb-body);opacity:1}
html[data-puppy-skin] [data-component="InputArea"]>[class*="_panel_"]:has(textarea[name="authors-note"]) [class*="_expandBtn_"] svg{width:16px;height:16px}
html[data-puppy-skin] [data-component="ChatView"]:has([data-component="InputArea"]>[class*="_panel_"] textarea[name="authors-note"]) [data-component="ScrollToBottom"]{display:none}
/* 전체화면 편집기: 제목 줄 하나로. 글자 색은 루미버스 것 그대로, 두 겹(색칠·입력)의 글꼴과 여백은 늘 똑같이. */
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_dialog_"]{background:var(--pb-page)}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_header_"]{align-items:center;gap:0;padding:10px 10px 10px 20px;border-bottom:1px solid var(--pb-line);background:none}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_headerContent_"]{flex-direction:row;align-items:center;gap:4px}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_title_"]{flex:1;min-width:0;font-size:18px;line-height:26px;color:var(--pb-ink)}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_toolbar_"]{flex:none;flex-wrap:nowrap;gap:0}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_toolbarBtn_"],html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_header_"]>[class*="_closeBtn_"]{display:flex;align-items:center;justify-content:center;gap:0;box-sizing:border-box;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:none;color:var(--pb-ink);font-size:0}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_toolbarBtn_"]:has(svg.lucide-hash){display:none}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_toolbarBtn_"][class*="_toolbarBtnActive_"]{background:var(--pb-card)}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_header_"]>[class*="_closeBtn_"]{color:var(--pb-red,var(--pb-accent))}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_header_"] button svg{flex:none;width:18px;height:18px}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_highlightInner_"]>:is(pre,textarea){padding:18px 20px calc(18px + var(--expanded-editor-keyboard-space,0px));font-family:var(--puppy-font,inherit)!important;line-height:1.75}
html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_highlightInner_"]>:is(pre,[class*="_textarea_"]){color:var(--pb-ink)}
@media(max-width:600px){html[data-puppy-skin] [class*="_overlay_"]:has(>[class*="_viewport_"]>[class*="_dialog_"] [class*="_highlightContainer_"]) [class*="_dialog_"]{border:0;box-shadow:none}}
[data-puppy-tune]{position:absolute;top:10px;right:82px;display:flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:none;color:var(--pb-body)}
[data-puppy-tune][aria-expanded=true]{background:var(--pb-card)}
[data-puppy-tune] svg{width:17px;height:17px}
[data-puppy-tunes]{position:absolute;z-index:3;top:50px;right:12px;width:184px;padding:4px;box-sizing:border-box;border:1px solid var(--pb-line);border-radius:12px;background:var(--pb-page);color:var(--pb-ink);box-shadow:0 8px 24px rgba(43,43,58,.16);font-size:14px;line-height:20px;animation:puppy-tunes .12s ease-out}
@keyframes puppy-tunes{from{opacity:0;transform:translateY(-4px)}}
@media(prefers-reduced-motion:reduce){[data-puppy-tunes]{animation:none}}
[data-puppy-tunes] button{padding:0;border:0;border-radius:8px;background:none;color:inherit;font:inherit}
[data-puppy-tunes] button:active{background:var(--pb-card)}
[data-puppy-tunes] .line{display:flex;align-items:center;box-sizing:border-box;width:100%;height:40px;padding:0 2px 0 12px;text-align:left}
[data-puppy-tunes] .line>span{flex:1}[data-puppy-tunes] b{font-weight:600}
[data-puppy-tunes] .line>button{width:34px;height:38px;color:var(--pb-body);font-size:19px;line-height:1}[data-puppy-tunes] .line>button:disabled{opacity:.35}
[data-puppy-tunes] .line>button+b{min-width:22px;text-align:center}
[data-puppy-tunes] .role{margin-top:3px;padding-right:10px;border-top:0}[data-puppy-tunes] .role svg{width:15px;height:15px;margin-left:4px}
[data-puppy-tunes] hr{height:1px;margin:3px 10px 0;border:0;background:var(--pb-line)}
[data-puppy-tunes] .pick{display:flex;align-items:center;width:100%;height:36px;padding:0 12px 0 22px;color:var(--pb-body);text-align:left}
[data-puppy-tunes] .pick span{flex:1}[data-puppy-tunes] .pick[aria-checked=true]{color:var(--pb-ink);font-weight:600}
[data-puppy-tunes] .pick svg{width:14px;height:14px;color:var(--pb-red,var(--pb-accent))}
[data-puppy-chip]{display:flex;flex:none;width:100%;padding:7px 6px 1px;box-sizing:border-box}
[data-puppy-chip][hidden]{display:none}
[data-puppy-chip]>span{display:flex;align-items:center;max-width:100%;height:32px;padding-left:13px;box-sizing:border-box;border:1px solid var(--pb-accent,var(--lumiverse-primary));border-radius:16px;background:var(--pb-card,var(--lumiverse-fill-subtle));color:var(--pb-ink,var(--lumiverse-text));font-size:13.5px}
[data-puppy-chip] b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:400}
[data-puppy-chip] button{flex:none;display:flex;align-items:center;justify-content:center;width:34px;height:32px;padding:0;border:0;background:none;color:var(--pb-body,var(--lumiverse-text-muted))}
[data-puppy-hush]{overflow:hidden!important}
[data-puppy-hush] :is(textarea,[class*="textareaMirror"]){color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}
[data-puppy-hush] ::selection{background:transparent}
[data-component="InputArea"][data-puppy-idle] [class*="sendBtnShell"]>button[class*="_sendBtn_"]:not([class*="_sendBtnStop_"]){background:radial-gradient(circle closest-side,var(--pb-card,var(--lumiverse-fill)) calc(var(--ky-face,34px)/2 - .4px),transparent calc(var(--ky-face,34px)/2 + .3px))!important;color:color-mix(in srgb,var(--pb-body,var(--lumiverse-text-muted)) 40%,var(--pb-card,var(--lumiverse-fill)))!important}
[data-puppy-gone]{display:none!important}
[data-puppy-cmd]{display:inline-flex;align-items:center;max-width:100%;height:34px;margin:2px 0 6px;padding:0 13px;box-sizing:border-box;border:1px solid var(--pb-line,var(--lumiverse-border));border-radius:17px;background:var(--pb-page,var(--lumiverse-fill-subtle));color:var(--pb-ink,var(--lumiverse-text));font:inherit;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}`
// 작가 노트의 깊이와 역할: 숨겨 둔 원래 칸을 작은 창에서 대신 만집니다. 저장은 루미버스가 합니다.
function noteTune(){
 const ac=new AbortController(),opts={signal:ac.signal}
 let panel=null,tune=null,box=null,open=false,frame=0
 const line=(d,w='1.8')=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
 const field=q=>panel?.querySelector(q)
 const write=(el,v,type)=>{Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,String(v));el.dispatchEvent(new Event(type,{bubbles:true}))}
 const press=(cls,label,fn)=>{const b=node('button',cls);b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;return b}
 function hide(){box?.remove();box=null;open=false;tune?.setAttribute('aria-expanded','false')}
 function draw(){
   const depth=field('input[name="authors-note-depth"]'),role=field('select[name="authors-note-role"]')
   if(!depth||!role){hide();return}
   if(!box){box=node('div');box.dataset.puppyTunes='';box.setAttribute('role','group');box.setAttribute('aria-label','깊이와 역할');panel.append(box);tune.setAttribute('aria-expanded','true')}
   const now=Math.max(0,parseInt(depth.value,10)||0),step=n=>{write(depth,Math.min(9999,Math.max(0,now+n)),'input');draw()}
   const top=node('div','line'),less=press('','깊이 줄이기',()=>step(-1)),more=press('','깊이 늘리기',()=>step(1))
   less.textContent='−';more.textContent='+';less.disabled=!now;top.append(node('span','','깊이'),less,node('b','',String(now)),more)
   const pick=press('line role','역할 고르기',()=>{open=!open;draw()});pick.setAttribute('aria-expanded',String(open))
   pick.append(node('span','','역할'),node('b','',role.selectedOptions[0]?.textContent||''));pick.insertAdjacentHTML('beforeend',line(open?'M6 15l6-6 6 6':'M6 9l6 6 6-6'))
   box.replaceChildren(top,node('hr'),pick)
   if(open)for(const o of role.options){
     const b=press('pick',o.textContent,()=>{write(role,o.value,'change');open=false;draw()}),on=o.value===role.value
     b.setAttribute('role','radio');b.setAttribute('aria-checked',String(on));b.append(node('span','',o.textContent));if(on)b.insertAdjacentHTML('beforeend',line('M5 12.5l4.500 4.500L19 7.500','2.2'));box.append(b)
   }
 }
 function check(){
   const next=document.documentElement.hasAttribute('data-puppy-skin')?document.querySelector('[data-component="InputArea"] textarea[name="authors-note"]')?.closest('[class*="_panel_"]')||null:null
   if(next===panel&&(!panel||tune?.isConnected))return
   hide();tune?.remove();tune=null;panel=next
   if(!panel)return
   tune=press('','깊이와 역할',()=>box?hide():draw());tune.dataset.puppyTune='';tune.setAttribute('aria-expanded','false')
   tune.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>'
   panel.append(tune)
 }
 document.addEventListener('pointerdown',e=>{if(box&&!box.contains(e.target)&&!tune.contains(e.target))hide()},{capture:true,...opts})
 const watch=new MutationObserver(()=>{frame||=requestAnimationFrame(()=>{frame=0;check()})})
 watch.observe(document.body,{childList:true,subtree:true});check()
 return {dispose(){ac.abort();watch.disconnect();cancelAnimationFrame(frame);hide();tune?.remove()}}
}

function commands(ctx){
 const ac=new AbortController(),opts={capture:true,signal:ac.signal}
 const style=node('style','',commandStyle);document.head.append(style)
 const AREA='[data-component="ChatView"] [data-component="InputArea"]',SEND='[class*="sendBtnShell"]>button[class*="_sendBtn_"]:not([class*="_sendBtnStop_"])'
 const area=()=>document.querySelector(AREA),box=()=>area()?.querySelector('textarea[name="chat-message"]')||area()?.querySelector('textarea')
 const chatNow=()=>ctx.getActiveChat?.().chatId||''
 // 보낸 명령어 기록: 메시지 번호 → [이름, 내용]
 const empty=()=>({list:[],ids:{}})
 const tidy=v=>{
   const out=empty()
   for(const c of Array.isArray(v?.list)?v.list.slice(0,300):[])out.list.push([String(c?.[0]||'').slice(0,80),String(c?.[1]||'').slice(0,20000)])
   for(const [k,n] of Object.entries(v?.ids&&typeof v.ids==='object'?v.ids:{}).slice(-3000))if(k.length<=128&&Number.isInteger(n)&&out.list[n])out.ids[k]=n
   return out
 }
 let log=empty(),dirty=false
 try{log=tidy(JSON.parse(localStorage.getItem('puppy-commands')||'null'))}catch{}
 const token='cmd-'+Date.now()+'-'+Math.random().toString(36).slice(2)
 const off=ctx.onBackendMessage(m=>{if(m?.token===token&&m.data&&!dirty){log=tidy(m.data);paint()}})
 try{ctx.sendToBackend({action:'cmd-load',token})}catch{}
 function remember(id,name,text){
   let n=log.list.findIndex(c=>c[0]===name&&c[1]===text)
   if(n<0){log.list.push([name,text]);n=log.list.length-1}
   log.ids[id]=n;log=tidy(log);dirty=true
   try{localStorage.setItem('puppy-commands',JSON.stringify(log))}catch{}
   try{ctx.sendToBackend({action:'cmd-save',token:token+'-save',value:log})}catch{}
   paint()
 }
 // 고른 명령어는 채팅방마다 따로 둡니다.
 const chosen=new Map()
 const chip=node('div');chip.dataset.puppyChip='';chip.hidden=true
 const pill=node('span'),label=node('b'),x=node('button');x.type='button';x.setAttribute('aria-label','명령어 빼기')
 x.innerHTML='<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg>'
 pill.append(label,x);chip.append(pill)
 x.onclick=()=>{chosen.delete(chatNow());draw()}
 const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set
 function write(t,v){setter.call(t,v);t.dispatchEvent(new Event('input',{bubbles:true}))}
 // 내용이 잠깐 입력창에 들어가는 동안 글자와 높이가 바뀌어 보이지 않게 합니다.
 let hushed=null
 const tools=()=>area()?.querySelector(':scope>div:has(>[data-spindle-mount="chat_actions"])')
 const keyIcon=(d,w)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 let composing=false,touched=false
 for(const [t,on] of [['compositionstart',true],['compositionend',false]])document.addEventListener(t,e=>{if(e.target===box())composing=on},opts)
 document.addEventListener('focusin',e=>{if(e.target===box())touched=true},opts)
 // 따옴표와 별표는 짝으로 넣고 커서를 가운데에 둡니다. 고른 글이 있으면 감싸고, 이미 열려 있으면 닫습니다.
 function typeKey(ch){
   const t=box();if(!t||t.disabled||t.readOnly||hushed)return
   // 한글을 조합하던 중이면 먼저 마무리합니다.
   if(composing){t.blur();composing=false}
   const fresh=!touched;t.focus({preventScroll:true})
   if(fresh)t.setSelectionRange(t.value.length,t.value.length)
   const a=t.selectionStart,b=t.selectionEnd,v=t.value,line=v.slice(v.lastIndexOf('\n',a-1)+1,a),odd=line.split(ch).length%2===0
   if(a===b&&odd&&v[a]===ch){t.setSelectionRange(a+1,a+1);return}
   const text=a===b&&odd?ch:ch+v.slice(a,b)+ch,at=a+1,end=a===b?at:b+1
   let done=false;try{done=document.execCommand('insertText',false,text)}catch{}
   if(!done||t.value===v)write(t,v.slice(0,a)+text+v.slice(b))
   const put=()=>{if(box()===t&&document.activeElement===t)t.setSelectionRange(at,end)}
   put();requestAnimationFrame(put)
 }
 // 쓰던 * 나 " 밖으로 나가 한 줄 띄운 다음 줄로 갑니다. 안 닫힌 짝은 닫아 줍니다.
 function nextLine(){
   const t=box();if(!t||t.disabled||t.readOnly||hushed)return
   if(composing){t.blur();composing=false}
   const fresh=!touched;t.focus({preventScroll:true})
   if(fresh)t.setSelectionRange(t.value.length,t.value.length)
   const v=t.value;let at=t.selectionEnd,close=''
   const end=v.indexOf('\n',at)<0?v.length:v.indexOf('\n',at),from=v.lastIndexOf('\n',at-1)+1,open=[]
   for(const c of v.slice(from,at))if(c==='*'||c==='"'){const i=open.lastIndexOf(c);i<0?open.push(c):open.splice(i,1)}
   while(open.length){const c=open.pop(),i=v.indexOf(c,at);if(i>=0&&i<end)at=i+1;else close+=c}
   const head=v.slice(0,at).trimEnd(),tail=v.slice(at),rest=tail.trimStart(),gap=rest&&/^[^\S\n]*\n/.test(tail)?'\n\n':''
   const text=close+(head||close?'\n\n':''),to=v.length-rest.length,caret=head.length+text.length
   let done=false;t.setSelectionRange(head.length,to)
   if(head.length===to&&!text&&!gap)return
   try{done=document.execCommand('insertText',false,text+gap)}catch{}
   if(!done||t.value!==head+text+gap+rest)write(t,head+text+gap+rest)
   const put=()=>{if(box()===t&&document.activeElement===t)t.setSelectionRange(caret,caret)}
   put();requestAnimationFrame(put)
 }
 const typeKeys=[['별표','M12 5v14M6 8.500l12 7M18 8.500l-12 7',()=>typeKey('*')],['따옴표','M9.800 7v4.600M14.200 7v4.600',()=>typeKey('"')],['도구 펼치기','M15.300 8.700c2.100 2.100 1.200 4.700-1.400 6.700L5.200 20.700c-1.200.7-2.600-.7-1.900-1.900L8.600 10.100c2-2.600 4.600-3.500 6.700-1.400ZM15.300 8.700C14.600 6 15.300 4 17 3M15.300 8.700c2.700.7 4.700 0 5.700-1.700M15.300 8.700l4.200-4.200M9.700 11.600l2 2M6.900 15.700l1.500 1.500',()=>unfold(!area()?.hasAttribute('data-puppy-tools'))],['다음 줄로','',nextLine]].map(([name,d,run])=>{
   const b=node('button');b.type='button';b.dataset.puppyType='';b.setAttribute('aria-label',name);b.innerHTML=d?keyIcon(d,name==='도구 펼치기'?1.8:2):FACE
   // 누르는 동안 입력창이 포커스를 잃으면 키보드가 내려갑니다.
   for(const t of ['pointerdown','mousedown'])b.addEventListener(t,e=>{e.preventDefault();e.stopPropagation()})
   b.onclick=e=>{e.stopPropagation();run()};return b
 })
 const active=()=>tools()?.querySelector('[data-composer-action]:not([data-composer-action="connections"])>button[class*="_actionBtnActive_"]')
 function unfold(on){
   const a=area(),more=typeKeys[2];if(!a)return
   if(!on)active()?.click()
   a.toggleAttribute('data-puppy-tools',on);placeKeys();more.setAttribute('aria-label',on?'도구 접기':'도구 펼치기');more.setAttribute('aria-expanded',String(on))
   const bar=tools();if(bar)bar.scrollLeft=0
 }
 document.addEventListener('pointerdown',e=>{if(e.target===box()&&area()?.hasAttribute('data-puppy-tools')&&!active())unfold(false)},opts)
 typeKeys[3].dataset.puppyType='next'
 function placeKeys(){
   const slot=tools()?.querySelector(':scope>[data-spindle-mount="chat_actions"]')
   if(slot&&typeKeys[0].parentElement!==slot){slot.prepend(...typeKeys);unfold(false)}
   if(!slot)return
   // 모델 버튼 바로 왼쪽에 둡니다. 모델 버튼이 숨으면 그 자리로 갑니다.
   const key=typeKeys[3]
   const a=area(),model=a.querySelector('[data-composer-action="connections"]>button[title]'),q=model?.getBoundingClientRect(),z=a.getBoundingClientRect(),scale=z.width/(a.offsetWidth||1)||1
   const right=(q?.width?Math.round((z.right-q.left)/scale-a.clientLeft+4):56)+'px'
   if(key.style.right!==right)key.style.right=right
 }
 function hush(t){const p=t.parentElement;if(!p||hushed)return;hushed=p;p.style.setProperty('height',p.offsetHeight+'px','important');p.dataset.puppyHush=''}
 function unhush(){if(!hushed)return;hushed.style.removeProperty('height');delete hushed.dataset.puppyHush;hushed=null}
 // 마지막이 내 메시지면 답장을 아직 못 받은 것이라, 빈 채로 눌러 답장을 부르는 것은 그대로 둡니다.
 const waiting=()=>{try{return !!ctx.messages.getRecent(1)[0]?.is_user}catch{return false}}
 const files=()=>!!area()?.querySelector('[class*="_attachmentStrip_"]')
 const idle=()=>{const t=box();return !!t&&!t.value.trim()&&!chosen.has(chatNow())&&!files()&&!waiting()}
 function draw(){
   placeKeys()
   const a=area(),slot=a?.querySelector('[data-spindle-mount="chat_composer_above"]'),c=chosen.get(chatNow())
   if(c&&slot){
     if(label.textContent!==c.name)label.textContent=c.name
     if(chip.parentElement!==slot)slot.append(chip)
     else if(chip.nextElementSibling?.matches('[data-puppy-cachebar]'))slot.append(chip)
     chip.hidden=false
   }else if(!chip.hidden){chip.hidden=true;chip.remove()}
   if(a){const on=idle();if(a.hasAttribute('data-puppy-idle')!==on)a.toggleAttribute('data-puppy-idle',on)}
 }
 // 1. 명령어 고르기
 document.addEventListener('click',e=>{
   const b=e.target.closest?.(AREA+' [class*="_quickSet_"]>button[class*="_popRowBtn_"]'),t=box()
   if(!b||!t||hushed)return
   const before=t.value,name=b.textContent.trim(),chat=chatNow();hush(t)
   // 루미버스가 내용을 입력창에 넣은 직후, 내용은 따로 챙기고 쓰던 글을 되돌립니다.
   let tries=0
   const take=()=>{
     const now=box(),text=now?.value||''
     if(now&&text===before&&tries++<12)return requestAnimationFrame(take)
     if(now&&text.trim()&&chat===chatNow()){chosen.set(chat,{name:name||'명령어',text:text.trim()});write(now,before)}
     requestAnimationFrame(()=>{unhush();draw()})
   }
   setTimeout(take,0)
 },opts)
 // 2. 보내기
 let job=null
 function load(){
   const t=box(),chat=chatNow(),c=chosen.get(chat)
   if(!t||!c||job)return false
   const draft=t.value,full=draft.trim()?draft.trimEnd()+'\n\n'+c.text:c.text
   let known=new Set()
   try{known=new Set(ctx.messages.getRecent(20).map(m=>m.id))}catch{}
   job={t,chat,c,draft,full,known,at:performance.now(),go:false};hush(t);write(t,full)
   return true
 }
 function undo(){const j=job;job=null;if(!j)return;if(j.t.isConnected&&j.t.value===j.full)write(j.t,j.draft);unhush();draw()}
 function follow(){
   const j=job
   if(!j)return
   let mine=null
   try{mine=ctx.messages.getRecent(20).find(m=>m.is_user&&!j.known.has(m.id)&&m.chat_id===j.chat)}catch{}
   if(mine){
     job=null;chosen.delete(j.chat)
     // 저장되면서 매크로가 풀릴 수 있어, 쓴 글 뒤쪽을 명령어 내용으로 기억합니다.
     const body=String(mine.content||''),head=j.draft.trim(),text=head&&body.startsWith(head)?body.slice(head.length).trim():head?j.c.text:body.trim()
     remember(mine.id,j.c.name,text)
     if(j.t.isConnected&&j.t.value===j.full)write(j.t,'')
     unhush();draw();return
   }
   const busy=area()?.querySelector(SEND)?.getAttribute('aria-busy')==='true',wait=performance.now()-j.at
   if(chatNow()!==j.chat&&wait>1500||!busy&&j.t.value===j.full&&wait>1800||wait>30000){undo();return}
   setTimeout(follow,60)
 }
 const sendBtn=e=>{const b=e.target.closest?.(AREA+' '+SEND);return b&&!b.disabled?b:null}
 const block=e=>{e.preventDefault();e.stopImmediatePropagation()}
 window.addEventListener('pointerdown',e=>{
   if(!sendBtn(e))return
   if(idle()){block(e);return}
   load()
 },opts)
 for(const type of ['pointerup','mousedown','mouseup','touchstart','touchend'])window.addEventListener(type,e=>{
   if(!job&&sendBtn(e)&&idle())block(e)
   if(type==='pointerup'&&job&&!job.go){job.go=true;job.at=performance.now();setTimeout(follow,60)}
 },{...opts,passive:false})
 window.addEventListener('pointercancel',()=>{if(job&&!job.go)undo()},opts)
 window.addEventListener('click',e=>{
   if(!sendBtn(e))return
   if(!job&&idle()){block(e);return}
   if(!job&&load()){job.go=true;setTimeout(follow,60)}
 },opts)
 window.addEventListener('keydown',e=>{
   if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.target!==box())return
   // 비어 있을 때는 줄바꿈만 되고 전송은 되지 않습니다.
   if(idle()){e.stopImmediatePropagation();return}
   if(load())setTimeout(()=>{if(!job)return;if(e.defaultPrevented){job.go=true;follow()}},0)
 },opts)
 // 엔터가 줄바꿈인 설정이면 바로 되돌려 줄만 바꿉니다.
 window.addEventListener('keydown',e=>{if(e.key==='Enter'&&job&&!job.go&&!e.defaultPrevented)undo()},{signal:ac.signal})
 document.addEventListener('input',e=>{if(e.target===box())draw()},{signal:ac.signal})
 // 3. 보낸 메시지에서 이름만 보여주기
 const plain=t=>t.replace(/[^\p{L}\p{N}]+/gu,'')
 const open=new Set()
 function paint(){
   for(const card of document.querySelectorAll('[data-component="ChatView"] [data-message-id][data-part="user"]')){
     const id=card.dataset.messageId,c=log.list[log.ids[id]],body=card.querySelector(bodySelector),old=card.querySelector('[data-puppy-cmd]')
     let content=null
     if(c&&body)try{content=ctx.messages.getContent(id)}catch{}
     // 수정해서 명령어 내용이 달라졌으면 가리지 않습니다.
     const ends=typeof content==='string'&&content.trimEnd().endsWith(c?.[1]??'\0')
     if(!c||!body||!ends){old?.remove();for(const el of card.querySelectorAll('[data-puppy-gone]'))delete el.dataset.puppyGone;continue}
     const show=open.has(id),head=content.trimEnd().slice(0,-c[1].length).trim(),gone=new Set()
     if(!show){
       if(!head)gone.add(body)
       else{
         const parts=[...body.querySelectorAll('p,li,pre,blockquote,h1,h2,h3,h4,h5,h6,table,hr')].filter(el=>!el.querySelector('p,li,pre,blockquote'))
         let left=plain(c[1]).length
         for(const el of parts.reverse()){if(left<=0)break;const n=plain(el.textContent).length;if(n>left*1.5+4)break;gone.add(el);left-=n}
       }
     }
     for(const el of card.querySelectorAll('[data-puppy-gone]'))if(!gone.has(el))delete el.dataset.puppyGone
     for(const el of gone)if(!('puppyGone' in el.dataset))el.dataset.puppyGone=''
     let b=old
     if(!b){b=node('button');b.type='button';b.dataset.puppyCmd='';b.onclick=e=>{e.stopPropagation();open.has(id)?open.delete(id):open.add(id);paint()}}
     if(b.textContent!==c[0])b.textContent=c[0]
     b.setAttribute('aria-expanded',String(show));b.title=show?'내용 숨기기':'내용 보기'
     const slot=card.querySelector('[data-spindle-mount="message_body_after"]')
     if(slot?b.parentElement!==slot:body.nextElementSibling!==b)slot?slot.prepend(b):body.after(b)
   }
 }
 let frame=0
 const watch=new MutationObserver(()=>{frame||=requestAnimationFrame(()=>{frame=0;draw();paint()})})
 watch.observe(document.body,{childList:true,subtree:true})
 const clock=setInterval(()=>{if(!document.hidden)draw()},1500)
 draw();paint()
 return {dispose(){
   undo();ac.abort();watch.disconnect();cancelAnimationFrame(frame);clearInterval(clock);chip.remove();style.remove()
   for(const b of document.querySelectorAll('[data-puppy-cmd]'))b.remove()
   for(const el of document.querySelectorAll('[data-puppy-gone]'))delete el.dataset.puppyGone
   for(const el of document.querySelectorAll('[data-puppy-idle]'))el.removeAttribute('data-puppy-idle')
   for(const b of typeKeys)b.remove();for(const el of document.querySelectorAll('[data-puppy-tools]'))el.removeAttribute('data-puppy-tools')
   if(typeof off==='function')off()
 }}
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
 ::highlight(cream-hit){background:color-mix(in srgb,var(--ky-copper,#836953) 24%,var(--ky-page,#fffdf9));color:var(--ky-ink,#432b1d)}
 [data-cream-hit]{background:color-mix(in srgb,var(--ky-copper,#836953) 18%,transparent)!important}`)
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
   return version
 }
 function close(){
   screen('');collection=null;query='';filter='all';results=[];current=-1;marks=[]
 }
 const find=button('대화 검색','search',()=>{close();syncPalette(host,dock?.closest('[data-component="ChatView"]'));search(true)})
 find.dataset.puppyKey='';
 const book=button('책갈피','bookmark',()=>{close();syncPalette(host,dock?.closest('[data-component="ChatView"]'));library()})
 book.dataset.puppyKey=''
 // 아이콘 메뉴에 문제가 생겨도 검색과 책갈피는 그대로 동작합니다.
 let tools=null
 function detach(){
   close();find.remove();book.remove();tools?.menu.remove()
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
     const hide=b.matches(':has(.lucide-list-checks),:has(.lucide-list),[aria-label="메시지 선택"],[aria-label="메시지 탐색"]')&&b.getAttribute('aria-pressed')!=='true'||b===arrow&&!!tools?.ready
     b.toggleAttribute('data-cream-hide',hide)
   }
   const menu=tools?.ready?tools.menu:null
   if(!menu)tools?.menu.remove()
   for(const b of [find,book,menu]){
     if(!b)continue
     b.dataset.creamIcon=''
     b.className=sample?.className||''
   }
   if(arrow){
     if(arrow.previousElementSibling!==find)arrow.before(find)
     if(arrow.nextElementSibling!==book)arrow.after(book)
     if(menu&&book.nextElementSibling!==menu)book.after(menu)
   }else if(!g.contains(find)||!g.contains(book)||menu&&!g.contains(menu))g.append(...[find,book,menu].filter(Boolean))
 }
 const observer=new MutationObserver(mount)
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-spindle-scope','aria-pressed']})
 mount()
 let back=null
 try{back=backKey()}catch(e){console.warn('[버니 툴박스] 뒤로가기를 바꾸지 못했어요',e)}
 let cmds,tuner=null
 try{tuner=noteTune()}catch(e){console.warn('[버니 툴박스] 작가 노트를 켜지 못했어요',e)}
 try{cmds=commands(ctx)}catch(e){console.warn('[버니 툴박스] 명령어를 켜지 못했어요',e)}
 try{tools=toolbox(ctx,()=>queueMicrotask(mount),id=>{jump({message:id,whole:true},'',node('span'));setTimeout(clearHit,4000)});mount();tools.sync()}catch(e){console.warn('[버니 툴박스] 아이콘 메뉴를 켜지 못했어요',e)}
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
   header.append(node('b','grow','책갈피'),exit())
   view.append(header,main);main.append(note('책갈피를 불러오는 중이에요'))
   try{
     const data=await request('list')
     if(stamp!==version)return
     marks=data;main.replaceChildren()
     if(!marks.length)main.append(note('메시지를 꾹 누르고 책갈피 설정을 눌러 보세요.'))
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
 // 저장했다고 잠깐 알려 주고 채팅으로 돌아갑니다.
 function said(text){
   const stamp=screen('reading'),bar=node('div','bar');bar.style.marginTop='auto';bar.setAttribute('role','status')
   bar.append(node('span','grow',text),button('책갈피 목록','list',library),exit());view.append(bar)
   setTimeout(()=>{if(stamp===version)close()},2200)
 }
 function edit(m,menu=false){
   const stamp=screen('edit')
   const header=node('header'),main=node('main'),foot=node('footer')
   const back=menu?close:library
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
       if(stamp===version)menu?said(action==='add'?'책갈피에 저장했어요':action==='remove'?'책갈피를 지웠어요':'책갈피 제목을 바꿨어요'):library()
     }catch(e){error.textContent=e.message;controls.forEach(b=>b.disabled=false)}
   }
 }
 // 메시지를 꾹 누르면 나오는 창에 책갈피 설정을 넣습니다.
 let pressed=null,pressedAt=0
 for(const type of ['pointerdown','contextmenu'])window.addEventListener(type,e=>{
   const menu=e.target.closest?.('[class*="_contextMenu_"]');if(menu)return
   const card=e.target.closest?.('[data-component="ChatView"] [data-message-id][data-part]')
   pressed=card&&card.dataset.part!=='streaming'?card:null;pressedAt=performance.now()
 },{capture:true,passive:true,signal:ac.signal})
 function markMenu(){
   const menu=document.querySelector('body>[class*="_contextMenu_"]:not([data-puppy-menu-mark])')
   if(!menu||!pressed?.isConnected||performance.now()-pressedAt>4000)return
   const pencil=menu.querySelector('button svg[class*="lucide-pencil"]')?.closest('button')
   if(!pencil||!menu.querySelector('svg[class*="lucide-copy"]'))return
   menu.dataset.puppyMenuMark=''
   const card=pressed,message=card.dataset.messageId,b=pencil.cloneNode(true),icon=b.querySelector('svg'),text=document.createTreeWalker(b,NodeFilter.SHOW_TEXT).nextNode()
   if(!text)return
   icon.setAttribute('class','');icon.innerHTML='<path d="M12.600 2.600A2 2 0 0 0 11.200 2H4a2 2 0 0 0-2 2v7.200a2 2 0 0 0 .6 1.400l8.700 8.700a2.400 2.400 0 0 0 3.400 0l6.600-6.600a2.400 2.400 0 0 0 0-3.400ZM7.500 7.500h.01"/>'
   text.data='책갈피 설정';b.disabled=false;b.dataset.puppyMark=''
   b.onclick=e=>{e.stopPropagation();document.dispatchEvent(new PointerEvent('pointerdown'));markMessage(card,message)}
   pencil.after(b)
   const scale=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lumiverse-ui-scale'))||1,over=menu.offsetTop+menu.offsetHeight-(innerHeight-8)/scale
   if(over>0)menu.style.top=Math.max(8,menu.offsetTop-over)+'px'
 }
 const markWatch=new MutationObserver(markMenu);markWatch.observe(document.body,{childList:true})
 async function markMessage(card,message){
   close();syncPalette(host,dock?.closest('[data-component="ChatView"]'))
   const stamp=version
   try{marks=await request('list')}catch(e){if(stamp===version)said(e.message);return}
   if(stamp!==version)return
   const old=marks.find(m=>m.message===message&&m.whole)
   if(old){edit(old,true);return}
   function capture(attempt){
     if(stamp!==version||!card.isConnected||card.dataset.messageId!==message)return
     const more=card.querySelector('[data-long-message-toggle][aria-expanded=false]')
     if(more){
       if(!attempt)more.click()
       if(attempt<30)return setTimeout(()=>capture(attempt+1),100)
       said('메시지를 펼친 뒤 다시 눌러 주세요');return
     }
     const body=card.querySelector(bodySelector),text=body?paragraphs(body).map(p=>p.text).join('\n\n'):''
     text?edit({message,text,whole:true},true):said('저장할 글이 없어요')
   }
   capture(0)
 }
 root.addEventListener("keydown",e=>e.stopPropagation(),opts)
 window.addEventListener('keydown',e=>{
   if(!mode)return
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
 },{signal:ac.signal,capture:true})
 return ()=>{
   observer.disconnect();markWatch.disconnect();document.querySelector('[data-puppy-mark]')?.remove();ac.abort();detach();tools?.dispose();back?.dispose();cmds?.dispose();tuner?.dispose();host.remove();style.remove()
   if(typeof off==='function')off()
   for(const job of requests.values()){clearTimeout(job.timer);job.reject(Error('종료'))}
   requests.clear()
 }
}
