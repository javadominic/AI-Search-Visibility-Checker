import React,{useState as state,useEffect as effect,useRef as ref} from 'react'
import {createRoot} from 'react-dom/client'
import {motion as m,AnimatePresence,MotionConfig} from 'framer-motion'
import {ArrowUpRight,ArrowRight,ArrowLeft,ChevronDown,ChevronRight,Globe,Link2,Github,SlidersHorizontal,History,ScanLine,BookOpen,Moon,Sun,Terminal,Ellipsis,X,Check,Download,Copy,RefreshCw,Trash2,FileText,Search,Info,CheckCircle2,LoaderCircle,Code2,Clock3,Printer,ExternalLink,AlertCircle,Filter,CheckCheck} from 'lucide-react'
import '@fontsource-variable/inter/wght.css'
import './style.css'
import Sculpture from './Sculpture'
import examples from './examples.json'
import register from './register.json'
import rules from './rules.json'
const areas=['SEO','AEO','GEO'],names={SEO:'Search engine optimization',AEO:'Answer engine optimization',GEO:'Generative engine optimization'}
const title=r=>r.mode==='github'?new URL(r.input.target).pathname.slice(1).replace('/tree/',' / '):new URL(r.input.target).hostname.replace(/^www\./,'')+(new URL(r.input.target).pathname==='/'?'':new URL(r.input.target).pathname)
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
 return <><h2>Install the IDE skill</h2><p>Run a source review in your editor, check a build, or use Chrome to measure and recheck a live site.</p>
 <a className="primary button" download href="/search-visibility.zip"><Download/>Download skill<span>ZIP</span></a>
 <h3>1. Choose a project skills folder</h3>
 <select value={folder} onChange={e=>choose(e.target.value)}><option value=".agents/skills">Codex / Agent Skills</option><option value=".claude/skills">Claude Code</option><option value=".github/skills">GitHub Copilot</option><option value=".cursor/skills">Cursor</option></select>
 <p>Unzip the folder in your project so the skill file is at <b>{loc}/SKILL.md</b>. For other editors, open SKILL.md as instructions and use the CLI below.</p>
 <h3>2. Install dependencies</h3><p>Use Node 22.19+ in the project root. Live browser checks also need Chrome.</p>
 <Code value={'npm ci --prefix '+loc+' --ignore-scripts --no-audit --no-fund'}/>
 <h3>3. Check the local source</h3><Code value={'node '+loc+'/scripts/source.mjs . > orbit-source.json'}/>
 <p>To use the full skill, reload your editor and ask your agent to run this review.</p>
 <Code value="Use the search-visibility skill to audit this project. Trace issues to source, suggest fixes and verify the built output."/>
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
 return <span className="source">{r.mode==='live'?<><Globe/>Live URL</>:<><Github/>GitHub</>}</span>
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
 return <section className="page"><h1>Audit history</h1><p className="sub">Reports are kept in this browser. Example audits come from saved site and repository checks.</p>
 <div className="tools"><SearchBox value={q} change={set} label="Search projects"/><select value={filter} onChange={e=>choose(e.target.value)}><option value="all">All sources</option><option value="live">Live URL</option><option value="github">GitHub</option></select></div>
 <ResultsList list={list.filter(r=>title(r).toLowerCase().includes(q.toLowerCase())&&(filter==='all'||r.mode===filter))} open={open} action={action} history/></section>
}
function ScoreInfo(){
 return <><h2>How scoring works</h2><p>Each area shows the percentage of evaluated signals that passed, rounded to a whole number. For example, 8 passing observations out of 10 gives 80. Unevaluated areas show a dash.</p>
 {areas.map(k=><div key={k}><h3>{k} · {names[k]}</h3><p>{rules.filter(r=>r.group===k).map(r=>r.title).join(' · ')}</p></div>)}
 <p>Live audits count observations across sampled HTML pages. Repository scores reflect matching patterns anywhere in sampled source. Compare the same mode, paths and settings. Some signals, such as article dates, may be irrelevant to a given page.</p>
 <p>These diagnostic scores cannot determine rankings, real AI answers or citations. Inspect the evidence before changing your site.</p></>
}
function Report({report:r,action,back,previous}){
 const [tab,setTab]=state('Findings'),[group,setGroup]=state('All'),[marked,setMarked]=stored('marks-'+r.id,[])
 const source=r.mode==='github',units=source?'files':'pages'
 const changes=r.checks.filter(x=>x.misses.length)
 const filtered=r.checks.filter(x=>group==='All'||x.group===group).filter(x=>tab==='Passed'?!x.misses.length:x.misses.length).sort((a,b)=>Number(b.priority==='High')-Number(a.priority==='High'))
 const times=r.units.map(x=>x.ms).filter(Number.isFinite)
 return <section className="page report">
 <button className="back" onClick={back}><ArrowLeft/> Back to audits</button>
 <div className="section-title"><h2><Identity r={r}/></h2><div className="actions"><button className="outline" onClick={()=>window.print()}><Printer/>Print / PDF</button><button className="outline" onClick={()=>action('Export JSON',r)}><Download/>JSON</button><button className="primary" onClick={()=>action('Run again',r)}><RefreshCw/>Re-audit</button></div></div>
 <div className="meta"><Badge r={r}/>{r.sample?'Saved example · ':''}{fmt(r.date)} · {r.units.length} {units} reviewed · {r.checks.length} checks <button onClick={()=>action('scores')} className="txtlink">Scoring guide</button></div>
 <div className="scores">{areas.map(g=><button key={g} className={'summary '+(group===g?'chosen':'')} onClick={()=>{setGroup(group===g?'All':g);if(tab==='Inventory')setTab('Findings')}}>
 <Score score={r.scores[g]} big/><div><b>{g}</b><small>{names[g]}</small></div>
 </button>)}</div>
 {previous&&<div className="notice">Previous sample · {fmt(previous.date)} · {previous.units.length} {units} · {areas.map(k=>k+' '+(previous.scores[k]??'—')).join(' / ')}. Confirm the same paths were checked before treating a change as a fix.</div>}
 {r.lab&&<p className="hint">Saved Lighthouse medians · {r.lab.map(l=>l.device+' LCP '+(l.LCPms/1000).toFixed(2)+' s').join(' · ')} · 3 runs per device</p>}
 {times.length>0&&<p className="hint">First page · {r.units[0].ms} ms to response headers · {Math.round(r.units[0].bytes/1024)} KB HTML {r.attempted>r.units.length?' · '+r.attempted+' URLs attempted':''}</p>}
 <div className="hint limits">{r.limits.map((l,i)=><div key={i}>{l}</div>)}</div>
 <div className="tools"><div className="segments">{['Findings','Passed','Inventory'].map((t,i)=><button key={t} className={tab===t?'selected':''} onClick={()=>setTab(t)}>{t} {[changes.length,r.checks.length-changes.length,r.units.length][i]}</button>)}</div>
 {tab!=='Inventory'&&<select aria-label="Filter area" value={group} onChange={e=>setGroup(e.target.value)}>{['All',...areas].map(a=><option value={a} key={a}>{a==='All'?'All areas':a}</option>)}</select>}</div>
 <div className="panel">
 {tab==='Inventory'?r.units.map(u=><div className="unit" key={u.path}><b>{u.path}</b><span>{u.status?'HTTP '+u.status+' · '+u.ms+' ms':source?'Source':'HTML'}</span></div>):
 filtered.map(x=><details className="issue" key={x.key}><summary><span className={'tag '+x.priority}>{x.priority}</span><span className="detailname">{x.title}<small>{x.group} · {x.misses.length?source?'Review in source':x.misses.length+' of '+x.seen+' observations flagged':x.seen+' passing'}</small></span>{marked.includes(x.key)&&<CheckCircle2 className="done"/>}<ChevronDown/></summary>
 <div className="evidence"><h4>{x.misses.length?'Evidence':'Passing examples'}</h4>{(x.misses.length?x.misses:x.hits).map(([path,info])=><div className="observed" key={path}><b>{path}</b> {info}</div>)}
 {x.misses.length>0&&<><h4>How to fix</h4>{x.fix}</>}<h4>How to verify</h4>{x.verify}
 <label><input type="checkbox" checked={marked.includes(x.key)} onChange={()=>setMarked(marked.includes(x.key)?marked.filter(k=>k!==x.key):[...marked,x.key])}/>Mark as reviewed</label></div></details>)}
 {!filtered.length&&tab!=='Inventory'&&<div className="empty">No {tab.toLowerCase()} for this selection.</div>}
 </div></section>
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
 const [mode,switchMode]=state('live'),[values,edit]=state({live:'',github:''}),[limit,setLimit]=state(10),[groups,setGroups]=state(areas)
 const [history,save]=stored('history',[]),[hidden,hide]=stored('hidden',[]),[report,setReport]=state(null)
 const [busy,status]=state(null),[err,error]=state(''),[filter,settings]=state(false),[warning,warn]=state('')
 const controller=ref(null),field=ref(),config=ref()
 const list=[...history,...examples.filter(e=>!hidden.includes(e.id))]
 effect(()=>{document.documentElement.dataset.mode=dark?'dark':'light'},[dark])
 effect(()=>{
  const outside=e=>{if(!config.current?.contains(e.target))settings(false)}
  const esc=e=>{if(e.key==='Escape')settings(false)}
  const problem=()=>warn('Browser storage is full. Export important reports before leaving.')
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',esc);window.addEventListener('storage-error',problem)
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc);window.removeEventListener('storage-error',problem)}
 },[])
 function navigate(t){if(busy&&t!=='New audit')return;go(t);setReport(null);settings(false);window.scrollTo(0,0)}
 function open(r){if(busy)return;setReport(r);window.scrollTo(0,0)}
 async function run(input){
  if(!input.target.trim()){error(input.mode==='live'?'Enter a public website URL.':'Enter a GitHub repository URL.');field.current?.focus();return}
  navigate('New audit');settings(false);error('')
  const abort=new AbortController();controller.current=abort
  status({message:'Starting the audit'})
  try{
   const response=await fetch('/api/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal:abort.signal})
   if(!response.ok)throw Error((await response.text()).slice(0,180))
   const reader=response.body.pipeThrough(new TextDecoderStream()).getReader()
   let rest='',result
   while(true){
    const {value,done}=await reader.read()
    if(done)break
    const parts=(rest+value).split('\n');rest=parts.pop()
    for(const raw of parts){
     const rec=JSON.parse(raw)
     if(rec.error)throw Error(rec.error)
     if(rec.report)result=rec.report
     else status(rec)
    }
   }
   if(!result)throw Error('No result received. Check that the local server is running.')
   result.id=crypto.randomUUID()
   save(prev=>[result,...prev].slice(0,40));setReport(result);window.scrollTo(0,0)
  }catch(e){if(!abort.signal.aborted)error(e.message==='Failed to fetch'?'Unable to connect to the audit server. Check your local server.':e.message)}
  finally{status(null)}
 }
 function action(a,r){
  if(a==='View report')open(r)
  if(a==='scores')show('scores')
  if(a==='Run again'&&!busy){const i=r.input;switchMode(i.mode);edit({...values,[i.mode]:i.target});setLimit(i.limit);setGroups(i.groups);run(i)}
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
 <nav>{[[ScanLine,'New audit'],[History,'History'],[BookOpen,'Check library']].map(([Icon,t])=><button key={t} className={active===t?'active':''} onClick={()=>navigate(t)} disabled={!!busy}><Icon/>{t}{active===t&&<m.i layoutId="navline"/>}</button>)}</nav>
 <div className="right"><button className="icon" aria-label="Toggle color theme" onClick={()=>toggle(!dark)}>{dark?<Sun/>:<Moon/>}</button><button className="outline install" onClick={()=>show('install')}><Terminal/> Install skill <ArrowUpRight/></button></div>
 </div></header>
 {warning&&<div className="notice wrap">{warning}</div>}
 <main>
 <AnimatePresence mode="wait" initial={false}>
 {report?<m.div className="wrap" key={report.id} {...shift}><Report report={report} back={()=>navigate(page)} action={action} previous={list.find(p=>p.input.target===report.input.target&&p.date<report.date&&p.mode===report.mode)}/></m.div>:page==='History'?<m.div key="history" className="wrap" {...shift}><HistoryView list={list} open={open} action={action}/></m.div>:page==='Check library'?<m.div key="lib" className="wrap" {...shift}><Library install={()=>show('install')}/></m.div>:
 <m.div key="home" {...shift}>
 <section className="hero"><div className="wrap stage">
 <Sculpture busy={!!busy}/>
 <div className="launch">
 <h1>Visibility audit<span>.</span></h1>
 <p className="sub">Check your SEO, AEO, and GEO readiness in one place.</p>
 <form onSubmit={e=>{e.preventDefault();if(!busy)run({mode,target:values[mode],limit,groups})}}>
 <div className="segments modes">{[['live',Globe,'Live URL'],['github',Github,'GitHub repo']].map(([k,I,v])=><button type="button" disabled={!!busy} aria-pressed={mode===k} key={k} className={mode===k?'selected':''} onClick={()=>{switchMode(k);error('');field.current?.focus()}}>
 {mode===k&&<m.span layoutId="segment" transition={{type:'spring',stiffness:420,damping:35}}/>}<I/>{v}</button>)}</div>
 <div className={'url '+(err?'invalid':'')}>
 {mode==='live'?<Link2/>:<Github/>}
 <input aria-label={mode==='live'?'Website URL':'GitHub repository'} type="text" ref={field} placeholder={mode==='live'?'https://example.com':'github.com/owner/repo'} value={values[mode]} spellCheck={false} autoComplete="off" autoCapitalize="off" disabled={!!busy} onChange={e=>{edit({...values,[mode]:e.target.value});error('')}}/>
 {busy?<button type="button" key="cancel" className="primary" onClick={()=>controller.current?.abort()}>Cancel <X/></button>:<m.button key="go" whileTap={{scale:.96}} className="primary" type="submit">Run audit <ArrowRight/></m.button>}</div>
 {err&&<div className="error" role="alert"><AlertCircle/>{err}</div>}
 {busy?<div className="progress" role="status"><LoaderCircle/>{busy.message}{busy.total?' · '+busy.done+' / '+busy.total:''}</div>:
 <div className="options" ref={config}>
 <button aria-expanded={filter} type="button" onClick={()=>settings(!filter)}><SlidersHorizontal/>Audit settings<ChevronDown/></button>
 <span className="sep"/><span>{mode==='live'?limit===1?'Single page':'Up to '+limit+' pages':'Public repo · '+limit+' files'}</span>
 <span className="sep"/><span>{groups.length===3?'All checks':groups.join(' + ')}</span>
 <AnimatePresence>{filter&&<m.div {...shift} className="pop">
 <h3>Audit settings</h3>
 <label>{mode==='live'?'Page limit':'Source file limit'}<select value={limit} onChange={e=>setLimit(+e.target.value)}>{[1,5,10,20,40].map(n=><option key={n}>{n}</option>)}</select></label>
 {areas.map(a=><label key={a}>{a} <small>{names[a]}</small><input type="checkbox" disabled={groups.length===1&&groups.includes(a)} checked={groups.includes(a)} onChange={()=>setGroups(groups.includes(a)?groups.filter(x=>x!==a):[...groups,a])}/></label>)}
 <p>{mode==='live'?'Public HTML, same-site links and response timings. Use the IDE skill for Lighthouse.':'Reads public source files without running repository code. Use the IDE skill for private code.'}</p>
 <button type="button" className="outline" onClick={()=>settings(false)}>Done <Check/></button>
 </m.div>}</AnimatePresence>
 </div>}
 </form></div></div></section>
 <section className="wrap recent"><div className="section-title"><h2>Recent audits</h2><button disabled={!!busy} onClick={()=>navigate('History')}>View all <ArrowRight/></button></div>
 <ResultsList list={list.slice(0,3)} open={open} action={action}/>
 <p className="caption">{list.slice(0,3).some(x=>x.sample)?'Includes saved example audits. ':''}History stays in this browser.</p>
 </section>
 </m.div>}
 </AnimatePresence>
 </main>
 <footer className="footer"><div className="wrap foot"><span>A product of</span><a className="brand-link" href="https://www.arviqdigitalsolution.live" target="_blank" rel="noopener noreferrer" aria-label="Arviq Digital Solution"><img src="/arviq-logo.png" alt="Arviq Digital Solution"/></a></div></footer>
 {modal&&<Modal close={()=>show('')}>{modal==='install'?<Install/>:modal==='scores'?<ScoreInfo/>:<><h2>Remove audit?</h2><p>This removes {title(pending)} from this browser’s history.</p><div className="actions"><button className="outline" onClick={()=>show('')}>Cancel</button><button className="primary" onClick={()=>{pending.sample?hide([...hidden,pending.id]):save(history.filter(x=>x.id!==pending.id));localStorage.removeItem('orb-marks-'+pending.id);show('')}}>Remove</button></div></>}</Modal>}
 </div></MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>)
