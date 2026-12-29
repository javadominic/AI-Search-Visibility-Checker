import React from 'react'
import {motion as m} from 'framer-motion'
import {panelData} from './slop.mjs'
import './slop.css'

const LEVEL={clean:['Clean','var(--green)'],low:['Low','color-mix(in srgb,var(--green) 60%,var(--muted))'],medium:['Moderate','var(--amber)'],high:['High','var(--red)']}

function Ring({score,level,big=true}){
 const [label,color]=LEVEL[level]||['—','var(--faint)']
 return <div className={'slopRing'+(big?' big':'')} style={{color}} role="img" aria-label={label+' slop risk, '+score+' of 100'}>
 <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" opacity=".14"/><m.circle cx="16" cy="16" r="13" fill="none" initial={{pathLength:0}} animate={{pathLength:score/100}} transition={{duration:.7,ease:'easeOut'}}/></svg>
 <div className="slopRingText"><b>{score}</b><small>{label}</small></div></div>
}

function Bars({dims}){
 return <div className="slopBars">
 {dims.map(d=><div className="slopBar" key={d.name}>
 <div className="slopBarHead"><span>{d.name}</span><b>{d.score}<small> / 20</small></b></div>
 <div className="slopBarTrack"><i style={{width:d.score/20*100+'%'}}/></div>
 {d.note&&<em>{d.note}</em>}
 </div>)}
 </div>
}

function Chips({label,items,empty}){
 if(!items?.length)return null
 return <div className="slopBlock"><h4>{label}</h4>
 <div className="slopChips">{items.map((c,i)=>typeof c==='string'?<span key={i}>{c}</span>:<span key={i}>{c.word?'"'+c.word+'"'+(c.count>1?' ×'+c.count:''):c.phrase?'"'+c.phrase+'"'+(c.count>1?' ×'+c.count:''):c.label+c.count}</span>)}</div></div>
}

export function SlopPanel({report}){
 const d=panelData(report)
 if(!d)return null
 const words=(d.words||[]).map(w=>w)
 const phrases=(d.phrases||[]).map(p=>p.phrase)
 const layout=(d.layout||[]).map(l=>l.msg)
 const invisible=(d.invisible||[]).map(x=>x.label+' ×'+x.count)
 return <section className="slop" aria-label="AI-slop analysis">
 <div className="slopTop">
 <Ring score={d.score} level={d.level}/>
 <div className="slopIntro">
 <h3>AI-slop risk</h3>
 <p>How likely this {d.pages>1?d.pages+' pages':'text'} reads as generic generated copy. Five signals, each 0–20.</p>
 {d.partial&&<p className="slopNote">Non-English: universal signals only (structure, diversity, substance, invisible characters).</p>}
 {d.worst&&<p className="slopWorst">Worst: {d.worst.map(w=>w.path+' '+w.score).join(' · ')}</p>}
 </div>
 </div>
 {d.short?
  <p className="slopEmpty">Text is too short to score reliably.</p>:<>
  <Bars dims={d.dims}/>
  <div className="slopBlocks">
   {d.stats&&<div className="slopBlock"><h4>Rhythm &amp; diversity</h4><p className="slopStats">Sentence-length uniformity {d.stats.cv.toFixed(2)} · word-pair entropy {d.stats.entropy.toFixed(2)} · {d.stats.words} words</p></div>}
   <Chips label="Buzzwords" items={words}/>
   <Chips label="Formulaic phrases" items={phrases}/>
   <Chips label="Invisible characters" items={invisible}/>
   {d.layout.length>0&&<div className="slopBlock"><h4>Generic UI</h4><div className="slopChips">{d.layout.map((l,i)=><span key={i}>{l}</span>)}</div></div>}
  </div>
  {d.notes?.map((n,i)=><p key={i} className="slopNote">{n}</p>)}
 </>}
 </section>
}
