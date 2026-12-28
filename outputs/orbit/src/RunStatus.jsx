import React,{useEffect,useState} from 'react'
import {Check,SkipForward,Timer,CheckCircle2,LoaderCircle} from 'lucide-react'
import {motion as m,useReducedMotion} from 'framer-motion'

export function duration(ms){
 const seconds=Math.floor(ms/1000)
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
export function RunStatus({run}){
 const [now,set]=useState(Date.now)
 const reduced=useReducedMotion()
 useEffect(()=>{
  const clock=setInterval(()=>set(Date.now()),500)
  return ()=>clearInterval(clock)
 },[])
 const {site,siteStarted,index,count,seconds,stop,done=0,total=0,completed,skipped}=run
 if(!site)return <div role="status" className="progress"><LoaderCircle/>{run.message}</div>
 const elapsed=Math.max(0,now-siteStarted)
 return <m.section className="runCard" initial={{opacity:0,y:6}} animate={{opacity:1,y:0}}>
 {run.keyword&&<div className="queryStep">Phrase {run.phraseIndex+1} of {run.phraseCount} · {run.keyword}</div>}
 <div className="runLine"><strong>Comparing site {index+1} of {count}</strong><span><Timer/>{seconds?duration(Math.max(0,seconds*1000-elapsed)+999)+' left':duration(elapsed)+' elapsed'}</span></div>
 <m.div className="runName" key={site} initial={{opacity:0,x:-6}} animate={{opacity:1,x:0}} role="status"><LoaderCircle/>{site}</m.div>
 <div className="runTrack"><m.div initial={{width:0}} animate={{width:(total?Math.min(100,100*done/total):0)+'%'}} transition={{duration:reduced?0:0.3}}/></div>
 <p>{done} / {total} URLs attempted · {run.message}</p>
 <div className="runActions">
 {(index<count-1||run.phraseIndex+1<run.phraseCount)&&<button type="button" className="outline" onClick={()=>stop()}><SkipForward/>Stop &amp; next</button>}
 <button type="button" className="primary" onClick={()=>stop(true)}><Check/>Finish now</button>
 </div>
 <small>Both actions keep completed checks. Finish now ends the comparison.</small>
 {completed.map(s=><m.div className="runDone" key={s.site} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}}><CheckCircle2/>{s.site}<span>{s.pages} pages{s.partial?' · Partial':''}</span></m.div>)}
 {!!skipped&&<p>{skipped} sites without measurements</p>}
 </m.section>
}
export function Completed({report}){
 const sites=[report,...report.competitors].filter(s=>!s.unavailable)
 const partial=sites.filter(s=>s.coverage.partial).length
 const missing=report.failedSites.length+Number(!!report.unavailable)
 return <m.div role="status" className="completeLine" initial={{opacity:0,y:5}} animate={{opacity:1,y:0}}>
 <m.span initial={{scale:.65}} animate={{scale:1}} transition={{type:'spring',stiffness:350,damping:15}}><CheckCircle2/></m.span>
 <b>Comparison finished</b> · {sites.length} measured · {sites.reduce((n,s)=>n+s.units.length,0)} pages scored · {duration(report.duration)}
 {!!partial&&' · '+partial+' partial'}{!!missing&&' · '+missing+' unmeasured'}
 </m.div>
}
