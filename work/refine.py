from pathlib import Path
f=Path('skill/scripts/discovery.mjs')
s=f.read_text().replace("const input={...config,mode:'live',limit:config.limit||'all',groups:config.groups||['SEO','AEO','GEO']}","const input={...config,mode:'live',limit:'all',groups:config.groups||['SEO','AEO','GEO']}").replace(" const budget=input.limit==='all'?Infinity:input.limit\n","").replace(" if(budget===Infinity)add('/')"," add('/')").replace('  if(!isMap&&pos>=budget)break\n','').replace('pages.slice(pos,Math.min(pos+8,budget))','pages.slice(pos,pos+8)')
s=s.replace(' const coverage={discovered:',""" const empty=items.filter(x=>x.results&&!x.results.body[0]).length
 const coverage={empty,discovered:""").replace("partial:stopped||remaining>0", "partial:!!empty||excluded.size>0||stopped||remaining>0")
s=s.replace(" const remaining=pages.length-pos",""" const redirects=new Map(items.filter(i=>i.redirect).map(i=>[i.href,i.redirect]))
 for(const [from,target] of redirects){
  const seen=new Set([from]);let url=target
  while(redirects.has(url)&&!seen.has(url)){seen.add(url);url=redirects.get(url)}
  if(seen.has(url))issues.push({path:new URL(from).pathname,reason:'Redirect loop'})
 }
 const remaining=pages.length-pos""")
f.write_text(s)
f=Path('src/compare.mjs')
s=f.read_text().replace(' const reports=[],failures=[]',""" const urls=(config.extra||'').trim().split(/\\s+/).filter(Boolean)
 const buckets=new Map(sites.map(site=>[domain(site.target),site]))
 for(const url of urls){
  const u=address(url)
  const site=buckets.get(domain(u.href))
  if(!site)throw Error('Add '+u.hostname+' as a comparison site before including its URLs.')
  site.seeds.push(u.pathname)
 }
 const reports=[],failures=[]""").replace("others:config.others||'',compare:","others:config.others||'',extra:config.extra||'',compare:")
s=s.replace(" let rest='',result"," let rest='',result\n const pieces=new Map()").replace('     if(rec.report)result=rec.report','     if(rec.report)result=rec.report')
s=s.replace("   if(rec.report)result=rec.report","""   if(rec.part) {
    const {i,key,values}=rec.part
    const name=i+':'+key
    if(!pieces.has(name))pieces.set(name,[])
    pieces.get(name).push(...values)
   }else if(rec.report)result=rec.report""")
s=s.replace(" return result\n}", """ for(const [name,values] of pieces){
  const [i,key]=name.split(':')
  result.entries[Number(i)][key]=values
 }
 return result
}""")
f.write_text(s)
f=Path('src/main.jsx')
s=f.read_text().replace("const [compare,setCompare]=state(false),[others,setOthers]=state('')","const [compare,setCompare]=state(false),[others,setOthers]=state(''),[extra,setExtra]=state('')")
s=s.replace("setOthers(i.others||'');","setOthers(i.others||'');setExtra(i.extra||'');").replace("compare:mode==='live'&&compare,others:","extra:mode==='live'?extra:'',compare:mode==='live'&&compare,others:")
s=s.replace(" {areas.map(a=><label key={a}>",""" {mode==='live'&&<div className="otherSites"><label htmlFor="inventory">Additional public URLs (optional)</label><textarea id="inventory" rows="2" value={extra} onChange={e=>setExtra(e.target.value)} placeholder="Paste a list of full URLs, one per line"/><small>Include pages behind JavaScript, or unlinked pages from a CMS. Use only domains in this audit. Omit query strings.</small></div>}
 {areas.map(a=><label key={a}>""")
s=s.replace("className=\"scope-counts\"", "className=\"scope-counts\"")
f.write_text(s)
f=Path('src/Comparison.jsx')
s=f.read_text().replace("const empty=site.checks.find(x=>x.key==='body')?.misses.length","const empty=c.empty")
s=s.replace('Verify with the browser skill or add known URLs to the crawl.', 'Use the browser skill and paste missing public URLs into Audit settings.')
s=s.replace('<div className="panel gapPanel">','''<details className="panel allChecks"><summary>Compare every check <ChevronDown/></summary>
 <div className="matrix"><table><thead><tr><th>Passing checks / evaluated</th>{sites.map(s=><th key={s.input.target}>{domain(s.input.target)}</th>)}</tr></thead>
 <tbody>{[...new Map(sites.flatMap(s=>s.checks.map(c=>[c.key,c]))).values()].map(c=><tr key={c.key}><td>{c.group} · {c.title}</td>{sites.map(s=>{
 const x=s.checks.find(t=>t.key===c.key)
 return <td key={s.input.target}>{x?<>{x.seen-x.misses.length} / {x.seen} <b>{Math.round(rate(x))}%</b></>:'Unmeasured'}</td>
 })}</tr>)}</tbody></table></div></details>
 <div className="panel gapPanel">''')
s=s.replace('className="matrix"><table><thead><tr><th>Website','className="matrix siteMatrix"><table><thead><tr><th>Website')
s=s.replace('<div id="detail-start"/>','<div id="detail-start"/>')
f.write_text(s)
