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
:host{all:initial;font:14px/1.55 system-ui,sans-serif;color:var(--puppy-ink,#332d27);--paper:var(--puppy-page,#fffdf9);--edge:var(--puppy-line,#e6ddd3);--ink:var(--puppy-ink,#332d27);--muted:var(--puppy-faint,#766b61);--accent:var(--puppy-copper,#836953);--tint:var(--puppy-card,#f6eee4)}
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
const FACE='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10C1 0 10-2 11 9h2C15-2 22 1 16 10 27 20 8 24 4 17q-2-4 4-7M9 14v.5m6-.5v.5M12 16h.1"/></svg>'
const PICKER='html[data-puppy-skin] [role="dialog"]:has(>[class*="_searchRow_"]):has(>[class*="_header_"]>[class*="_headerActions_"]>[class*="_count_"])'
const toolboxPage=`
html[data-puppy-menu] [class*="_drawerTab_"]{display:none!important}
@media(max-width:600px){html[data-puppy-menu] [data-lumiverse-surface="viewport-drawer"]>[data-spindle-mount="sidebar"]{display:none!important}}
html[data-puppy-menu="home"] [data-component="LandingPageHeader"]>:is([class*="_logo_"],[class*="_headerActions_"]){display:none!important}
html[data-puppy-menu="home"] [data-component="LandingPageCharacters"]{padding-top:0!important}
html[data-puppy-menu="home"] [data-component="LandingPageHeader"]{display:block;position:relative;z-index:6;margin:0 calc(50% - 50cqw) 14px!important;padding:0!important}
html[data-puppy-menu="home"] [data-component="LandingPageTabs"] button[class*="_iconButton_"]:not([aria-haspopup]){display:none!important}
puppy-bar{display:block}
html[data-puppy-menu="home"] [data-component="LandingPage"]{scrollbar-width:none}
html[data-puppy-menu="home"] [data-component="LandingPage"]::-webkit-scrollbar{display:none}
puppy-pop{position:fixed;z-index:2147483500;top:0;left:0}
[data-puppy-top]{display:none;position:absolute;right:14px;bottom:calc(var(--lcs-input-safe-zone,100px) + 46px);z-index:32;width:30px;height:30px;padding:0;border-radius:50%;align-items:center;justify-content:center;cursor:pointer;color:var(--ky-ink,var(--lumiverse-text));border:1px solid var(--ky-line,var(--lumiverse-border));background:color-mix(in srgb,var(--ky-page,var(--lumiverse-bg)) 50%,transparent);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
[data-component="ScrollToBottom"]~[data-puppy-top]{display:flex}
[data-component="ChatView"] [data-component="ScrollToBottom"]{right:14px;width:30px!important;min-width:30px;max-width:30px;height:30px!important;min-height:30px;max-height:30px;flex-basis:30px}
[data-component="ScrollToBottom"] svg{width:14px;height:14px}
[data-puppy-top]::after,[data-component="ScrollToBottom"]::after{content:"";position:absolute;inset:-4px -10px}
[data-select-mode] [data-puppy-top]{bottom:calc(var(--lcs-input-safe-zone,100px) + 80px)}

html[data-puppy-skin] [class*="_page_"]:has(>[data-component="LandingPage"]){background:var(--pb-home);overflow:hidden}
html[data-puppy-skin] [class*="_page_"]:has(>[data-component="LandingPage"]) [class*="_bgGlow_"]{display:none}
html[data-puppy-skin] [data-component="LandingPageTabs"]{gap:8px}
html[data-puppy-skin] [data-component="LandingPageTabs"] :is([class*="_searchField_"],[class*="_iconButton_"],[class*="_hiddenManagerBtn_"]){height:46px;box-sizing:border-box;border:1px solid var(--pb-line);border-radius:13px;background:var(--pb-page);color:var(--pb-body)}
html[data-puppy-skin] [data-component="LandingPageTabs"] :is([class*="_iconButton_"],[class*="_hiddenManagerBtn_"]){width:46px;flex:0 0 46px}
html[data-puppy-skin] [data-component="LandingPageTabs"] [class*="_galleryWidthBtn_"]{display:none}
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

${PICKER}{height:min(660px,100%)!important;border:0;border-radius:24px;background:var(--pb-page);color:var(--pb-ink);box-shadow:0 18px 44px color-mix(in srgb,var(--pb-ink) 24%,transparent)}
${PICKER}>[class*="_header_"]{padding:16px 60px 12px 20px;gap:2px;border:0}
${PICKER} [class*="_title_"]{font-size:calc(19px * var(--lumiverse-font-scale,1));line-height:1.35;font-weight:600;color:var(--pb-ink)}
${PICKER} h3[data-puppy-name]{font-size:0}
${PICKER} h3[data-puppy-name]::after{content:attr(data-puppy-name);font-size:calc(19px * var(--lumiverse-font-scale,1))}
${PICKER} [class*="_count_"]{padding:0;background:none;color:var(--pb-body);font-size:13px}
${PICKER}>[class*="_closeBtnPos_"]{top:14px;right:12px;width:40px;height:40px;border:0;background:transparent;color:var(--pb-ink)}
${PICKER}>[class*="_searchRow_"]{padding:0 16px 14px;border-bottom:1px solid var(--pb-line)}
${PICKER} [class*="_searchRow_"] [class*="_searchField_"]{border-color:transparent;border-radius:14px;background:var(--pb-card)}
${PICKER} [class*="_searchRow_"] :is(input,input::placeholder,[class*="_searchIcon_"]){color:var(--pb-body)}
${PICKER} [class*="_searchRow_"] input{color:var(--pb-ink)}
${PICKER} [class*="_searchRow_"] select{appearance:none;-webkit-appearance:none;box-sizing:border-box;width:78px;max-width:none;padding:0 21px 0 0;border-color:var(--pb-line);border-radius:10px;background:var(--pb-page) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' fill='none' stroke='%2357514c' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 3.5l3 3 3-3'/%3E%3C/svg%3E") right 11px center/10px no-repeat;color:var(--pb-ink);font-size:14px;text-align:center;text-align-last:center}
${PICKER}>[class*="_list_"]{padding:14px 16px;gap:10px;border-radius:0 0 24px 24px}
${PICKER}:has([class*="_deleteAllBtn_"])>[class*="_list_"]{margin-bottom:48px;border-radius:0}
${PICKER} [class*="_deleteAllBtn_"]{position:absolute;left:0;right:0;bottom:0;height:48px;justify-content:center;border:0;border-top:1px solid var(--pb-line);border-radius:0 0 24px 24px;background:none;color:#b3392c;font-size:13.5px}
${PICKER} [class*="_freshChatCard_"]{display:none}
${PICKER} [class*="_card_"]{gap:6px;padding:14px 16px 13px;border:1px solid var(--pb-line);border-radius:16px;background:var(--pb-page);box-shadow:none;transform:none}
${PICKER} [class*="_card_"]::before{display:none}
${PICKER} [class*="_cardActive_"]{border-color:var(--pb-accent);background:var(--pb-card)}
${PICKER} [class*="_newChatCard_"]{min-height:48px;margin:0;padding:0 16px;justify-content:center;gap:8px;border:0;border-radius:14px;background:var(--pb-accent);color:#fff}
${PICKER} [class*="_newChatIcon_"]{width:18px;height:18px;background:none;color:#fff}
${PICKER} [class*="_newChatCard_"] [class*="_cardHeader_"]{flex:0 1 auto}
${PICKER} [class*="_cardLabel_"]{font-size:calc(16px * var(--lumiverse-font-scale,1));color:var(--pb-ink)}
${PICKER} [class*="_newChatCard_"] [class*="_cardLabel_"]{font-size:15px;color:#fff}
${PICKER} [class*="_activeBadge_"]{background:var(--pb-accent);color:#fff}
${PICKER} [class*="_cardPreview_"]{margin:0}
${PICKER} [class*="_previewText_"]{margin-bottom:9px;font-size:calc(13.5px * var(--lumiverse-font-scale,1));line-height:1.5;color:var(--pb-body)}
${PICKER} [class*="_metaRow_"]{justify-content:space-between;font-size:calc(12.5px * var(--lumiverse-font-scale,1));color:var(--pb-body)}
${PICKER} [class*="_menuBtn_"]{color:var(--pb-body)}
html[data-puppy-skin] [data-component="InputArea"] .lc-root.lc-warm-banner[data-puppy-cache]:not([hidden]){display:flex;flex-direction:row;flex:none;align-items:center;gap:8px;width:100%;height:32px;min-height:32px;box-sizing:border-box;margin:0 0 2px;padding:0 6px;border:0;border-bottom:1px solid var(--pb-line);border-radius:0;background:none;color:var(--pb-body);font:400 12.5px/1.4 var(--ky-font,inherit)}
html[data-puppy-skin] .lc-warm-banner[data-puppy-cache]>.lc-icon{width:14px;height:14px;color:var(--pb-accent)}
html[data-puppy-skin] .lc-warm-banner[data-puppy-cache]>.lc-warm-text{display:none}
html[data-puppy-skin] .lc-warm-banner[data-puppy-cache]>.lc-button{min-height:32px;margin:0 0 0 auto;padding:0;border:0;background:none;color:var(--pb-accent);font:600 12.5px/1.4 var(--ky-font,inherit)}
[data-puppy-warm]{display:none}
html[data-puppy-skin] [data-puppy-warm]{display:flex;align-items:center;gap:8px;min-width:0;white-space:nowrap}
[data-puppy-warm] b{font-weight:600;font-variant-numeric:tabular-nums;color:var(--pb-ink)}
[data-puppy-warm] i{display:flex;gap:4px;font-style:normal}
[data-puppy-warm] i span{width:6px;height:6px;box-sizing:border-box;border:1px solid var(--pb-accent);border-radius:50%}
[data-puppy-warm] i span.on{background:var(--pb-accent)}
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
.edit .grid button{color:var(--soft)}
.edit .grid button[aria-pressed=true]{color:var(--accent);background:var(--tint);border-color:var(--line)}
.no{position:absolute;top:2px;right:2px;min-width:14px;height:14px;padding:0 3px;border-radius:7px;background:var(--accent);color:#fff;font-size:9px;line-height:14px;font-weight:600;text-align:center}
`
function toolbox(ctx,onReady){
 const page=node('style','',toolboxPage);document.head.append(page)
 const bar=document.createElement('puppy-bar'),pop=document.createElement('puppy-pop')
 const barRoot=bar.attachShadow({mode:'open'}),popRoot=pop.attachShadow({mode:'open'})
 const strip=node('div','bar'),panel=node('section','pop')
 barRoot.addEventListener('keydown',e=>e.stopPropagation())
 barRoot.append(node('style','',toolboxSkin),strip)
 popRoot.append(node('style','',toolboxSkin),panel);panel.hidden=true
 const ac=new AbortController(),opts={signal:ac.signal}
 const top=node('button');top.type='button';top.dataset.puppyTop=''
 top.title='맨 위로';top.setAttribute('aria-label','맨 위로')
 top.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7M12 19V5"/></svg>'
 const nativeTop=()=>document.querySelector(dockSelector+' button[data-native-dock-action]')
 top.onclick=()=>nativeTop()?.click()

 // 고른 목록: 화면에는 바로 쓰고, 확장 저장소에도 남깁니다.
 const clean=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x.length<200))].slice(0,60):null
 const name=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,20):''
 const readGroups=v=>GROUPS.map((g,i)=>({name:name(v?.[i]?.name),ids:clean(v?.[i]?.ids)||[...g.ids],folded:v?.[i]?.folded===true}))
 const read=v=>({home:clean(v?.home)||[...START.home],chat:clean(v?.chat)||[...START.chat],groups:readGroups(v?.groups)})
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
 function shut(){opened='';editing=false;anchor=null;panel.hidden=true;panel.replaceChildren()}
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
   if(editing)panel.append(node('p','hint','누른 순서대로 놓여요.'))
   else if(!chosen(opened,all).length)list.append(node('p','hint','토끼를 눌러 아이콘을 골라줘'))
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
 // 루미캐시의 '캐시 유지' 줄을 짧게 보여줍니다. 문구를 읽지 못하면 원래 줄을 그대로 둡니다.
 let warmWatch=null,warmBox=null
 function warm(){
   const box=document.querySelector('[data-component="InputArea"] .lc-warm-banner')
   if(box!==warmBox){
     warmWatch?.disconnect();warmBox=box;warmWatch=null
     const text=box?.querySelector('.lc-warm-text')
     if(text){warmWatch=new MutationObserver(drawWarm);warmWatch.observe(text,{childList:true,characterData:true,subtree:true})}
   }
   drawWarm()
 }
 function drawWarm(){
   const box=warmBox,text=box?.querySelector('.lc-warm-text')
   if(!text)return
   const part=text.textContent.split(' · '),count=/(\d+)회 중 (\d+)회/.exec(part[2]||'')
   if(part.length!==3||!count){box.removeAttribute('data-puppy-cache');box.style.marginTop='';box.querySelector('[data-puppy-warm]')?.remove();return}
   let line=box.querySelector('[data-puppy-warm]')
   if(!line){line=node('span');line.dataset.puppyWarm='';line.append(node('span'),node('b'),node('i'));text.after(line)}
   if(!box.hasAttribute('data-puppy-cache'))box.setAttribute('data-puppy-cache','')
   // 글자 위아래 간격이 같도록 입력창의 위쪽 여백만큼 올립니다.
   const up=getComputedStyle(box.closest('[data-component="InputArea"]')).paddingTop
   if(box.style.marginTop!=='-'+up)box.style.marginTop=up==='0px'?'':'-'+up
   const [label,time,dots]=line.children,limit=+count[1],used=+count[2],clock=/\d+:\d\d/.exec(part[1])
   label.textContent=part[0];time.textContent=clock?clock[0]:part[1];line.title=text.textContent
   const key=used+'/'+limit
   if(dots.dataset.key!==key){
     dots.dataset.key=key;dots.setAttribute('role','img');dots.setAttribute('aria-label',limit+'번 중 '+used+'번 갱신함')
     dots.replaceChildren(...(limit<=6?Array.from({length:limit},(_,i)=>node('span',i<used?'on':'')):[key]))
   }
 }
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
   const inner=document.querySelector('[data-component="ChatView"] [data-lumiverse-surface="chat-column-inner"]')
   const sign=all.map(t=>[t.id,t.name,t.icon?.outerHTML.length].join('\u0001')).join('\u0002')
   if(header&&usable){
     if(bar.parentElement!==header)header.append(bar)
     if(sign!==last||!strip.firstChild)drawBar(all)
   }else bar.remove()
   if(header&&usable)sortMenu()
   words(document.documentElement.hasAttribute('data-puppy-skin'));warm()
   if(inner&&usable&&nativeTop()){if(top.parentElement!==inner)inner.append(top)}
   else top.remove()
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
     document.querySelector('[data-puppy-order]')?.remove()
     clearTimeout(hold);ghost?.remove();words(false);warmWatch?.disconnect();warmBox?.removeAttribute('data-puppy-cache');warmBox?.style.removeProperty('margin-top');warmBox?.querySelector('[data-puppy-warm]')?.remove()
     for(const el of [page,bar,pop,top,menu])el.remove()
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
 [data-component="ChatView"][data-cream-pick] [data-message-id] [data-component="MessageContent"]{pointer-events:auto!important;cursor:crosshair;user-select:none;-webkit-user-select:none}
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
   dock?.closest('[data-component="ChatView"]')?.toggleAttribute('data-cream-pick',next==='pick')
   return version
 }
 function close(){
   screen('');collection=null;query='';filter='all';results=[];current=-1;marks=[]
 }
 const find=button('대화 검색','search',()=>{close();syncPalette(host,dock?.closest('[data-component="ChatView"]'));search(true)})
 const book=button('책갈피','bookmark',()=>{close();syncPalette(host,dock?.closest('[data-component="ChatView"]'));library()})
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
 try{tools=toolbox(ctx,()=>queueMicrotask(mount));mount();tools.sync()}catch(e){console.warn('[버니 툴박스] 아이콘 메뉴를 켜지 못했어요',e)}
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
   observer.disconnect();ac.abort();detach();tools?.dispose();back?.dispose();host.remove();style.remove()
   if(typeof off==='function')off()
   for(const job of requests.values()){clearTimeout(job.timer);job.reject(Error('종료'))}
   requests.clear()
 }
}
