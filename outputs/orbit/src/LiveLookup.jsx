import React,{useState,useEffect,useRef} from 'react'
import {Search,Plus,LoaderCircle,X,Upload,ArrowUpRight,Check,MapPin} from 'lucide-react'
import {motion as m} from 'framer-motion'
import {call,domain,searchSnapshots} from './compare.mjs'
import {clean,fold,uniqueTerms,observationFor,googleURL,manualSnapshot,sourceLabel} from './keywords.mjs'
import {SearchConsole} from './SearchConsole.jsx'

const local=['localhost','127.0.0.1'].includes(window.location.hostname)
const sources=[['live','Live search'],['manual','Manual import'],['console','Search Console']]
function Manual({query,settings,save,waiting,setWaiting}){
 const [text,edit]=useState(''),[error,problem]=useState(''),[preview,show]=useState('')
 const [context,setContext]=useState({...settings,location:'',device:matchMedia('(pointer: coarse)').matches?'mobile':'desktop'})
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview])
 async function recognize(e){
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  problem('');setWaiting(true)
  show(URL.createObjectURL(file))
  try{
   if(!local)throw Error('Read the preview and enter URLs below. Automatic text recognition runs on the local app.')
   const image=await createImageBitmap(file)
   const canvas=document.createElement('canvas')
   const scale=Math.min(1,3000/Math.max(image.width,image.height))
   canvas.width=image.width*scale;canvas.height=image.height*scale
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
   image.close()
   const blob=await new Promise(done=>canvas.toBlob(done,'image/png'))
   const r=await fetch('/api/screenshot',{method:'POST',body:blob,signal:AbortSignal.timeout(25000)})
   if(!r.ok)throw Error(await r.text())
   const {urls}=await r.json()
   if(!urls.length)throw Error('No URLs detected. Use the preview to enter them below.')
   edit(t=>[t,...urls].filter(Boolean).join('\n'))
  }catch(err){problem(err.message)}
  finally{setWaiting(false)}
 }
 function confirm(){
  try{save(manualSnapshot(query,text,context));edit('');show('');problem('')}
  catch(e){problem(e.message)}
 }
 return <div className="manualBox">
 <div className="keywordActions">
 <a className="button outline" href={googleURL(query,settings.language)} target="_blank" rel="noreferrer">Open Google <ArrowUpRight/></a>
 <label className="button outline"><Upload/>{waiting?'Reading image…':'Screenshot'}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={waiting} onChange={recognize}/></label>
 </div>
 <p>Google uses your browser’s location and device. Copy organic URLs in order, excluding ads, maps and AI answers. Include numbers for gaps.</p>
 {preview&&<><img src={preview} alt="Uploaded results for review"/><p>Check every URL and position. Replace shortened links with full addresses before confirming.</p></>}
 <textarea disabled={waiting} aria-label="Ordered Google result URLs" placeholder={'1. https://example.com/page\n2. https://another.com/course'} value={text} rows="4" onChange={e=>edit(e.target.value)}/>
 <div className="keywordActions">
 <input aria-label="Observed location" placeholder="Observed location (optional)" value={context.location} onChange={e=>setContext({...context,location:e.target.value})}/>
 <select aria-label="Observed device" value={context.device} onChange={e=>setContext({...context,device:e.target.value})}><option value="desktop">Desktop</option><option value="mobile">Mobile</option></select>
 <button type="button" className="outline" disabled={waiting} onClick={confirm}><Check/>Confirm order</button>
 </div>
 {error&&<p className="error" role="alert">{error}</p>}
 </div>
}

export function LiveLookup({options,patch,sites,addSite,waiting,setWaiting}){
 const {phrases,keyword,observations,settings}=options
 const [source,setSource]=useState(local?'live':'manual'),[active,select]=useState('')
 const [error,problem]=useState(''),[config,configure]=useState({}),[key,setKey]=useState('')
 const [provider,useProvider]=useState('serpapi'),[progress,status]=useState('')
 const input=useRef(),controller=useRef()
 useEffect(()=>{
  if(local)fetch('/api/search-options').then(r=>r.json()).then(configure).catch(()=>{})
  return ()=>controller.current?.abort()
 },[])
 const query=phrases.includes(active)?active:phrases[0]
 const snap=observationFor(observations,query)
 function update(values){problem('');patch(values)}
 function commit(more=[]){
  const next=uniqueTerms([...phrases,keyword,...more])
  update({phrases:next,keyword:''})
  if(next.length>phrases.length)select(next.at(-1))
  input.current?.focus()
  return next
 }
 function remove(q){
  update({phrases:phrases.filter(x=>x!==q),observations:observations.filter(s=>fold(s.query)!==fold(q))})
  input.current?.focus()
 }
 function store(results){
  const all=uniqueTerms([...phrases,keyword,...results.map(s=>s.query)])
  const next=[...results,...observations.filter(s=>!observationFor(results,s.query))]
  update({phrases:all,keyword:'',observations:next})
  select(all.find(v=>fold(v)===fold(results[0].query)))
 }
 async function upload(e){
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  setWaiting(true)
  try{
   const snaps=searchSnapshots(JSON.parse(await file.text()))
   store(snaps)
  }catch(err){problem('Choose a dated DataForSEO Google Organic Advanced JSON export. '+err.message)}
  finally{setWaiting(false)}
 }
 async function lookup(){
  const queries=commit()
  if(!queries.length){problem('Enter a keyword or phrase first.');return}
  const abort=new AbortController()
  controller.current=abort;setWaiting(true)
  const failures=[]
  let next=observations.slice()
  try{
   for(const [i,term] of queries.entries()){
    if(abort.signal.aborted)break
    status('Searching '+(i+1)+' of '+queries.length+' · '+term)
    try{
     const found=await call({mode:'rankings',provider,keyword:term,...settings,apiKey:provider==='serpapi'?key:''},abort.signal,()=>{})
     next=[found,...next.filter(s=>fold(s.query)!==fold(term))]
     patch({phrases:queries,keyword:'',observations:next})
     select(term)
    }catch(e){
     if(abort.signal.aborted)break
     failures.push(term+' · '+e.message)
     if(/key|quota|account/i.test(e.message))break
    }
   }
   if(failures.length)problem(failures.join(' / ')+' Earlier observations, if any, keep their original dates.')
  }finally{setWaiting(false);status('')}
 }
 function paste(e){
  const data=e.clipboardData.getData('text')
  if(!/[\r\n\t]/.test(data))return
  e.preventDefault()
  try{commit(data.split(/[\r\n\t]+/))}catch(err){problem(err.message)}
 }
 function press(e){
  if(e.nativeEvent.isComposing)return
  if(e.key==='Enter'){e.preventDefault();commit()}
  if(e.key==='Backspace'&&!keyword&&phrases.length){e.preventDefault();remove(phrases.at(-1))}
 }
 const known=host=>sites.some(v=>{try{return domain(v)===host}catch{return false}})
 const setSetting=(k,v)=>update({settings:{...settings,[k]:v}})
 const count=uniqueTerms([...phrases,keyword]).length
 const choices=observations.filter(s=>fold(s.query)===fold(query))
 return <div className="kw">
 <div className="kwLabel"><label htmlFor="phrases">Keywords or phrases</label><span>Press Enter after each phrase</span></div>
 <div className="tokens" onClick={e=>{if(e.target===e.currentTarget)input.current?.focus()}}>
 {phrases.map(q=><m.span key={q} className="token" data-selected={query===q} initial={{opacity:0,scale:.94}} animate={{opacity:1,scale:1}}>
 <button type="button" disabled={waiting} aria-pressed={query===q} onClick={()=>select(q)}>{observationFor(observations,q)&&<Check/>}{q}</button>
 <button type="button" disabled={waiting} aria-label={'Remove '+q} onClick={()=>remove(q)}><X/></button></m.span>)}
 <input id="phrases" ref={input} aria-label="Search phrase" disabled={waiting} maxLength="180" value={keyword} onPaste={paste} onKeyDown={press} onChange={e=>update({keyword:e.target.value})} placeholder={phrases.length?'Add another phrase…':'e.g. robotics classes for kids'} enterKeyHint="next"/>
 <button type="button" aria-label="Add phrase" className="icon" disabled={!clean(keyword)||waiting} onClick={()=>commit()}><Plus/></button>
 </div>
 <div className="kwSources" role="group" aria-label="Ranking source">{sources.filter(([id])=>local||id!=='live').map(([id,name])=><button type="button" key={id} disabled={waiting} aria-pressed={source===id} onClick={()=>{setSource(id);problem('')}}>{name}</button>)}</div>
 {source==='console'?<SearchConsole clientId={config.googleClientId||import.meta.env.VITE_GOOGLE_CLIENT_ID||''} phrases={phrases} add={q=>commit([q])}/>:<>
 {source==='live'&&<div className="searchSettings">
 <div className="kwFields">
 <label>Location <span><MapPin/><input disabled={waiting} aria-label="Google search location" placeholder="Auto · city or country" maxLength="100" value={settings.location} onChange={e=>setSetting('location',e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}}/></span></label>
 <label>Language<select aria-label="Search language" disabled={waiting} value={settings.language} onChange={e=>setSetting('language',e.target.value)}>
 {Object.entries({en:'English',hi:'Hindi',de:'German',es:'Spanish',fr:'French',pt:'Portuguese',ja:'Japanese'}).map(([v,name])=><option key={v} value={v}>{name}</option>)}</select></label>
 <label>Device<select aria-label="Search device" disabled={waiting} value={settings.device} onChange={e=>setSetting('device',e.target.value)}><option value="desktop">Desktop</option><option value="mobile">Mobile</option></select></label>
 </div>
 {config.dataforseo&&<select aria-label="Live provider" disabled={waiting} value={provider} onChange={e=>useProvider(e.target.value)}><option value="serpapi">SerpApi</option><option value="dataforseo">DataForSEO · paid</option></select>}
 {provider==='serpapi'&&!config.serpapi&&<div className="apiSetup">
 <input disabled={waiting} type="password" autoComplete="off" placeholder="SerpApi key · session only" aria-label="SerpApi key" value={key} onChange={e=>setKey(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}}/>
 <a href="https://serpapi.com/pricing" target="_blank" rel="noreferrer">Get a free key <ArrowUpRight/></a>
 </div>}
 <div className="kwSearch">
 {progress?<><span role="status"><LoaderCircle/>{progress}</span><button type="button" className="outline" onClick={()=>controller.current?.abort()}>Stop</button></>:<>
 <small>{provider==='serpapi'?'Auto uses the provider’s location. One SerpApi lookup per phrase.':'Choose a location. Each DataForSEO lookup is paid.'}</small>
 <button type="button" className="outline" onClick={lookup} disabled={waiting||!count||provider==='dataforseo'&&!clean(settings.location)||provider==='serpapi'&&!key.trim()&&!config.serpapi}><Search/>Search {count>1?'all '+count:'Google'}</button></>}
 </div></div>}
 {source==='manual'&&<>
 {query?<Manual key={query} query={query} settings={settings} save={s=>store([s])} waiting={waiting} setWaiting={setWaiting}/>:<p>Press Enter to add a phrase, then open Google and confirm the result order here.</p>}
 <label className="button importFile"><Upload/>Import results JSON<input disabled={waiting} type="file" accept=".json" onChange={upload}/></label>
 </>}
 </>}
 {error&&<p className="error" role="alert">{error}</p>}
 {snap&&<section className="observations">
 <div className="kwLabel"><b>{query}</b><button type="button" className="icon" aria-label="Clear results" disabled={waiting} onClick={()=>update({observations:observations.filter(s=>s!==snap)})}><X/></button></div>
 {choices.length>1&&<select aria-label="Choose imported observation" disabled={waiting} value="0" onChange={e=>{const pick=choices[Number(e.target.value)];update({observations:[pick,...observations.filter(s=>s!==pick)]})}}>{choices.map((s,i)=><option key={i} value={i}>{s.location} · {s.language} · {s.device} · {s.when}</option>)}</select>}
 <small>{sourceLabel(snap)} · {snap.location} · {snap.language} · {snap.device} · {snap.when}</small>
 <div className="organicList">{snap.rows.map((r,i)=><div key={i}><b>#{r.rank}</b><a href={r.url} target="_blank" rel="noreferrer">{r.domain}{r.path}</a>{known(r.domain)?<Check/>:<button type="button" disabled={waiting} onClick={()=>addSite(new URL(r.url).origin)} aria-label={'Add '+r.domain}><Plus/>Add</button>}</div>)}</div>
 </section>}
 <p>Compare sites uses saved positions for checked phrases. The other phrases use page relevance only.</p>
 </div>
}
