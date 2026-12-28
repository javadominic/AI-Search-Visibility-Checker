import {Instructions} from './Guidance.jsx'
import {sourceLabel} from './keywords.mjs'
import {Completed,duration} from './RunStatus'
import {PageMatches} from './PageMatches'
import React,{useState} from 'react'
import {ChevronDown,ArrowRight,Upload,BarChart3} from 'lucide-react'
import {domain,gapList,rate,pageGaps,searchSnapshots} from './compare.mjs'

export function Coverage({site}){
 const c=site.coverage
 if(!c)return null
 const empty=c.empty
 return <div className="scope-card">
 <div className="scope-counts"><b>{c.partial?'Partial scan':c.sampled?'Selected sample':'Discovery queue checked'}</b><span>{c.attempted} / {c.discovered} URLs attempted</span><span>{site.units.length} HTML pages</span><span>{c.redirects} redirects</span><span>{c.problems.length} issues fetching URLs</span></div>
 {c.partial&&!c.sampled&&<p>{c.remaining} pending URLs · {c.unreadMaps} unread maps. Results include only the pages that returned readable HTML.</p>}
 {!!c.queryPaths&&<p>{c.queryPaths} paths linked with query parameters. Parameter variants are outside this scan.</p>}
 {!!empty&&<p>Missing initial content on {empty} pages. JavaScript may expose additional routes. Use the browser skill and paste missing public URLs into Audit settings.</p>}
 {c.problems.length>0&&<details><summary>Skipped or failed requests <ChevronDown/></summary>{c.problems.map(({path,reason},i)=><p key={i}>{path} · {reason}</p>)}</details>}
 </div>
}
function RankEvidence({sites,snapshots,save,locked}){
 const [idx,select]=useState(0),[error,set]=useState('')
 const snap=snapshots[idx]
 const leader=sites.find(s=>domain(s.origin||s.input.target)===snap?.rows.find(row=>row.rank===1)?.domain)
 const gaps=leader&&leader!==sites[0]?pageGaps(sites[0],leader,snap):[]
 async function upload(e){
  try{
   set('')
   const data=JSON.parse(await e.target.files[0].text())
   save(searchSnapshots(data));select(0)
  }catch(err){set(err.message)}
  finally{e.target.value=''}
 }
 return <section className="rankbox">
 <div className="section-title"><h3>Who ranks first?</h3>{!locked&&<label className="button outline"><Upload/>Import Google results<input type="file" accept=".json" onChange={upload}/></label>}</div>
 {error&&<div className="error">{error}</div>}
 {locked&&!snap?<p>Positions are unmeasured. Import Google results in the Keyword form to compare exact ranking URLs.</p>:!snap?<p>Organic positions are unmeasured. Import a <a href="https://docs.dataforseo.com/v3/serp/google/organic/live/advanced/" target="_blank" rel="noreferrer">DataForSEO Google Organic Advanced JSON</a> response to compare dated queries by device, location and language. Audit scores cannot establish rank.</p>:<>
 <select aria-label="Search result snapshot" value={idx} onChange={e=>select(Number(e.target.value))}>{snapshots.map((s,i)=><option key={i} value={i}>{s.query} · {s.device} · {s.location} · {s.when}</option>)}</select>
 <p>{sourceLabel(snap)} · {snap.when} · {snap.location} · {snap.language} · {snap.device}. Positions reflect this observation only. Ads, maps and AI references are excluded.</p>
 <p><b>First organic result</b> {snap.rows.find(r=>r.rank===1)?.url||'Not recorded'}</p>
 {sites.map(s=>{
  const r=snap.rows.find(row=>row.domain===domain(s.origin||s.input.target))
  return <div className="rankrow" key={s.input.target}><b>{domain(s.input.target)}</b><span>{r?'#'+r.rank+' · '+r.path+(r.variant?' (query variant)':''):'Not observed in these results'}</span></div>
 })}
 {gaps.length?<><h4>Observed differences on the two ranking pages</h4><p>These are testable changes. Each page was crawled separately from the search snapshot. Google’s exact reasons are unavailable.</p>{gaps.map(c=><div key={c.key}><b>{c.title}</b><Instructions check={c} path={snap.rows.find(r=>r.domain===domain(sites[0].input.target))?.path||'/'}/></div>)}</>:<p>{!leader?'Add the first organic URL to the competitor list and scan again to inspect it.':leader===sites[0]?'Your domain occupies the first organic position in this snapshot.':'No verified page-level advantage found. Check that both exact ranking pages were crawled. Compare user intent, original evidence and referring links separately.'}</p>}
 {locked?<p>Start a new keyword comparison to use a different observation.</p>:<button className="txtlink" onClick={()=>{save([]);select(0)}}>Remove imported data</button>}</>}
 </section>
}
export function Comparison({report,selected,choose,showPanel,update}){
 const sites=[report,...report.competitors]
 const gaps=gapList(report,report.competitors)
 const scope=report.input.scope||'full'
 const sampled=scope!=='full'
 const snapshot=scope==='keyword'&&report.snapshots?.[0]
 function rank(target){
  const row=snapshot?.rows?.find(r=>r.domain===domain(target))
  return row?'#'+row.rank:'Not observed'
 }
 return <div className="comparison">
 {report.duration!=null&&<Completed report={report}/>}
 <div className="section-title"><h3>{scope==='smart'?'Smart comparison':scope==='keyword'?'Keyword comparison':'Whole-site comparison'}</h3><span>Audits · {new Date(report.date).toLocaleDateString()}</span></div>
  {snapshot&&<p className="hint">{sourceLabel(snapshot)} · Google organic positions for “{snapshot.query}” · {snapshot.location} · {snapshot.device} · {snapshot.language} · {snapshot.when}</p>}
 <div className={'matrix siteMatrix'+(sampled?' sampled':'')}><table><thead><tr><th>Website</th><th>{sampled?'Scored / attempted':'HTML / discovered'}</th><th>SEO</th><th>AEO</th><th>GEO</th>{snapshot&&<th>Google</th>}<th>Review</th></tr></thead><tbody>
 {sites.map((s,i)=><tr key={s.input.target} className={selected===i?'current':''}><td><button onClick={()=>choose(i)}>{domain(s.input.target)}{i===0?' · You':''}</button></td><td>{s.unavailable?'Unavailable':s.units.length+' / '+(sampled?s.coverage.attempted:s.coverage.discovered)+(s.coverage.stopReason?' · '+s.coverage.stopReason:s.coverage.partial?' · Partial':'')+(s.elapsed!=null?' · '+duration(s.elapsed):'')}</td>
 {['SEO','AEO','GEO'].map(k=><td key={k}>{s.scores[k]??'—'}</td>)}{snapshot&&<td className="rankCell">{rank(s.input.target)}</td>}<td><button onClick={()=>{choose(i);document.getElementById('detail-start')?.scrollIntoView({behavior:'smooth'})}}>Inspect <ArrowRight/></button></td></tr>)}
 {report.failedSites.map(f=><tr key={f.site}><td>{domain(f.site)}</td><td colSpan={snapshot?6:5}>{f.reason}{snapshot&&' · Google · '+rank(f.site)}</td></tr>)}
 </tbody></table></div>
 <p className="hint">Scores reflect the share of observed checks that passed. Different page types and missing content affect comparability. Select a site to inspect its own coverage below.</p>
 <div className="jumpDetail"><button type="button" className="outline" onClick={()=>showPanel('Findings')} disabled={sites[selected]?.unavailable}>View fixes</button>
 <button type="button" className="outline" onClick={()=>showPanel('Content plan')} disabled={!sites[selected]?.units?.length}>Ranking &amp; content plan</button></div>
 {sampled&&<PageMatches report={report}/>}
 <details className="panel allChecks"><summary>Compare every check <ChevronDown/></summary>
 <div className="matrix"><table><thead><tr><th>Passing checks / evaluated</th>{sites.map(s=><th key={s.input.target}>{domain(s.input.target)}</th>)}</tr></thead>
 <tbody>{[...new Map(sites.flatMap(s=>s.checks.map(c=>[c.key,c]))).values()].map(c=><tr key={c.key}><td>{c.group} · {c.title}</td>{sites.map(s=>{
 const x=s.checks.find(t=>t.key===c.key)
 return <td key={s.input.target}>{x?<>{x.seen-x.misses.length} / {x.seen} <b>{Math.round(rate(x))}%</b></>:'Unmeasured'}</td>
 })}</tr>)}</tbody></table></div></details>
 <div className="panel gapPanel">
 <h3><BarChart3/> {sampled?'Higher pass rates across the sample':'Where competitors lead'}</h3>
 {!gaps.length&&<p className="hint">{report.unavailable?'Your site could not be measured. Competitor results are available, but differences cannot be calculated.':!report.competitors.length?'No competitor could be measured. See the errors above.':'No comparable higher pass rates were found. Inspect any missing coverage before drawing conclusions.'}</p>}
 {gaps.map(({check:c,median,leads,other})=><details key={c.key}>
 <summary><span className="tag">{c.group}</span><span className="detailname">{c.title}<small>{leads.length} of {other.length} {other.length===1?'competitor':'competitors'} ahead · {c.misses.length} affected {c.key==='sitemap'?'site check':c.misses.length===1?'page':'pages'}</small></span>
 <span className="percent">{Math.round(rate(c))}% vs {Math.round(median)}% median</span><ChevronDown/></summary>
 <div className="evidence"><Instructions check={c} path={c.misses[0][0]}/><h4>Comparison by website</h4>{other.map(p=><div className="rate" key={p.domain}><span>{p.domain}</span><progress max="100" value={p.value}/><b>{Math.round(p.value)}%</b></div>)}
 <h4>Evidence on your site</h4>{c.misses.slice(0,4).map(([path,x])=><div className="observed" key={path}><b>{path}</b>{x}</div>)}
 </div></details>)}
 </div>
 <RankEvidence locked={scope==='keyword'} sites={sites} snapshots={report.snapshots||[]} save={update}/>
 <div id="detail-start"/>
 </div>
}
