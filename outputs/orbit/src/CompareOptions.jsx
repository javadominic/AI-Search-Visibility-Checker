import {LiveLookup} from './LiveLookup'
import React from 'react'
import {localeDefaults} from './keywords.mjs'
import {motion as m} from 'framer-motion'


export const defaults={scope:'smart',size:20,seconds:120,keyword:'',phrases:[],observations:[],settings:localeDefaults}
const modes=[['smart','Smart'],['keyword','Keyword'],['full','Full site']]
export function CompareOptions({options,change,sites,addSite,busy,waiting,setWaiting}){
 const {scope,size,seconds}=options
 const patch=next=>change({...options,...next})
 return <m.fieldset disabled={busy} className="compareOptions" initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}}>
 <div className="scopeLine">
 <div className="scopeTabs" role="group" aria-label="Comparison mode">
 {modes.map(([key,label])=><button key={key} disabled={waiting} type="button" aria-label={label+' comparison'} aria-pressed={scope===key} className={scope===key?'selected':''} onClick={()=>patch({scope:key})}>{label}{scope===key&&<m.i layoutId="scope-underline" transition={{type:'spring',stiffness:410,damping:34}}/>}</button>)}
 </div>
 {scope==='smart'&&<select value={size} aria-label="Page limit per site" onChange={e=>patch({size:+e.target.value})}>{[15,20,30].map(n=><option key={n} value={n}>Up to {n} pages / site</option>)}</select>}
 {scope==='full'&&<select aria-label="Time limit per site" value={seconds} onChange={e=>patch({seconds:+e.target.value})}>
 {[30,60,120,300,600,0].map(n=><option key={n} value={n}>{n?(n===30?'30 sec':n/60+' min')+' / site':'No time limit'}</option>)}</select>}
 </div>
 {scope==='smart'&&<p>Match similar pages across sites by topic and page type.</p>}
 {scope==='full'&&<p>No page cap. {seconds?'Save progress and move on when each timer ends.':'Continue until discovery finishes or you stop a site.'}</p>}
 {scope==='keyword'&&<LiveLookup {...{options,patch,sites,addSite,waiting,setWaiting}}/>}
 </m.fieldset>
}
