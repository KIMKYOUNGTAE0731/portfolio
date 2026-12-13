const groups=['work','student','etc','intro','life']
const photo=p=>typeof p==='string'&&/^\/media\/[a-f0-9-]{36}$/.test(p)
const valid=d=>d&&typeof d.otherWork==='string'&&Object.keys(assets.seed).every(k=>groups.includes(k)?Array.isArray(d[k])&&d[k].length<=80&&d[k].every(i=>i&&typeof i.title==='string'&&typeof i.body==='string'&&Array.isArray(i.photos)&&i.photos.length<=8&&i.photos.every(photo)):typeof d[k]==='string')&&(d.photo==='/profile.png'||photo(d.photo))
const e=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paras=s=>s.split(/\n\s*\n/).filter(Boolean).map(t=>'<p>'+e(t).replaceAll('\n','<br>')+'</p>').join('')
function upgradeWork(d){
 if(typeof d.otherWork==='string')return
 const old=assets.seed.work[2]
 d.otherWork=old.body.split('\n\n').at(-1)
 const card=d.work.find(x=>x.title.trim()==='기타 행정업무')
 if(card){
 card.title='홈페이지 제작 및 배포 경험'
 if(card.body===old.body)card.body='대학 홈페이지 개편\n기존 CMS에서 공지사항과 학사일정, 바로가기 메뉴를 직접 개편해 외주비 400만 원을 절감했습니다.\n\n개인 포트폴리오 제작 및 배포\nChatGPT를 활용해 포트폴리오를 제작하고 ChatGPT Sites에 배포했습니다. GitHub에서 소스코드를 관리하고, 관리자 페이지에서 글과 사진을 수정한 뒤 미리 보고 반영할 수 있도록 구성했습니다.'
 }
}
function render(d){
 let s=assets.page.replaceAll('김경태',()=>e(d.name))
 .replace(/<h1>.*?<\/p>/,()=>'<h1>'+e(d.name)+'</h1><p>'+e(d.tag)+'</p>')
 .replace(/<div class="about">.*?<address>/s,()=>'<div class="about"><img src="'+d.photo+'" alt="'+e(d.name)+'"><div><h2>'+e(d.heading)+'</h2>'+paras(d.bio)+'<address>')
 .replace(/<address>(.*?)<\/address>/s,(_,a)=>'<address>'+a.split(/(?=<a href|<span class="location")/).filter(x=>x.trim()).map((x,i)=>{
 const value=[d.phone,d.email,d.location][i]
 return !value?'':x.replace(/<\/svg>.*?(?=<\/)/,()=>'</svg>'+e(value)).replace(/href=".*?"/,()=> 'href="'+(i?'mailto:'+e(d.email):'tel:'+d.phone.replace(/[^0-9+]/g,''))+'"')
 }).join('')+'</address>')
 for(const k of groups){
 s=s.replace(new RegExp('(<section hidden id="'+k+'"><h2>(.*?)</h2>).*?</section>','s'),(_,start,title)=>{
 const items=d[k].map(({title,body,photos})=>{
 const pics=photos.map(p=>'<a href="'+p+'" target="_blank" rel="noopener"><img loading="lazy" src="'+p+'" alt="'+e(title)+' 사진"></a>').join('')
 return '<button aria-haspopup="dialog">'+e(title)+(k==='etc'?'<small>'+e(body)+'</small>':'')+'</button><template>'+pics+paras(body)+'</template>'
 }).join('')
 const lines=k==='work'?d.otherWork.split(/\r?\n/).map(x=>x.trim().replace(/^\d+[.)]\s+/, '')).filter(Boolean):[]
 const extra=lines.length?'<div class="other-work"><h3>기타 행정업무</h3><ol>'+lines.map(line=>'<li>'+e(line)+'</li>').join('')+'</ol></div>':''
 return start+'<nav aria-label="'+title+'">'+items+'</nav>'+extra+'</section>'
 })
 }
 return s.replace('</style>','.other-work{margin-top:26px;border-top:1px solid var(--line);padding:18px 4px 0}.other-work h3{font-size:20px;margin:0 0 8px}.other-work ol{padding-left:1.45em;margin:0}.other-work li{background:none;border:none;border-radius:0;list-style:decimal;padding:3px 0 3px 4px;font-size:16px;font-weight:400;overflow-wrap:anywhere}.other-work li::marker{color:var(--accent);font-weight:600}.story img{width:100%;max-height:40vh;object-fit:contain;border-radius:12px}nav small{display:block;font-size:16px;font-weight:400;white-space:pre-line}#etc nav{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}dialog{overflow-wrap:anywhere}nav button{overflow-wrap:anywhere}</style>')
}
function send(data,type='text/html; charset=utf-8',status=200,headers={}){
 return new Response(data,{status,headers:{'content-type':type,'cache-control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer','X-Frame-Options':'SAMEORIGIN',...headers}})
}
const json=(v,status)=>send(JSON.stringify(v),'application/json',status)
export default {async fetch(req,env){
 const u=new URL(req.url),path=u.pathname,b=env.BUCKET
 const owner=!!req.headers.get('oai-authenticated-user-id')&&!!env.PORTFOLIO_OWNER_EMAIL&&req.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.PORTFOLIO_OWNER_EMAIL
 const admin=path==='/admin'||path==='/admin/'
 if(!owner&&(admin||path==='/draft/'))return send('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>관리자 로그인</title><main style="font:17px/1.7 system-ui;margin:15vh auto;width:min(90%,440px)"><h1>포트폴리오 편집</h1><p>사이트 소유자의 ChatGPT 계정으로 로그인해 주세요.</p><a target="_top" href="/signin-with-chatgpt?return_to='+encodeURIComponent(path)+'">ChatGPT로 로그인</a></main></html>')
 if(path.startsWith('/api/')&&!owner)return json({},403)
 if(req.method==='POST'&&(req.headers.get('origin')!==u.origin||req.headers.get('x-editor')!=='1'))return json({},403)
 if(path==='/admin/'||path==='/admin')return send(assets.admin)
 if(path==='/profile.png')return send(Uint8Array.from(atob(assets.photo),x=>x.charCodeAt(0)),'image/png')
 if(path==='/card/'||path==='/card')return send(assets.card)
 if(path==='/api/photo'&&req.method==='POST'){
 if(req.headers.get('content-type')!=='image/jpeg'||Number(req.headers.get('content-length'))>4500000)return json({},413)
 const data=new Uint8Array(await req.arrayBuffer())
 if(data.length>4500000||data[0]!==255||data[1]!==216)return json({},400)
 const key='media/'+crypto.randomUUID()
 await b.put(key,data)
 return json({path:'/'+key})
 }
 if(photo(path)){
 if(!owner){
 const active=await b.get('content-v1.json')
 const live=active&&(await active.json()).live
 if(!live||!(live.photo===path||groups.some(k=>live[k].some(x=>x.photos.includes(path)))))return json({},404)
 }
 const file=await b.get(path.slice(1));return file?send(file.body,'image/jpeg'):json({},404)}
 if(!['/','/index.html','/preview/','/preview','/draft/','/api/content'].includes(path))return json({},404)
 const obj=await b.get('content-v1.json')
 const state=obj?await obj.json():{live:assets.seed,draft:assets.seed,updated:null,published:null}
 upgradeWork(state.live);upgradeWork(state.draft)
 if(path==='/api/content'){
 if(req.method==='GET')return json({...state,version:obj?.etag||''})
 if(req.method!=='POST'||Number(req.headers.get('content-length'))>1500000)return json({},413)
 const {draft,version,publish}=await req.json()
 if(version!==(obj?.etag||''))return json({},409)
 if(!valid(draft)||JSON.stringify(draft).length>480000)return json({},400)
 state.draft=draft;state.updated=new Date().toISOString()
 if(publish){state.live=draft;state.published=state.updated}
 const saved=await b.put('content-v1.json',JSON.stringify(state),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}})
 return saved?json({version:saved.etag,updated:state.updated}):json({},409)
 }
 return send(render(path==='/draft/'?state.draft:state.live))
}}
