from pathlib import Path
f=Path('src/main.jsx')
s=f.read_text().replace("import Sculpture", """import {collect} from './compare.mjs'
import {Comparison,Coverage} from './Comparison'
import Sculpture""").replace('ScanLine,BookOpen','ScanLine,BookOpen,Columns2').replace('orbit-source.json','arviq-source.json')
s=s.replace('const title=r=>','const title=r=>r.competitors?.length?new URL(r.input.target).hostname.replace(/^www\\./,\'\')+\' + \'+r.competitors.length:').replace("className=\"source\">{r.mode",'''className="source">{r.input.compare?<><Columns2/>Compare</>:r.mode''')
s=s.replace("function Report({report:r,action,back,previous}){","""function Report({report:root,action,back,previous,update}){
 const [selected,choose]=state(0)
 const r=selected?root.competitors[selected-1]:root
 return <section className="page report">
 <button className="back" onClick={back}><ArrowLeft/> Back to audits</button>
 <div className="section-title"><h2>{root.input.compare?'Compare websites':<Identity r={root}/>}</h2><div className="actions"><button className="outline" onClick={()=>window.print()}><Printer/>Print / PDF</button><button className="outline" onClick={()=>action('Export JSON',root)}><Download/>JSON</button><button className="primary" onClick={()=>action('Run again',root)}><RefreshCw/>Re-audit</button></div></div>
 {root.input.compare&&<><Comparison report={root} selected={selected} choose={choose} update={update}/><h2 className="siteLabel">{new URL(r.input.target).hostname}</h2></>}
 <SiteReport key={selected} r={r} action={action} previous={selected?null:previous}/>
 </section>
}
function SiteReport({r,action,previous}){""")
a=s.index(' return <section className="page report">',s.index('function SiteReport'))
b=s.index(' <div className="meta">',a)
s=s[:a]+' return <>\n'+s[b:]
s=s.replace(' <div className="hint limits">',' <Coverage site={r}/>\n <div className="hint limits">').replace(' </div></section>\n}\nfunction IntroLoader',' </div></>\n}\nfunction IntroLoader')
s=s.replace(" const [history,save]"," const [compare,setCompare]=state(false),[others,setOthers]=state('')\n const [history,save]")
a=s.index('   const response=await fetch')
b=s.index('   save(prev=>',a)
s=s[:a]+"""   const result=await collect(input,abort.signal,status)
   result.id=crypto.randomUUID()
   for(const peer of result.competitors||[])peer.id=crypto.randomUUID()
"""+s[b:]
s=s.replace('setLimit(i.limit);','setLimit(i.mode===\'github\'?i.limit:10);setOthers(i.others||\'\');setCompare(!!i.compare);')
s=s.replace('report={report} back=',"""report={report} update={snapshots=>{const next={...report,snapshots};setReport(next);save(h=>h.map(r=>r.id===next.id?next:r))}} back=""")
s=s.replace('run({mode,target:values[mode],limit,groups})',"""run({mode,target:values[mode],limit:mode==='live'?'all':limit,groups,compare:mode==='live'&&compare,others:mode==='live'&&compare?others:''})""")
s=s.replace('<div className="segments modes">','<div className="modeLine"><div className="segments modes">')
s=s.replace('</button>)}</div>\n <div className={\'url',"""</button>)}</div>
 {mode==='live'&&<button type="button" disabled={!!busy} className={'compareToggle '+(compare?'on':'')} aria-pressed={compare} onClick={()=>{setCompare(!compare);error('')}}><Columns2/>{compare?'Comparing':'Compare sites'}</button>}</div>
 <div className={'url""")
s=s.replace('>Run audit <ArrowRight/></m.button>}</div>',""">{mode==='live'&&compare?'Compare':'Run audit'} <ArrowRight/></m.button>}</div>
 {mode==='live'&&compare&&!busy&&<div className="otherSites"><label htmlFor="sites">Competitor websites</label><textarea id="sites" value={others} onChange={e=>{setOthers(e.target.value);error('')}} rows="2" placeholder="Paste domains or URLs, one per line"/><small>Each domain gets a whole-site scan. Extra URLs on the same domain add starting paths.</small></div>}""")
s=s.replace('className="wrap stage"',"""className={'wrap stage '+(compare&&mode==='live'?'expand':'')}""")
s=s.replace("limit===1?'Single page':'Up to '+limit+' pages'","'Whole website'")
s=s.replace("<label>{mode==='live'?'Page limit':'Source file limit'}","{mode==='github'&&<label>Source file limit").replace("</option>)}</select></label>","</option>)}</select></label>}")
s=s.replace('Public HTML, same-site links and response timings. Use the IDE skill for Lighthouse.', 'All discoverable public HTML on this host. Keep this tab open until the queue finishes. Dynamic and unlinked routes may need extra URLs.')
s=s.replace("Live audits count observations across sampled HTML pages.","Live audits count observations across discovered HTML pages.")
s=s.replace('value="live">Live URL</option>', 'value="live">Live URL</option><option value="compare">Compare sites</option>').replace("filter==='all'||r.mode===filter","filter==='all'||(r.input.compare?'compare':r.mode)===filter")
s=s.replace("busy.total?' · '+busy.done+' / '+busy.total:''","busy.total?' · '+busy.done+' / '+busy.total+(mode==='live'?' discovered':''):''")
s=s.replace("r.mode==='live'?<><Globe", "r.mode==='live'?<><Globe")
s=s.replace("r.units.map(u=><div className=\"unit\" key={u.path}><b>{u.path}</b>", """r.units.map(u=><div className="unit" key={u.path}><b>{u.path}{u.title&&<small>{u.title}</small>}</b>""")
f.write_text(s)
