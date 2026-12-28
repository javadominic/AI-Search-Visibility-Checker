import React,{useMemo,useState,useRef,useLayoutEffect,useTransition} from 'react'
import {PencilLine,CircleCheck,ChevronDown,Copy,Check,FileText,CalendarDays,Link2,ListFilter} from 'lucide-react'
import {planIndex,repair,focusReview} from '../skill/scripts/guidance.mjs'
import {groupAdvice,makeBriefReader,planText,followUp,disclaimer} from './pageGuidance.mjs'
import './guidance.css'

// Animate only a deliberate page change. Leave controls and focus in place.
function usePageChange(ref,index,all){
 const previous=useRef({index,all})
 useLayoutEffect(()=>{
  const last=previous.current
  previous.current={index,all}
  if(last.index===index&&last.all===all)return
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const animations=[]
  for(const node of ref.current.querySelectorAll('[data-reveal]')){
   animations.push(node.animate([
    {opacity:.25,transform:'translateY(7px)'},
    {opacity:1,transform:'translateY(0)'}
   ],{duration:360,easing:'cubic-bezier(.16,1,.3,1)'}))
  }
  for(const title of ref.current.querySelectorAll('[data-highlight]')){
   animations.push(title.animate([{color:'var(--hot)'},{color:'var(--hot)',offset:.32},{color:'var(--ink)'}],{duration:820}))
  }
  return ()=>animations.forEach(animation=>animation.cancel())
 },[ref,index,all])
}

export function Instructions({check,path,source=false,advice}){
 const {fix,verify}=advice||repair(check,path,source)
 return <div className="instructions" data-reveal>
 <section className="fixBox"><h4 data-highlight><PencilLine/>How to fix</h4><p>{fix}</p></section>
 <section className="verifyBox"><h4 data-highlight><CircleCheck/>How to verify</h4><p>{verify}</p></section>
 </div>
}

function PageEvidence({rows,focusPage}){
 const shared=rows.length>1&&rows.every(row=>row.detail===rows[0].detail)
 return <div className={'pageEvidence'+(shared?' shared':'')}>
 {shared&&<p>{rows[0].detail}</p>}
 {rows.map(row=><div key={row.index}>
 <button type="button" title="Show only this page" onClick={()=>focusPage(row.index)}>{row.path}</button>
 {!shared&&<span>{row.detail}</span>}
 </div>)}
 </div>
}

export function Finding({check,source,marked,toggle,open,expand}){
 const [index,choose]=useState(0)
 const container=useRef()
 const groups=useMemo(()=>open?groupAdvice(check,source):[],[open,check,source])
 usePageChange(container,index,open)
 function focusPage(i){
  choose(i)
  expand(false)
  requestAnimationFrame(()=>{
   container.current?.querySelector('select')?.focus({preventScroll:true})
   container.current?.scrollIntoView({block:'start'})
  })
 }
 const [path,info]=check.misses[index]||check.misses[0]
 const many=check.misses.length>1
 const scope=source?'Source review':check.key==='sitemap'?'Site check':check.misses.length+' of '+check.seen+' '+(check.seen===1?'page':'pages')+' flagged'
 return <article ref={container} className={'finding'+(open?' allPages':'')} id={'finding-'+check.key}>
 <div className="findingHeading">
 <div className="findingMeta"><span className={'priority '+check.priority}>{check.priority}</span><span>{check.group}</span><span>{scope}</span></div>
 <h3>{check.title}</h3>
 {!open&&<div className="exampleLine">
 {many?<select aria-label={'Affected page for '+check.title} value={index} onChange={e=>choose(+e.target.value)}>
 {check.misses.map(([p],i)=><option key={i} value={i}>{p}</option>)}</select>:<b>{path}</b>}
 {many&&<b className="onlyPrint">{path}</b>}<span data-reveal>{info}</span>
 </div>}
 <span className="pageAnnouncement" role="status">{open?'Showing all '+check.misses.length+' pages':'Guidance for '+path+' · '+info}</span>
 </div>
 {!open&&<Instructions check={check} path={path} source={source}/>}
 <div className="findingFoot">
 {many&&<button type="button" aria-expanded={open} onClick={()=>expand(!open)}>{open?'Show one page':'View all '+check.misses.length+' pages'}<ChevronDown/></button>}
 <label><input type="checkbox" checked={marked} onChange={toggle}/>{marked?'Reviewed':'Mark as reviewed'}</label>
 </div>
 {open?groups.map(({advice,rows})=><section key={rows[0].index} className="adviceGroup">
 <PageEvidence rows={rows} focusPage={focusPage}/>
 <Instructions advice={advice}/>
 </section>):many&&<div className="evidenceRows onlyPrint">
 {check.misses.slice(0,10).map(([p,detail],i)=><div key={i}><b>{p}</b><span>{detail}</span></div>)}
 {check.misses.length>10&&<p>{check.misses.length-10} additional observations in the JSON export. Choose View all pages before printing to include them.</p>}
 </div>}
 </article>
}

const RankingPlan=React.memo(function RankingPlan({site,peers}){
 const pages=useMemo(()=>planIndex(site),[site])
 const [index,select]=useState(0)
 const [phrase,setPhrase]=useState(site.input.keyword||'')
 const read=useMemo(()=>makeBriefReader(site,pages,peers),[site,pages,peers])
 const [copyState,feedback]=useState(null)
 const [manual,setManual]=useState('')
 const copying=copyState?.busy
 const copyId=useRef(0)
 function resetCopy(){
  copyId.current++
  feedback(null)
  setManual('')
 }
 const [all,setAll]=useState(false)
 const [pending,startTransition]=useTransition()
 const body=useRef()
 usePageChange(body,index,all)
 const path=pages[index].u.path
 function changePage(i){
  select(i)
  resetCopy()
  if(body.current.getBoundingClientRect().top<0)body.current.scrollIntoView({block:'start'})
 }
 function toggleAll(){
  resetCopy()
  if(body.current.getBoundingClientRect().top<0)body.current.scrollIntoView({block:'start'})
  if(all)setAll(false)
  else startTransition(()=>setAll(true))
 }
 async function copy(everyPage){
  const id=++copyId.current
  setManual('')
  const items=everyPage?pages:[pages[index]]
  feedback({busy:true,everyPage})
  const text=planText(site.origin||new URL(site.input.target).origin,items,read,phrase)
  try{
   // Begin the clipboard operation in the click event even for a long report.
   if(window.ClipboardItem&&navigator.clipboard?.write){
    const data=text.then(value=>new Blob([value],{type:'text/plain'}))
    await navigator.clipboard.write([new ClipboardItem({'text/plain':data})])
   }else await navigator.clipboard.writeText(await text)
   if(id!==copyId.current)return
   feedback({busy:false,everyPage})
   setTimeout(()=>{if(id===copyId.current)feedback(null)},2300)
  }catch{
   const value=await text
   if(id!==copyId.current)return
   feedback(null)
   setManual(value)
  }
 }
 function copyButton(everyPage){
  const active=copyState?.everyPage===everyPage
  const label=everyPage?'Copy all plans':'Copy plan'
  return <button className="copyPlan outline" aria-label={label} type="button" onClick={()=>copy(everyPage)} disabled={pending||copying}>
   {active&&!copying?<Check/>:<Copy/>}
   {active?(copying?'Preparing…':everyPage?'Copied '+pages.length+' plans':'Copied'):label}
  </button>
 }
 return <section className="plan" id="site-plan" aria-label="Ranking and content plan">
 <div className="planSettings">
 <h3>Ranking &amp; content plan</h3>
 <div className="planPages">
 <label className="planPicker">{all?'Jump to page':'Page'}
 <select id="plan-page" value={all?'':index} onChange={e=>{
  const i=+e.target.value
  if(all){
   const target=document.getElementById('brief-'+i)
   target?.focus({preventScroll:true})
   target?.scrollIntoView({block:'start'})
  }else changePage(i)
 }}>
 {all&&<option value="" disabled>All {pages.length} pages</option>}
 {pages.map(({u},i)=><option key={i} value={i}>{u.path}</option>)}</select></label>
 {pages.length>1&&<button className="planToggle" type="button" aria-expanded={all} disabled={pending} onClick={toggleAll}>
 {pending?'Preparing plans…':all?'Show one page':'View all '+pages.length+' pages'}<ChevronDown/></button>}
 </div>
 <label className="focusField">Focus phrase <input maxLength={180} placeholder="Optional search term" value={phrase} onChange={e=>{setPhrase(e.target.value);resetCopy()}}/></label>
 <div className="planActions">
 {!all&&copyButton(false)}
 {pages.length>1&&copyButton(true)}
 </div>
 {manual&&<label className="manualCopy">Clipboard unavailable. Copy the selected text below.
 <textarea autoFocus onFocus={e=>e.target.select()} readOnly value={manual}/></label>}
 <span className="pageAnnouncement" role="status">{copyState&&(copying?'Preparing plans':copyState.everyPage?'Copied all '+pages.length+' plans':'Copied this plan')}</span>
 <span className="pageAnnouncement" role="status">{all?'Showing plans for all '+pages.length+' pages':'Content plan for '+path}</span>
 </div>
 <div ref={body} className="planArticle" aria-busy={pending}>
 <div data-reveal>
 {(all?pages:[pages[index]]).map((item,i)=><PageBrief key={all?i:index} item={item} read={read} phrase={phrase} number={all?i:index} all={all}/>)}
 </div>
 <p className="planDisclaimer">{disclaimer}</p>
 </div>
 </section>
})

function PageBrief({item,read,phrase,number,all}){
 const plan=read(item)
 const {topic,path,first,prompts,example,context,caution,linking,ongoing}=plan
 const focus=focusReview(item.u,phrase)
 return <article className="pageBrief" id={'brief-'+number} tabIndex={-1} aria-label={'Plan for '+path}>
 <div className="briefPath">{path}</div>
 <div className="planContext"><strong data-highlight={!all||number===0?true:undefined}>{topic}</strong><p>{context}</p></div>
 {focus&&<div className="focusAdvice"><b>“{phrase}”</b><p>{focus.evidence} {focus.action}</p></div>}
 {caution&&<p className="planNote">{caution}</p>}
 <section><h4>First change</h4><b>{first.title}</b><p>{first.text}</p>
 <p className="planTest"><b>Check</b> {first.verify}</p></section>
 <section><h4>What to publish</h4>
 <p className="planSub">Use these questions to review existing sections and fill any gaps.</p>
 {prompts.map(p=><div className="prompt" key={p.heading}><b>{p.heading}</b><p>{p.detail}</p>
 {p.similar&&<small>Review the existing section “{p.similar}”.</small>}</div>)}
 {example&&<div className="peerExample"><b>Competitor example</b>
 <p>{example.domain}{example.path} uses the heading “{example.title}”. Check whether your readers need that topic. Use your own evidence if they do.</p></div>}</section>
 <section><h4>Follow-up</h4>
 <div className="nextStep"><Link2/><p>{linking}</p></div>
 <div className="nextStep"><CalendarDays/><p>{ongoing}</p></div>
 <div className="nextStep"><CircleCheck/><p>{followUp}</p></div></section>
 </article>
}

export function ReportLayout({site,peers,tab,setTab,group,setGroup,areas,findings,passed,pageToggle,children}){
 const hasPlan=site.mode==='live'&&site.units.length>0
 const planning=tab==='Content plan'
 const tabs=[['Findings',findings],['Passed',passed],['Inventory',site.units.length]]
 if(hasPlan)tabs.push(['Content plan'])
 return <div className="reportLayout">
 <div id="report-tabs" role="group" aria-label="Report sections">
 {tabs.map(([name,count])=><button type="button" key={name} aria-pressed={tab===name} onClick={()=>setTab(name)}>
 {count==null&&<FileText/>}{name}{count!=null&&<span>{count}</span>}</button>)}
 {!planning&&tab!=='Inventory'&&<div className="reportFilters">
 {tab==='Findings'&&pageToggle&&<button type="button" className="togglePages" aria-expanded={pageToggle.all} onClick={pageToggle.toggle}>
 {pageToggle.all?'Collapse all':'View all pages'}<ChevronDown/></button>}
 <label className="areaFilter"><ListFilter/>
 <select aria-label="Filter area" value={group} onChange={e=>setGroup(e.target.value)}>{['All',...areas].map(a=><option value={a} key={a}>{a==='All'?'All areas':a}</option>)}</select></label></div>}
 </div>
 <div id="site-findings" hidden={planning}>{children}</div>
 {hasPlan&&<div className="planView" hidden={!planning}><RankingPlan site={site} peers={peers}/></div>}
 </div>
}
