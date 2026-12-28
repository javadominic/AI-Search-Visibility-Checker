import {Instructions} from './Guidance.jsx'
import React from 'react'
import {ChevronDown,ArrowRight} from 'lucide-react'
import {matchPages} from './sampling.mjs'
import {domain,pairGaps} from './compare.mjs'

function Link({site,page}){
 return <a href={site.origin+page.path} target="_blank" rel="noreferrer" title={page.title}>{page.path}</a>
}
export function PageMatches({report}){
 const keyword=report.input.scope==='keyword'
 const sites=[report,...report.competitors]
 return <div className="panel pageMatches">
 <h3>{keyword?'Pages for “'+report.input.keyword+'”':'Matched pages'}</h3>
 <p className="hint">{keyword?'The first selected page on each site is used for the direct comparison. Keyword matches alone cannot establish search position.':'Suggested pairs share a page type and, for articles and offerings, topic words. Check each pair before acting on a difference.'}</p>
 {sites.slice(1).map((peer,i)=>{
  const pairs=keyword&&report.units.length?[{a:report.units[0],b:peer.units[0],why:'Top selected pages'}]:matchPages(report,peer)
  return <details key={peer.input.target} open={i===0}>
   <summary>{domain(peer.input.target)}<span>{pairs.length} {pairs.length===1?'pair':'pairs'}</span><ChevronDown/></summary>
   {!pairs.length&&<p className="hint">No comparable pages in this sample.</p>}
   {pairs.map(({a,b,why})=>{
    const gaps=pairGaps(report,peer,a,b)
    return <div className="matchedRow" key={a.path}>
     <b>{why}</b>
     <div><Link site={report} page={a}/><ArrowRight/><Link site={peer} page={b}/></div>
     {gaps.length?<details><summary>{gaps.length} checks to improve on your page <ChevronDown/></summary>
      {gaps.map(g=><section key={g.key}><b>{g.title}</b><Instructions check={g} path={a.path}/></section>)}</details>:<small>No checks passed only by this competitor in this pair.</small>}
    </div>
   })}
  </details>
 })}
 <details><summary>Selected pages and reasons<ChevronDown/></summary>
 {sites.map(s=><section key={s.input.target}><b>{domain(s.input.target)}</b>
 {s.units.map(p=><div key={p.path}><Link site={s} page={p}/><span>{p.match?.reason}</span></div>)}</section>)}
 </details>
 </div>
}
