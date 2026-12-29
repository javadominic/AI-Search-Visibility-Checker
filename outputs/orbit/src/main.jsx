import {RunStatus} from './RunStatus'
import React,{useState as state,useEffect as effect,useRef as ref} from 'react'
import {createRoot} from 'react-dom/client'
import {motion as m,AnimatePresence,MotionConfig} from 'framer-motion'
import {ArrowUpRight,ArrowRight,ArrowLeft,ChevronDown,ChevronRight,Globe,Link2,Github,SlidersHorizontal,History,ScanLine,BookOpen,Columns2,Moon,Sun,Terminal,Ellipsis,X,Check,Download,Copy,RefreshCw,Trash2,FileText,Search,Info,CheckCircle2,LoaderCircle,Code2,Clock3,Printer,ExternalLink,AlertCircle,Filter,CheckCheck} from 'lucide-react'
import '@fontsource-variable/inter/wght.css'
import './style.css'
import {Finding,ReportLayout} from './Guidance.jsx'
import {CompareOptions,defaults} from './CompareOptions'
import {WebsiteInputs,row} from './WebsiteInputs'
import {SlopPanel} from './SlopPanel.jsx'
import {textReport} from './slop.mjs'
import {collect,draftSites,domain,targets} from './compare.mjs'
import {Comparison,Coverage} from './Comparison'
import Sculpture from './Sculpture'
import register from './register.json'
import rules from './rules.json'
const areas=['SEO','AEO','GEO'],names={SEO:'Search engine optimization',AEO:'Answer engine optimization',GEO:'Generative engine optimization',SLOP:'AI-slop risk'}
const title=r=>r.mode==='text'?'Pasted text':r.competitors?.length?new URL(r.input.target).hostname.replace(/^www\./,'')+' + '+r.competitors.length:r.mode==='github'?new URL(r.input.target).pathname.slice(1).replace('/tree/',' / '):new URL(r.input.target).hostname.replace(/^www\./,'')+(new URL(r.input.target).pathname==='/'?'':new URL(r.input.target).pathname)
const fmt=d=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const shift={initial:{opacity:0,y:7},animate:{opacity:1,y:0},exit:{opacity:0,y:-5},transition:{duration:.22}}
function stored(key,fallback){
 const [v,set]=state(()=>{try{return JSON.parse(localStorage.getItem('orb-'+key))??fallback}catch{return fallback}})
 effect(()=>{try{localStorage.setItem('orb-'+key,JSON.stringify(v))}catch{window.dispatchEvent(new Event('storage-error'))}},[v])
 return [v,set]
}
function Code({value}){
 const [copied,set]=state(false)
 return <div className="code"><code>{value}</code><button title="Copy" aria-label="Copy command" onClick={async()=>{await navigator.clipboard.writeText(value);set(true);setTimeout(()=>set(false),1800)}}>{copied?<Check/>:<Copy/>}</button></div>
}
function Install(){
 const [folder,choose]=state('.agents/skills')
 const loc=folder+'/search-visibility'
 return <><h2>Install the IDE skill</h2><p>Audit source code, a build or a live URL. Get page-specific fixes, verification steps and a content plan without a ranking API key.</p>
 <div className="skillLinks"><a className="primary button" download href="/search-visibility.zip"><Download/>Download skill<span>ZIP</span></a>
 <a className="button outline" target="_blank" rel="noreferrer" href="https://github.com/javadominic/AI-Search-Visibility-Checker"><Github/>GitHub <ArrowUpRight/></a></div>
 <h3>1. Choose a project skills folder</h3>
 <select value={folder} onChange={e=>choose(e.target.value)}><option value=".agents/skills">Codex / Agent Skills</option><option value=".claude/skills">Claude Code</option><option value=".github/skills">GitHub Copilot</option><option value=".cursor/skills">Cursor</option></select>
 <p>Unzip the folder in your project so the skill file is at <b>{loc}/SKILL.md</b>. For other editors, open SKILL.md as instructions and use the CLI below.</p>
 <h3>2. Install dependencies</h3><p>Use Node 22.19+ in the project root. Live browser checks also need Chrome.</p>
 <Code value={'npm ci --prefix '+loc+' --ignore-scripts --no-audit --no-fund'}/>
 <h3>3. Check the local source</h3><Code value={'node '+loc+'/scripts/source.mjs . > arviq-source.json'}/>
 <h3>4. Review a live site</h3><p>Replace the example URL. Choose a fresh output folder for each audit. Open report.md and content-plan.md together.</p>
 <Code value={'node '+loc+'/scripts/audit.mjs https://example.org/ --out ./visibility-baseline'}/>
 <p>To update, replace the existing skill files with the new ZIP and repeat dependency setup. Reload your editor and ask your agent to run this review.</p>
 <Code value="Use the search-visibility skill to audit this project. Trace findings to source, show fixes and pass conditions, and propose a page-by-page content plan. Verify the built output."/>
 <p>For private repositories, work locally. Review generated files before sharing them.</p></>
}
function Modal({children,close}){
 const d=ref()
 effect(()=>{d.current.showModal();const before=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=before}},[])
 return <dialog ref={d} onCancel={close} onClick={e=>{if(e.target===d.current)close()}}><div className="modal"><button className="close icon" aria-label="Close" onClick={close}><X/></button>{children}</div></dialog>
}
function Score({score,big=false}){
 if(score==null)return <span className="muted">—</span>
 const color=score>=80?'#1eae78':score>=60?'#f4a323':'#f36b50'
 return <div className={'score '+(big?'big':'')}><svg viewBox="0 0 32 32" style={{color}} aria-hidden="true"><circle cx="16" cy="16" r="13" opacity=".16"/><m.circle cx="16" cy="16" r="13" initial={{pathLength:0}} animate={{pathLength:score/100}} transition={{duration:.7,ease:'easeOut'}}/></svg>{score}</div>
}
function Badge({r}){
 return <span className="source">{r.input.compare?<><Columns2/>Compare</>:r.mode==='live'?<><Globe/>Live URL</>:(r.mode==='slop'||r.mode==='text')?<><Search/>SLOP check</>:<><Github/>GitHub</>}</span>
}
function Identity({r}){
 const name=title(r)
 return <span className="identity">{name==='gdgnoida.com'?<svg viewBox="0 0 36 36" className="logo" fill="none" strokeWidth="6.3" strokeLinecap="round"><path d="M5 18l9-6" stroke="#e94739"/><path d="M5 18l9 6" stroke="#4285f4"/><path d="M31 18l-9 6" stroke="#fbbc04"/><path d="M31 18l-9-6" stroke="#0caa64"/></svg>:name==='arviqdigitalsolution.live'?<span className="logo arviq"><svg viewBox="0 0 30 30"><path fill="white" d="M3 24 14 5h3l11 19h-6l-7-12-4 7h5l3 5z"/></svg></span>:name.startsWith('vercel/')?<span className="logo vercel">▲</span>:<span className="logo generic">{name.slice(0,1).toUpperCase()}</span>}<b>{name}</b></span>
}
function ResultsList({list,open,action,history}){
 const [menu,setMenu]=state(null)
 effect(()=>{const fn=()=>setMenu(null);window.addEventListener('click',fn);window.addEventListener('keydown',fn);return()=>{window.removeEventListener('click',fn);window.removeEventListener('keydown',fn)}},[])
 return <div className="audit-list">
 <div className="grid head"><span>Project</span><span>Source</span>{areas.map(a=><button key={a} onClick={()=>action('scores')} title={names[a]+' · how scoring works'}>{a}<Info/></button>)}<span>Audited</span><i/></div>
 {list.map((r,i)=><div key={r.id} className="grid entry" onClick={()=>open(r)}>
 <button title={title(r)} className="open"><Identity r={r}/></button><div><Badge r={r}/></div>
 {areas.map(a=><div className="metric" key={a}><small>{a}</small><Score score={r.scores[a]}/></div>)}
 <div className="date">{fmt(r.date)}{history&&<small>{r.sample?'Example audit':new Date(r.date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small>}</div>
 <div className="more"><button className="icon" aria-label={'Actions for '+title(r)} onClick={e=>{e.stopPropagation();setMenu(menu===r.id?null:r.id)}}><Ellipsis/></button>
 {menu===r.id&&<m.div {...shift} className={'menu '+(i>1?'up':'')} onClick={e=>{e.stopPropagation();setMenu(null)}}>
 {[[FileText,'View report'],[RefreshCw,'Run again'],[Download,'Export JSON'],[Trash2,'Remove']].map(([I,label])=><button key={label} onClick={()=>action(label,r)}><I/>{label}</button>)}
 </m.div>}</div></div>)}
 {!list.length&&<div className="empty">No audits here yet.</div>}</div>
}
function Library({install}){
 const [q,setQ]=state(''),[type,setType]=state('automated')
 const items=(type==='automated'?rules.map(r=>[r.group,r.title,r.fix+' '+r.verify]):register).filter(arr=>arr.join(' ').toLowerCase().includes(q.toLowerCase()))
 return <section className="page"><h1>Check library</h1><p className="sub">Explore the automated checks and the full review checklist included in the <button className="txtlink" onClick={install}>IDE skill</button>.</p>
 <div className="tools"><div className="segments">{['automated','skill'].map(t=><button key={t} className={type===t?'selected':''} onClick={()=>setType(t)}>{t==='skill'?'Skill checklist · '+register.length:'Web checks · '+rules.length}</button>)}</div><SearchBox value={q} change={setQ} label="Find a check"/></div>
 <p className="hint">{type==='automated'?'The web app runs applicable checks for the selected source and scope. Repository checks look for source patterns.':'The IDE agent uses this register to guide deeper review. Some checks require access to owner data or manual assessment.'}</p>
 <div className="panel">{items.map(([k,t,d])=><details key={k+t}><summary><span className="tag">{k}</span>{t}<ChevronDown/></summary><p>{d}</p></details>)}{!items.length&&<div className="empty">No matching checks.</div>}</div></section>
}
function SearchBox({value,change,label}){
 return <label className="search"><Search/><input aria-label={label} placeholder={label} value={value} onChange={e=>change(e.target.value)}/></label>
}
function HistoryView({list,open,action}){
 const [q,set]=state(''),[filter,choose]=state('all')
 return <section className="page"><h1>Audit history</h1><p className="sub">Reports are private to this browser and stored locally.</p>
 <div className="tools"><SearchBox value={q} change={set} label="Search projects"/><select value={filter} onChange={e=>choose(e.target.value)}><option value="all">All sources</option><option value="live">Live URL</option><option value="compare">Compare sites</option><option value="github">GitHub</option><option value="slop">SLOP check</option></select></div>
 <ResultsList list={list.filter(r=>title(r).toLowerCase().includes(q.toLowerCase())&&(filter==='all'||((r.mode==='slop'||r.mode==='text')?'slop':r.input.compare?'compare':r.mode)===filter))} open={open} action={action} history/></section>
}
function SlopCheck({url,changeUrl,text,changeText,run,busy,err,error,field,list,open,action}){
 const [mode,setMode]=state('url'),recent=list.filter(r=>r.mode==='slop'||r.mode==='text').slice(0,6)
 const canRun=mode==='url'?url.trim().length>0:text.trim().length>=40
 return <section className="page"><h1>SLOP check<span>.</span></h1>
 <p className="sub">Score AI-slop risk, generic UI patterns and hidden characters. Check one page, or paste your own copy.</p>
 <div className="modeLine"><div className="segments" role="group" aria-label="SLOP input type">
 {[['url',Globe,'Check URL'],['text',FileText,'Paste text']].map(([k,I,v])=><button type="button" disabled={busy} aria-pressed={mode===k} key={k} className={mode===k?'selected':''} onClick={()=>setMode(k)}>{mode===k&&<m.span layoutId="slopmode" transition={{type:'spring',stiffness:420,damping:35}}/>}<I/>{v}</button>)}</div>
 </div>
 <form onSubmit={e=>{e.preventDefault();if(busy||!canRun)return;mode==='url'?run({mode:'slop',target:url,groups:['SLOP'],limit:'all'}):run({mode:'text',target:text})}}>
 {mode==='url'?
 <div className="siteInputs"><div className={'url mainUrl '+(err?'invalid':'')}>
 <Globe/>
 <input aria-label="Page URL" inputMode="url" ref={field} placeholder="https://example.com/pricing" value={url} spellCheck={false} autoComplete="off" autoCapitalize="off" disabled={busy} onChange={e=>{changeUrl(e.target.value);error('')}}/>
 <button type="submit" className="primary" disabled={busy||!canRun}>{busy&&<LoaderCircle/>}Check page <ArrowRight/></button>
 </div></div>:
 <div className="siteInputs"><div className="url mainUrl">
 <FileText/>
 <textarea aria-label="Text to check" ref={field} rows={4} placeholder="Paste an article, ad, or marketing copy…" value={text} disabled={busy} onChange={e=>{changeText(e.target.value);error('')}} style={{width:'100%',resize:'vertical',minHeight:64,fontFamily:'inherit',fontSize:14,border:'none',outline:'none',background:'transparent',color:'var(--ink)',padding:'14px'}}/>
 <button type="submit" className="primary" disabled={busy||!canRun}>{busy&&<LoaderCircle/>}Check text <ArrowRight/></button>
 </div>
 {text.trim().length>0&&text.trim().length<40&&<p className="hint">Paste at least 40 characters for a meaningful score.</p>}
 {text.trim().length>=40&&<p className="hint">{text.trim().split(/\s+/).length} words · analyzed locally, no network</p>}>
 </div>}
 {err&&<div className="error" role="alert"><AlertCircle/>{err}</div>}
 {busy&&<div className="progress" role="status"><LoaderCircle/>{busy}</div>}
 <p className="hint">{mode==='url'?'The public HTML document is read once and analyzed. Nothing is sent to a third party and no other pages are touched.':'Analyzed in this browser only. No crawl, no network request, nothing is sent or stored.'}</p>
 </form>
 {recent.length>0&&<section className="wrap recent"><div className="section-title"><h2>Recent SLOP checks</h2></div>
 <ResultsList list={recent} open={open} action={action} history/></section>}
 </section>
}
function ScoreInfo(){
 return <><h2>How scoring works</h2><p>Each area shows the percentage of evaluated signals that passed, rounded to a whole number. For example, 8 passing observations out of 10 gives 80. Unevaluated areas show a dash.</p>
 {areas.map(k=><div key={k}><h3>{k} · {names[k]}</h3><p>{rules.filter(r=>r.group===k).map(r=>r.title).join(' · ')}</p></div>)}
 <p>Live audits count observations across discovered HTML pages. Repository scores reflect matching patterns anywhere in sampled source. Compare the same mode, paths and settings. Some signals, such as article dates, may be irrelevant to a given page.</p>
 <p>These diagnostic scores cannot determine rankings, real AI answers or citations. Inspect the evidence before changing your site.</p></>
}
function Report({report,action,back,previous,update}){
 const [idx,select]=state(0)
 const all=[report,...(report.otherPhrases||[])]
 const active=all[idx]
 const hosts=report.input.phrases?.length>1?targets(report.input.target,report.input.others).map(s=>domain(s.target)):[]
 return <>
 {report.input.phrases?.length>1&&<section className="queryReports">
 <button className="back" onClick={back}><ArrowLeft/> Back to audits</button>
 <h2>Keyword results</h2>
 <p>Choose a phrase for its ranking evidence, page comparisons and fixes. Print saves the selected view. JSON includes all phrases.</p>
 <div className="matrix queryMatrix"><table><thead><tr><th>Phrase</th><th>Search context</th>{hosts.map(host=><th key={host}>{host}</th>)}</tr></thead>
 <tbody>{all.map((r,j)=>{
  const snap=r.snapshots?.[0]
  return <tr key={r.input.keyword} className={j===idx?'current':''}>
  <td><button aria-pressed={j===idx} onClick={()=>select(j)}>{r.input.keyword}</button></td>
  <td>{snap?snap.location+' · '+snap.language+' · '+snap.device:'Relevance only'}</td>
  {hosts.map(host=>{
   const match=snap?.rows.find(row=>row.domain===host)
   return <td key={host}>{match?<a href={match.url} target="_blank" rel="noreferrer">#{match.rank}</a>:snap?'Not observed':'—'}</td>
  })}</tr>
 })}</tbody></table></div>
 {report.missedPhrases?.map(m=><p key={m.keyword}><b>{m.keyword}</b> · {m.reason}</p>)}
 </section>}
 <ReportBody key={active.id} report={active} action={(name,r)=>action(name,['Run again','Export JSON'].includes(name)?report:r)} back={back} previous={idx||all.length>1?null:previous} update={update} multi={report.input.phrases?.length>1}/>
 </>
}
const noPeers=[]
function ReportBody({report:root,action,back,previous,update,multi}){
 const [selected,choose]=state(0)
 const [tab,setTab]=state('Findings')
 function showPanel(panel){
  setTab(panel)
  requestAnimationFrame(()=>document.getElementById('report-tabs')?.scrollIntoView({block:'start'}))
 }
 const r=selected?root.competitors[selected-1]:root
 return <section className="page report">
 {!multi&&<button className="back" onClick={back}><ArrowLeft/> Back to audits</button>}
 <div className="section-title"><h2>{root.input.compare?'Compare websites':<Identity r={root}/>}</h2><div className="actions"><button className="outline" onClick={()=>window.print()}><Printer/>Print / PDF</button><button className="outline" onClick={()=>action('Export JSON',root)}><Download/>JSON</button><button className="primary" onClick={()=>action('Run again',root)}><RefreshCw/>Re-audit</button></div></div>
 {root.input.compare&&<><Comparison report={root} selected={selected} choose={i=>{choose(i);setTab('Findings')}} showPanel={showPanel} update={update}/><h2 className="siteLabel">{new URL(r.input.target).hostname}</h2></>}
 {r.unavailable?<p className="notice">Could not measure this site. {r.unavailable}</p>:<SiteReport key={selected} tab={tab} setTab={setTab} r={r} peers={selected?noPeers:root.competitors||noPeers} action={action} previous={selected?null:previous}/>}
 </section>
}
function SiteReport({r,action,previous,peers,tab,setTab}){
 const isSlopMode=r.mode==='text'||r.mode==='slop'
 const repAreas=isSlopMode?['SLOP']:areas
 const [group,setGroup]=state(isSlopMode?'SLOP':'All'),[marked,setMarked]=stored('marks-'+r.id,[])
 const [expanded,setExpanded]=state([])
 const showSlop=group==='SLOP'||isSlopMode
 const source=r.mode==='github',units=source?'files':'pages'
 const checks=r.checks.filter(x=>group==='All'||x.group===group)
 const changes=checks.filter(x=>x.misses.length)
 const multiple=changes.filter(x=>x.misses.length>1).map(x=>x.key)
 const showingAll=multiple.every(k=>expanded.includes(k))
 function setPages(keys,open){
  setExpanded(old=>open?[...new Set([...old,...keys])]:old.filter(k=>!keys.includes(k)))
 }
 const filtered=checks.filter(x=>tab==='Passed'?!x.misses.length:x.misses.length).sort((a,b)=>Number(b.priority==='High')-Number(a.priority==='High'))
 const times=r.units.map(x=>x.ms).filter(Number.isFinite)
 return <>
 <div className="meta"><Badge r={r}/>{r.sample?'Saved example · ':''}{fmt(r.date)} · {r.units.length} {units} reviewed · {r.checks.length} checks <button onClick={()=>action('scores')} className="txtlink">Scoring guide</button></div>
 <div className="scores">{repAreas.map(g=><button key={g} className={'summary '+(group===g?'chosen':'')} onClick={()=>{setGroup(group===g?'All':g);if(tab!=='Passed')setTab('Findings')}}>
 <Score score={r.scores[g]} big/><div><b>{g}</b><small>{names[g]}</small></div>
 </button>)}</div>
 {previous&&<div className="notice">Previous sample · {fmt(previous.date)} · {previous.units.length} {units} · {repAreas.map(k=>k+' '+(previous.scores[k]??'—')).join(' / ')}. Confirm the same paths were checked before treating a change as a fix.</div>}
 {r.lab&&<p className="hint">Saved Lighthouse medians · {r.lab.map(l=>l.device+' LCP '+(l.LCPms/1000).toFixed(2)+' s').join(' · ')} · 3 runs per device</p>}
 {times.length>0&&<p className="hint">First page · {r.units[0].ms} ms to response headers · {Math.round(r.units[0].bytes/1024)} KB HTML {r.attempted>r.units.length?' · '+r.attempted+' URLs attempted':''}</p>}
 <Coverage site={r}/>
 {showSlop&&<SlopPanel report={r}/>}
 {r.limits.length>0&&<div className="scanLimits">
 {source?<p>{r.limits.at(-1)}</p>:<details><summary>Scan scope and limitations <ChevronDown/></summary><p>{r.limits[0]}</p></details>}
 {(source?r.limits.slice(0,-1):r.limits.slice(1)).map((l,i)=><p key={i}>{l}</p>)}
 </div>}
 <ReportLayout site={r} peers={peers} tab={tab} setTab={setTab} group={group} setGroup={setGroup} areas={repAreas} findings={changes.length} passed={checks.length-changes.length}
  pageToggle={multiple.length>0&&{all:showingAll,toggle:()=>setPages(multiple,!showingAll)}}>
 <div className={tab==='Passed'||tab==='Inventory'?'panel':'findingList'}>
 {tab==='Inventory'?r.units.map(u=><div className="unit" key={u.path}><b>{u.path}{u.title&&<small>{u.title}</small>}</b><span>{u.status?'HTTP '+u.status+' · '+u.ms+' ms':source?'Source':'HTML'}</span></div>):
 filtered.map(x=>x.misses.length?<Finding key={x.key} check={x} source={source} open={expanded.includes(x.key)} expand={open=>setPages([x.key],open)} marked={marked.includes(x.key)} toggle={()=>setMarked(marked.includes(x.key)?marked.filter(k=>k!==x.key):[...marked,x.key])}/>:<details className="issue" key={x.key}><summary><span className={'tag '+x.priority}>{x.priority}</span><span className="detailname">{x.title}<small>{x.group} · {x.seen} passing</small></span>{marked.includes(x.key)&&<CheckCircle2 className="done"/>}<ChevronDown/></summary>
 <div className="evidence"><h4>Passing examples</h4>{x.hits.map(([path,info])=><div className="observed" key={path}><b>{path}</b> {info}</div>)}
 <h4>How to verify</h4>{x.verify}
 <label><input type="checkbox" checked={marked.includes(x.key)} onChange={()=>setMarked(marked.includes(x.key)?marked.filter(k=>k!==x.key):[...marked,x.key])}/>Mark as reviewed</label></div></details>)}
 {!filtered.length&&tab!=='Inventory'&&<div className="empty">No {tab==='Passed'?'passed checks':'findings'} for this selection.</div>}
 </div></ReportLayout></>
}
function IntroLoader({done}){
 effect(()=>{const t=setTimeout(done,1500);return()=>clearTimeout(t)},[])
 return <m.div className="intro-loader" aria-hidden="true" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,scale:1.06}} transition={{duration:.45,ease:[.22,1,.36,1]}}>
  <div className="intro-stack">
   <m.svg className="intro-mark" viewBox="0 0 40 40" initial={{rotate:-35,scale:.86,opacity:0}} animate={{rotate:0,scale:1,opacity:1}} transition={{duration:.75,ease:[.22,1,.36,1]}}>
    <g fill="none" stroke="#ff5c28" strokeWidth="3.4" strokeLinecap="round" transform="rotate(-42 20 20)">
     {[17.7,14,9].map((ry,i)=><m.ellipse key={ry} cx="20" cy="20" rx="18" ry={ry} initial={{pathLength:0,opacity:.25}} animate={{pathLength:1,opacity:1}} transition={{duration:.55,delay:.1+i*.14,ease:[.22,1,.36,1]}}/>)}
    </g>
   </m.svg>
   <m.div className="intro-title" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.45,delay:.38,ease:[.22,1,.36,1]}}>AI Search Visibility Checker <span className="brand-sub">| Arviq</span></m.div>
  </div>
 </m.div>
}
function App(){
 const [intro,setIntro]=state(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [page,go]=state('New audit'),[modal,show]=state(''),[pending,prompt]=state(),[dark,toggle]=stored('dark',false)
 const [draft]=state(()=>draftSites(window.location.hash))
 const [source,setSource]=state(()=>draft.length>1||['#compare','#keyword'].includes(location.hash)?'compare':location.hash==='#github'?'github':'live')
 const compare=source==='compare',mode=compare?'live':source
 const [values,edit]=state({live:draft[0]||'',github:'',slop:'',slopText:''}),[limit,setLimit]=state(10),[groups,setGroups]=state(areas)
 const [rows,setRows]=state(()=>draft.length>1?draft.slice(1).map(row):[row('')]),[extra,setExtra]=state('')
 const [waiting,setWaiting]=state(false)
 const [options,setOptions]=state(()=>location.hash==='#keyword'?{...defaults,scope:'keyword'}:defaults)
 const others=rows.map(r=>r.value.trim()).filter(Boolean).join('\n')
 const [history,save]=stored('history',[]),[hidden,hide]=stored('hidden',[]),[report,setReport]=state(null)
 const [busy,status]=state(null),[err,error]=state(''),[filter,settings]=state(false),[warning,warn]=state('')
 const controller=ref(null),field=ref(),config=ref()
 const list=history
 effect(()=>{document.documentElement.dataset.mode=dark?'dark':'light'},[dark])
 effect(()=>{
  const outside=e=>{if(!config.current?.contains(e.target))settings(false)}
  const esc=e=>{if(e.key==='Escape')settings(false)}
  const problem=()=>warn('Browser storage is full. Export important reports before leaving.')
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',esc);window.addEventListener('storage-error',problem)
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc);window.removeEventListener('storage-error',problem)}
 },[])
 function switchMode(key,route=true){
  if(busy||waiting)return
  setSource(key);error('');settings(false)
  if(route&&source!==key)window.history.pushState(null,'',key==='live'?location.pathname+location.search:'#'+key)
 }
 effect(()=>{
  function restore(){
   if(busy||waiting)return
   const draft=draftSites(location.hash)
   if(location.hash==='#keyword')setOptions(v=>({...v,scope:'keyword'}))
   if(draft.length){edit(v=>({...v,live:draft[0]}));setRows(draft.length>1?draft.slice(1).map(row):[row('')])}
   switchMode(draft.length>1||['#compare','#keyword'].includes(location.hash)?'compare':location.hash==='#github'?'github':'live',false)
   setReport(null);go('New audit')
  }
  window.addEventListener('popstate',restore)
  return ()=>window.removeEventListener('popstate',restore)
 },[busy,waiting])
 function navigate(t){if(waiting||busy&&t!=='New audit')return;go(t);setReport(null);settings(false);window.scrollTo(0,0)}
 function open(r){if(busy||waiting)return;setReport(r);window.scrollTo(0,0)}
 async function run(input){
  if(input.mode==='text'){
   if(input.target.trim().length<40){error('Paste at least 40 characters of text.');field.current?.focus();return}
   go('SLOP check');settings(false);error('')
   const result=textReport(input.target);result.id=crypto.randomUUID()
   save(prev=>[result,...prev].slice(0,40));setReport(result);window.scrollTo(0,0);return
  }
  if(!input.target.trim()){error(input.mode==='slop'?'Enter the page URL to check.':'Enter a public website URL.');field.current?.focus();return}
  if(input.mode==='slop'){
   try{new URL(input.target.includes('://')?input.target:'https://'+input.target)}catch{error('Enter a valid page URL.');return}
   settings(false);error('');go('SLOP check')
  }else{navigate('New audit');settings(false);error('')}
  const abort=new AbortController();controller.current=abort
  status({message:'Starting the audit'})
  try{
   const result=await collect(input,abort.signal,status)
   for(const group of [result,...(result.otherPhrases||[])]){
    group.id=crypto.randomUUID()
    for(const peer of group.competitors||[])peer.id=crypto.randomUUID()
   }
   save(prev=>[result,...prev].slice(0,40));setReport(result);window.scrollTo(0,0)
  }catch(e){if(!abort.signal.aborted)error(e.message==='Failed to fetch'?'Unable to connect to the audit server. Check your local server.':e.message)}
  finally{status(null)}
 }
 function action(a,r){
  if(a==='View report')open(r)
  if(a==='scores')show('scores')
  if(a==='Run again'&&!busy){const i=r.input
   if(i.mode==='slop'||i.mode==='text'){const key=i.mode==='text'?'slopText':'slop';edit({...values,[key]:i.target});setGroups(['SLOP']);run(i);return}
   setOptions({...defaults,scope:i.scope||'full',size:i.size||20,seconds:i.seconds||0,phrases:i.phrases||(i.keyword?[i.keyword]:[]),observations:i.observations||(i.snapshot?[i.snapshot]:[]),settings:i.settings||defaults.settings});switchMode(i.compare?'compare':i.mode);edit({...values,[i.mode]:i.target});setLimit(i.mode==='github'?i.limit:10);setRows(i.compare?(i.others||'').split(/[\s,]+/).filter(Boolean).map(row):[row('')]);setExtra(i.extra||'');setGroups(i.groups);run({...i,scope:i.scope||'full'})}
  if(a==='Remove'){prompt(r);show('remove')}
  if(a==='Export JSON'){
   const el=document.createElement('a');el.download='arviq-visibility-'+title(r).replace(/[^a-z0-9.-]/gi,'-')+'.json'
   el.href=URL.createObjectURL(new Blob([JSON.stringify({...r,reviewed:JSON.parse(localStorage.getItem('orb-marks-'+r.id)||'[]')},null,2)],{type:'application/json'}))
   el.click();setTimeout(()=>URL.revokeObjectURL(el.href),3000)
  }
 }
 const active=report?'History':page
 return <MotionConfig reducedMotion="user">
 <AnimatePresence>{intro&&<IntroLoader done={()=>setIntro(false)}/>}</AnimatePresence>
 <div className="app">
 <header><div className="wrap bar">
 <button className="brand" onClick={()=>navigate('New audit')}><img src="/mark.svg" alt=""/><span>AI Search Visibility Checker <small className="brand-sub">| Arviq</small></span></button>
 <nav>{[[ScanLine,'New audit'],[Search,'SLOP check'],[History,'History'],[BookOpen,'Check library']].map(([Icon,t])=><button key={t} className={active===t?'active':''} onClick={()=>navigate(t)} disabled={!!busy}><Icon/>{t}{active===t&&<m.i layoutId="navline"/>}</button>)}</nav>
 <div className="right"><button className="icon" aria-label="Toggle color theme" onClick={()=>toggle(!dark)}>{dark?<Sun/>:<Moon/>}</button><button className="outline install" onClick={()=>show('install')}><Terminal/> Install skill <ArrowUpRight/></button></div>
 </div></header>
 {warning&&<div className="notice wrap">{warning}</div>}
 <main>
 <AnimatePresence mode="wait" initial={false}>
 {report?<m.div className="wrap" key={report.id} {...shift}><Report report={report} update={snapshots=>{const next={...report,snapshots};setReport(next);save(h=>h.map(r=>r.id===next.id?next:r))}} back={()=>navigate(page)} action={action} previous={list.find(p=>p.input.target===report.input.target&&p.date<report.date&&p.mode===report.mode&&p.input.scope===report.input.scope&&p.input.keyword===report.input.keyword)}/></m.div>:page==='History'?<m.div key="history" className="wrap" {...shift}><HistoryView list={list} open={open} action={action}/></m.div>:page==='SLOP check'?<m.div key="slop" className="wrap" {...shift}><SlopCheck url={values.slop} changeUrl={v=>edit({...values,slop:v})} text={values.slopText} changeText={v=>edit({...values,slopText:v})} run={run} busy={busy?.message} err={err} error={error} field={field} list={list} open={open} action={action}/></m.div>:page==='Check library'?<m.div key="lib" className="wrap" {...shift}><Library install={()=>show('install')}/></m.div>:
 <m.div key="home" {...shift}>
 <section className="hero"><div className={'wrap stage '+(compare?'expand':mode==='live'&&values.live.trim()?'typing':'')}>
 <Sculpture busy={!!busy}/>
 <div className="launch">
 <h1>{compare?'Compare sites':'Visibility audit'}<span>.</span></h1>
 <p className="sub">{compare?'See how your SEO, AEO, and GEO compare with competitors.':'Check your SEO, AEO, and GEO readiness in one place.'}</p>
 <form onSubmit={e=>{e.preventDefault();if(waiting)return;if(compare&&!others){error('Enter at least one competitor URL to compare.');return}if(!busy)run({...(compare?options.scope==='keyword'?options:{scope:options.scope,size:options.size,seconds:options.seconds}:{}),mode,target:values[mode],limit:mode==='live'?'all':limit,groups,extra:mode==='live'?extra:'',compare:mode==='live'&&compare,others:mode==='live'&&compare?others:''})}}>
 {busy&&compare?<RunStatus run={busy}/>:<>
 <div className="modeLine"><div className="segments modes" role="group" aria-label="Audit type">{[['live',Globe,'Live URL'],['github',Github,'GitHub repo'],['compare',Columns2,'Compare']].map(([k,I,v])=><button type="button" disabled={!!busy||waiting} aria-pressed={source===k} key={k} className={source===k?'selected':''} onClick={()=>switchMode(k)}>
 {source===k&&<m.span layoutId="segment" transition={{type:'spring',stiffness:420,damping:35}}/>}<I/>{v}</button>)}</div>
 </div>
 {compare&&<CompareOptions waiting={waiting} setWaiting={setWaiting} options={options} change={v=>{setOptions(v);error('')}} sites={[values.live,...rows.map(r=>r.value)]} addSite={v=>{setRows([...rows.filter(r=>r.value.trim()),row(v)]);error('')}} busy={!!busy}/>}
 <WebsiteInputs waiting={waiting} mode={mode} field={field} value={values[mode]} change={v=>{edit({...values,[mode]:v});error('')}} resume={compare?null:()=>{switchMode('compare');requestAnimationFrame(()=>document.getElementById('peer-'+(rows.find(r=>!r.value.trim())||rows[0])?.id)?.focus())}} rows={compare?rows:[]} setRows={r=>{setRows(r.length?r:[row('')]);if(!compare)switchMode('compare');error('')}} invalid={!!err} busy={!!busy} cancel={()=>controller.current?.abort()}/>
 {err&&<div className="error" role="alert"><AlertCircle/>{err}</div>}
 {busy?<div className="progress" role="status"><LoaderCircle/>{busy.message}{busy.total?' · '+busy.done+' / '+busy.total+(mode==='live'?(compare&&options.scope!=='full'?' in sample':' discovered'):''):''}</div>:
 <div className="options" ref={config}>
 <button aria-expanded={filter} type="button" onClick={()=>settings(!filter)}><SlidersHorizontal/>Audit settings<ChevronDown/></button>
 <span className="sep"/><span>{mode==='live'?(compare&&options.scope!=='full'?(options.scope==='smart'?'Smart sample':'Keyword'):'Whole website'):'Public repo · '+limit+' files'}</span>
 <span className="sep"/><span>{groups.length===areas.length?'All checks':groups.join(' + ')}</span>
 <AnimatePresence>{filter&&<m.div {...shift} className="pop">
 <h3>Audit settings</h3>
 {mode==='github'&&<label>Source file limit<select value={limit} onChange={e=>setLimit(+e.target.value)}>{[1,5,10,20,40].map(n=><option key={n}>{n}</option>)}</select></label>}
 {mode==='live'&&<div className="otherSites"><label htmlFor="inventory">Additional public URLs (optional)</label><textarea id="inventory" rows="2" value={extra} onChange={e=>setExtra(e.target.value)} placeholder="Paste a list of full URLs, one per line"/><small>Include pages behind JavaScript, or unlinked pages from a CMS. Use only domains in this audit. Omit query strings.</small></div>}
 {areas.map(a=><label key={a}>{a} <small>{names[a]}</small><input type="checkbox" disabled={groups.length===1&&groups.includes(a)} checked={groups.includes(a)} onChange={()=>setGroups(groups.includes(a)?groups.filter(x=>x!==a):[...groups,a])}/></label>)}
 <p>Keep this tab open until the scan finishes. Add unlinked URLs here. Sample limits still apply. Imported ranking URLs take priority.</p>
 <button type="button" className="outline" onClick={()=>settings(false)}>Done <Check/></button>
 </m.div>}</AnimatePresence>
 </div>}
 </>}
 </form></div></div></section>
 <section className="wrap recent"><div className="section-title"><h2>Recent audits</h2><button disabled={!!busy} onClick={()=>navigate('History')}>View all <ArrowRight/></button></div>
 <ResultsList list={list.slice(0,3)} open={open} action={action}/>
 <p className="caption">History stays in this browser.</p>
 </section>
 </m.div>}
 </AnimatePresence>
 </main>
 <footer className="footer"><div className="wrap foot"><span>A product of</span><a className="brand-link" href="https://www.arviqdigitalsolution.live" target="_blank" rel="noopener noreferrer" aria-label="Arviq Digital Solution"><img src="/arviq-logo.png" alt="Arviq Digital Solution"/></a></div></footer>
 {modal&&<Modal close={()=>show('')}>{modal==='install'?<Install/>:modal==='scores'?<ScoreInfo/>:<><h2>Remove audit?</h2><p>This removes {title(pending)} from this browser’s history.</p><div className="actions"><button className="outline" onClick={()=>show('')}>Cancel</button><button className="primary" onClick={()=>{pending.sample?hide([...hidden,pending.id]):save(history.filter(x=>x.id!==pending.id));localStorage.removeItem('orb-marks-'+pending.id);show('')}}>Remove</button></div></>}</Modal>}
 </div></MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>)
