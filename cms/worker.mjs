const groups=['work','student','etc','intro','life']
const photo=p=>typeof p==='string'&&/^\/media\/[a-f0-9-]{36}$/.test(p)
const valid=d=>d&&typeof d.otherWork==='string'&&typeof d.otherStudent==='string'&&Object.keys(assets.seed).every(k=>groups.includes(k)?Array.isArray(d[k])&&d[k].length<=80&&d[k].every(i=>i&&typeof i.title==='string'&&typeof i.body==='string'&&Array.isArray(i.photos)&&i.photos.length<=8&&i.photos.every(photo)):typeof d[k]==='string')&&(d.photo==='/profile.png'||photo(d.photo))
const e=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paras=s=>s.split(/\n\s*\n/).filter(Boolean).map(t=>'<p>'+e(t).replaceAll('\n','<br>')+'</p>').join('')
const world=assets.world
world.AU[0]='호주'
const tripCodes=t=>[t.country,...(t.extra||[])]
function importTrips(d,records){
 if(!records||d.tripImportDec26)return
 const item=d.life.find(i=>i.title.trim()==='여행')||d.life.find(i=>i.trips)
 if(!item)return
 for(const t of JSON.parse(records)){
 const match=item.trips.find(r=>r.country===t.country&&r.start?.slice(0,7)===t.start&&(!r.city||r.city===t.city))
 if(!match)item.trips.push(t)
 else{
 match.city||=t.city
 match.with||=t.with
 match.extra=[...new Set([...(match.extra||[]),...t.extra])]
 }
 }
 d.tripImportDec26=true
}
const known=c=>typeof c==='string'&&Object.hasOwn(world,c)
const dateOK=t=>typeof t==='string'&&(/^\d{4}-(0[1-9]|1[0-2])$/.test(t)||/^\d{4}-\d\d-\d\d$/.test(t)&&!isNaN(Date.parse(t))&&new Date(t).toISOString().startsWith(t+'T'))
function validTrips(d,publish){
 return d.life.every(i=>i.trips===undefined||(Array.isArray(i.trips)&&i.trips.length<=500&&i.trips.every(t=>t&&(t.city===undefined||typeof t.city==='string'&&t.city.length<=80)&&(t.extra===undefined||Array.isArray(t.extra)&&t.extra.length<=60&&t.extra.every(known))&&typeof t.with==='string'&&t.with.length<=80&&(known(t.country)||!publish&&t.country==='')&&(dateOK(t.start)||!publish&&t.start==='')&&(dateOK(t.end)||!publish&&t.end==='')&&(!publish||t.end>=t.start))))
}
function travelLog(input){
 const trips=input.filter(t=>known(t.country)&&dateOK(t.start)&&dateOK(t.end)&&t.start<=t.end).sort((a,b)=>b.start.localeCompare(a.start))
 const ids=new Set(trips.flatMap(tripCodes))
 let markers=''
 const paths=Object.entries(world).map(([code,[label,path,x,y,tiny]])=>{
 const on=ids.has(code)
 if(on&&tiny)markers+='<circle cx="'+x+'" cy="'+y+'" r="5"><title>'+label+'</title></circle>'
 return '<path d="'+path+'" class="'+(on?'visited':'land')+'"><title>'+label+'</title></path>'
 }).join('')
 const date=s=>s.replaceAll('-','.')
 const rows=trips.map(t=>'<li><div><time>'+date(t.start)+(t.start===t.end?'':' ~ '+date(t.end))+'</time><strong>'+tripCodes(t).map(code=>world[code][0]).join(', ')+(t.city?' '+e(t.city):'')+'</strong><span>'+e(t.with)+'</span></div></li>').join('')
 return `<div class="travel"><div class="legend">방문 국가·지역 ${ids.size}곳</div>
 <svg viewBox="0 0 1000 525" role="img" aria-label="세계지도 · ${[...ids].map(c=>world[c][0]).join(', ')||'방문 기록 없음'}">${paths}${markers}</svg>
 <small>지도 · Natural Earth / world-atlas</small>
 <details open><summary>여행 일지 · ${trips.length}건</summary>${rows?'<ol>'+rows+'</ol>':'<p>아직 등록된 여행 기록이 없습니다.</p>'}</details></div>`
}
function upgradeWork(d){
 for(const item of d.life)if(item.title.trim()==='여행'&&item.trips===undefined)item.trips=[]

 if(!d.basketballRenamed){
 for(const item of d.life)if(item.title.trim()==="농구 동아리")item.title="농구"
 d.basketballRenamed=true
 }
 if(typeof d.otherStudent!=='string'){
 const old=d.student.find(x=>x.title.trim()==='인턴 및 아르바이트 경험')
 d.otherStudent=old?(old.body===assets.seed.student[2].body?'학생지원팀 근로장학생 · 2년':old.body):''
 if(old){
 d.otherStudentPhotos=old.photos
 Object.assign(old,{title:'Pazmani Summer Law School',body:'Pazmani Summer Law School에 참여했습니다.',photos:[]})
 }
 }
 if(!d.eventFocus){
 if(d.tag===assets.seed.tag)d.tag='행사 기획 · 현장 운영 · 대학행정'
 if(d.bio===assets.seed.bio)d.bio=`가톨릭대학교 대학혁신지원사업행정팀에서 학생 프로그램을 기획하고 현장을 운영합니다. 제가 가장 자신 있는 일은 학생들을 직접 만나 참여를 이끌어내는 일입니다.

대학 시절에는 축제기획단장을 맡았고, 지금은 학생들과 함께 캠퍼스의 개선점을 찾는 의견수렴 행사부터 아이디어를 제안하는 경진대회까지 직접 기획하고 진행합니다.

가톨릭대학교 법학과 졸업 · 육군 만기 전역`
 const strength=d.intro.find(x=>x.title==='강점')
 if(strength&&strength.body===assets.seed.intro[2].body)strength.body=`제 강점은 행사를 준비할 때 참여자의 입장에서 현장을 그려 보고, 직접 운영까지 맡는 것입니다.

교내 의견수렴 행사를 준비하면서 수업 사이에 잠깐 들른 학생도 부담 없이 의견을 남길 수 있도록 스티커 설문판을 마련했습니다. 현장에서 학생들을 만나 참여를 안내했고, 이틀 동안 208명이 의견을 남겼습니다.

CUK 혁신아이디어 경진대회에서는 약 50명의 학생이 참여하는 행사를 기획하고 운영했습니다. 참가자 만족도는 4점 만점에 3.86점이었습니다.`
 d.eventFocus=true
 }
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
 const title={work:'주요 경력 및 성과',student:'대학 시절 주요 활동',etc:'자격·교육·봉사활동',intro:'자기소개서',life:'취미 및 관심사'}[k]
 const items=d[k].map(({title,body,photos,trips})=>{
 const pics=photos.map(p=>'<a href="'+p+'" target="_blank" rel="noopener"><img loading="lazy" src="'+p+'" alt="'+e(title)+' 사진"></a>').join('')
 return '<button aria-haspopup="dialog">'+e(title)+(k==='etc'?'<small>'+e(body)+'</small>':'')+'</button><template>'+(k==='life'&&trips?travelLog(trips):'')+pics+paras(body)+'</template>'
 }).join('')
 const lines=(k==='work'?d.otherWork:k==='student'?d.otherStudent:'').split(/\r?\n/).map(x=>x.trim().replace(/^\d+[.)]\s+/, '')).filter(Boolean)
 const extra=lines.length?'<div class="other-work"><h3>'+(k==='student'?'기타 경험':'기타 행정업무')+'</h3><ol>'+lines.map(line=>'<li>'+e(line)+'</li>').join('')+'</ol></div>':''
 s=s.replace('<!--'+k+'-->',()=>'<nav aria-label="'+title+'">'+items+'</nav>'+extra)
 }
 return s.replace('</style>','.other-work{margin-top:26px;border-top:1px solid var(--line);padding:18px 4px 0}.other-work h3{font-size:20px;margin:0 0 8px}.other-work ol{padding-left:1.45em;margin:0}.other-work li{background:none;border:none;border-radius:0;list-style:decimal;padding:3px 0 3px 4px;font-size:16px;font-weight:400;overflow-wrap:anywhere}.other-work li::marker{color:var(--accent);font-weight:600}.story img{width:100%;max-height:40vh;object-fit:contain;border-radius:12px}nav small{display:block;font-size:16px;font-weight:400;white-space:pre-line}dialog{overflow-wrap:anywhere}nav button{overflow-wrap:anywhere}</style>')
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
 if(path==='/admin/'||path==='/admin')return send(assets.admin.replace('/*COUNTRIES*/',()=>JSON.stringify(Object.fromEntries(Object.entries(world).map(([k,v])=>[k,v[0]])))))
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
 const state=obj?await obj.json():{live:structuredClone(assets.seed),draft:structuredClone(assets.seed),updated:null,published:null}
 upgradeWork(state.live);upgradeWork(state.draft)
 for(const d of [state.live,state.draft])importTrips(d,env.INITIAL_TRIPS_202612)
 if(path==='/api/content'){
 if(req.method==='GET')return json({...state,version:obj?.etag||''})
 if(req.method!=='POST'||Number(req.headers.get('content-length'))>1500000)return json({},413)
 const {draft,version,publish}=await req.json()
 if(version!==(obj?.etag||''))return json({},409)
 if(!valid(draft)||!validTrips(draft,publish)||JSON.stringify(draft).length>480000)return json({},400)
 state.draft=draft;state.updated=new Date().toISOString()
 if(publish){state.live=draft;state.published=state.updated}
 const saved=await b.put('content-v1.json',JSON.stringify(state),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}})
 return saved?json({version:saved.etag,updated:state.updated}):json({},409)
 }
 return send(render(path==='/draft/'?state.draft:state.live))
}}
