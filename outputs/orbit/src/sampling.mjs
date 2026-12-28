// Selection is local. The server receives the same small public URL batches as a full crawl.
const roles=[
 ['Pricing',/\b(pric(e|es|ing)|plans?|fees|tuition|cost)\b/],
 ['About',/\b(about|company|team|mission|who we are)\b/],
 ['Contact',/\b(contact|locations?|reach us)\b/],
 ['FAQ',/\b(faqs?|frequently asked questions)\b/],
 ['Proof',/\b(case stud(y|ies)|testimonials?|reviews?|success stories)\b/],
 ['Article',/\b(blogs?|news|articles?|resources?|guides?|posts?|insights?)\b/],
 ['Offering',/\b(products?|services?|courses?|classes|programs?|workshops?|solutions?|training|lessons?|camps?|academ(y|ies))\b/],
 ['Support',/\b(docs?|help|support|tutorials?)\b/]
]
const generic=new Set('a an and are at as be by for from in is of on or the to your our us with home index html php www com org blog blogs articles article page pages how what why'.split(' '))
const normalize=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const words=s=>[...new Set(normalize(s).split(' ').filter(x=>x&&!generic.has(x)))]
const overlap=(a,b)=>a.filter(x=>b.includes(x))
const plain=path=>{try{return decodeURIComponent(path)}catch{return path}}
const unhelpful=/\b(privacy|cookies?|terms|legal|login|signin|register|tags?|archives?|author|category|pagination|wp content|wp json|api|feed|cart)\b|\bpage \d+\b/
function role(path,title=''){
 if(path==='/')return 'Homepage'
 for(const source of [plain(path),title]){
  const text=normalize(source)
  const found=roles.find(([,re])=>re.test(text))
  if(found)return found[0]
 }
 return 'Other'
}
function describe(page){
 const heading=page.results.heading?.[1]?.replace(/^\d+ H1 · /,'')||''
 const text=[plain(page.path),page.title,heading].join(' ')
 return {role:role(page.path,page.title),tokens:words(text),text:normalize(text)}
}
export function matchPages(owner,peer){
 const candidates=[]
 for(const a of owner.units)for(const b of peer.units){
  if(!a.match||!b.match||a.match.role!==b.match.role)continue
  const kind=a.match.role
  const shared=overlap(a.match.tokens,b.match.tokens).filter(t=>!roles.some(([,re])=>re.test(t)))
  if(!shared.length&&['Other','Article','Offering','Proof','Support'].includes(kind))continue
  const why=[kind,...shared.slice(0,4)].join(' · ')
  candidates.push({a,b,why,score:shared.length/Math.max(1,a.match.tokens.length+b.match.tokens.length)})
 }
 const used=new Set()
 return candidates.sort((a,b)=>b.score-a.score).filter(({a,b})=>{
  if(used.has(a)||used.has(b))return false
  used.add(a);used.add(b);return true
 })
}

export function sampler({scope,size,keyword='',ranks=[],reference=[]}){
 const query=normalize(keyword),terms=words(keyword)
 const smart=scope==='smart'
 const budget=smart?([15,20,30].includes(size)?size:20):15
 const types=new Set(reference.map(x=>x.match?.role))
 const topics=new Set(reference.flatMap(x=>x.match?.tokens||[]))
 const ranked=new Map()
 for(const r of ranks){
  if(!r.variant&&!ranked.has(r.path))ranked.set(r.path,r.rank)
  if(ranked.size===5)break
 }
 const cache=new Map()
 function priority(path){
  if(cache.has(path))return cache.get(path)
  const text=plain(path),tokens=words(text),kind=role(path)
  const hit=overlap(terms,tokens).length
  const relevance=smart?Math.min(4,tokens.filter(t=>topics.has(t)).length)*25+(types.has(kind)?12:0):
   hit*100+(query&&normalize(text).includes(query)?100:0)
  const importance=kind==='Offering'?32:kind==='Other'?12:kind==='Article'?8:25
  const info={kind,score:relevance+importance-Math.min(15,text.length/6),skip:unhelpful.test(normalize(text))}
  cache.set(path,info)
  return info
 }
 return {
  budget,mapBudget:6,ranked:[...ranked.keys()],
  select(pages,pos,items){
   const counts=new Map()
   const inc=k=>counts.set(k,(counts.get(k)||0)+1)
   for(const u of items)inc(priority(u.path).kind)
   const redirects=new Set(items.filter(x=>x.redirect).map(x=>new URL(x.redirect).pathname))
   const chosen=[]
   const pending=pages.slice(pos)
   while(chosen.length<Math.min(budget-pos,8)&&pending.length){
    let best=-Infinity,index=-1
    for(const [i,path] of pending.entries()){
     const {kind,skip,score}=priority(path)
     if(skip&&!redirects.has(path))continue
     const cost=smart?(counts.get(kind)||0)*(kind==='Offering'||kind==='Other'?6:15):0
     const value=redirects.has(path)?10000:score-cost
     if(value>best){best=value;index=i}
    }
    if(index<0)break
    const [path]=pending.splice(index,1)
    inc(priority(path).kind);chosen.push(path)
   }
   return chosen
  },
  finish(items){
   const pages=items.filter(x=>x.results)
   for(const p of pages){
    const {role,tokens,text}=describe(p)
    const hits=overlap(terms,tokens)
    const rank=ranked.get(p.path)
    const phrase=query&&(' '+text+' ').includes(' '+query+' ')
    const reason=smart?role:rank?'Observed organic result #'+rank:phrase?'Exact phrase':hits.length?'Matched '+hits.join(', '):''
    p.match={role,tokens,reason,score:rank?10000-rank:hits.length*10+(phrase?20:0)}
   }
   if(smart)return items
   const matches=pages.filter(p=>ranked.size?ranked.has(p.path):p.match.reason)
    .sort((a,b)=>b.match.score-a.match.score).slice(0,5)
   if(!matches.length&&pages.length)throw Error(ranked.size?'No exact ranking URL returned readable HTML.':'No keyword match in sampled URLs, titles or H1 headings. Add a relevant page URL.')
   return matches
  }
 }
}
