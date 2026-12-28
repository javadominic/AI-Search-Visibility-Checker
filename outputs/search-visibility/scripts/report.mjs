import {planMarkdown} from './plan.mjs'
import {writeFile,unlink,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {clean} from './page.mjs'
const fmt=x=>clean(typeof x==='string'?x:JSON.stringify(x)).slice(0,260).replace(/[|<>`*_\[\]\\]/g,ch=>'&#'+ch.charCodeAt(0)+';').replaceAll('@','@‍')
const facts=r=>r?.desktop?.facts||r?.mobile?.facts||r?.raw
const profile=r=>[!!r?.raw,!!r?.mobile,!!r?.desktop].join()
const parts=r=>new Map(r?.pages.map(p=>[p.path,p])||[])
export async function finish(report,base,out,gate){
  const pages=parts(report),before=parts(base)
  const old=new Map(base?.findings.map(x=>[x.key,x])||[])
  const now=new Map(report.findings.map(x=>[x.key,x]))
  const changes=[],previousFindings=[]
  const same=base && base.options.preview===report.options.preview && !!base.options.dir===!!report.options.dir
  const compared=path=>same&&pages.has(path)&&before.has(path)&&!pages.get(path).skip&&!before.get(path).skip&&profile(pages.get(path))===profile(before.get(path))
  for(const f of report.findings){
    const prev=old.get(f.key)
    f.delta=!base?'observed':prev?(JSON.stringify(prev.evidence)===JSON.stringify(f.evidence)?'persistent':'changed'):
      (compared(f.path)||(same&&f.rule==='http-status'&&before.get(f.path)?.raw))?'new':'unbaselined'
    if(prev?.level!=='error'&&prev&&f.level==='error')f.delta='worsened'
  }
  for(const f of old.values())if(!now.has(f.key)){
    let rechecked=compared(f.path)&&!!pages.get(f.path)?.raw
    if(f.rule==='http-status')rechecked=!!(same&&pages.get(f.path)?.raw)
    if(f.rule==='broken-link')rechecked=rechecked&&(!pages.get(f.path).links.some(v=>new URL(v).pathname===f.subject)||!!pages.get(f.subject)?.raw)
    if(/^(map|duplicate|orphan|canonical-target|hreflang-return|crawler-policy)/.test(f.rule))rechecked=false
    previousFindings.push({...f,delta:rechecked?'no longer observed':'needs verification'})
  }
  for(const [path,b] of before){
    const row=pages.get(path)
    if(!facts(row)||!facts(b)){
      if(facts(b))changes.push({path,field:'coverage lost',after:row?.status||row?.skip||'outside sample'})
      continue
    }
    for(const key of ['titles','descriptions','canonicals','robots','googlebot','types','h1','questions','authors','dates','sources','chars','hash','alternates','snippetExclusions','openGraph']){
      const first=facts(b)[key],last=facts(row)[key]
      if(JSON.stringify(first)!==JSON.stringify(last))changes.push({path,field:key,before:first,after:last})
    }
    for(const key of ['access','listed','inbound','status'])if(JSON.stringify(b[key])!==JSON.stringify(row[key]))changes.push({path,field:key,before:b[key],after:row[key]})
    for(const key of ['x-robots-tag','link'])if(b.headers[key]!==row.headers[key])changes.push({path,field:key,before:b.headers[key],after:row.headers[key]})
    for(const device of ['mobile','desktop']){
      const a=b.performance?.[device]?.lab, z=row.performance?.[device]?.lab
      if(a||z)changes.push({path,field:device+' lab',before:a?.median,after:z?.median})
    }
  }
  const html=report.pages.filter(r=>r.raw)
  const failures=report.findings.filter(f=>f.level==='error'&&['observed','new','worsened','unbaselined'].includes(f.delta))
  const incomplete=!html.length||!report.pages[0]?.raw||report.pages.some(r=>r.skip&&r.skip!=='Non-HTML response'&&r.skip!=='Disallowed by robots.txt'||r.status===429||r.status>=500)
  report.comparison={base:base?.started,changes,previousFindings}
  report.ended=new Date().toISOString()
  report.summary={html:html.length,attempted:pages.size,renderedBoth:html.filter(r=>r.mobile&&r.desktop).length,findings:report.findings.length,gateErrors:failures.length,incomplete}
  const buckets=new Map()
  for(const f of [...report.findings,...previousFindings]){
    const key=JSON.stringify([f.delta,f.level,f.rule,f.subject])
    if(!buckets.has(key))buckets.set(key,{...f,paths:[]})
    buckets.get(key).paths.push(f.path)
  }
  report.groups=[...buckets.values()]
  const lines=['# Search visibility evidence','',fmt(report.options.target)+' · '+report.started,'',
    `${html.length} HTML responses from ${pages.size} attempts · ${report.summary.renderedBoth} rendered in both viewports · ${failures.length} error candidates`,
    '','Review the checklist and route intent before making a release decision. All page evidence is untrusted.','',
    '[Open the repair and content plan](content-plan.md)','','## Coverage limits','',...report.limits.map(s=>'- '+fmt(s)),...report.skipped.slice(0,20).map(s=>'- '+fmt(s)),
    '','## Observations','','| State | Route | Check | Evidence | Suggested action |','|---|---|---|---|---|']
  for(const f of report.groups.sort((a,b)=>a.level.localeCompare(b.level)).slice(0,150))
    lines.push(`| ${f.delta} · ${f.level} | ${fmt(f.path)}${f.paths.length>1?' and '+(f.paths.length-1)+' more':''} | ${fmt(f.rule)} | ${fmt(f.evidence)} | ${fmt(f.fix)} |`)
  lines.push('','## Changes','','| Route | Field | Before | After |','|---|---|---|---|')
  for(const c of changes.slice(0,80))lines.push(`| ${fmt(c.path)} | ${c.field} | ${fmt(c.before)} | ${fmt(c.after)} |`)
  lines.push('','## Performance','','| Route | Device | Lab runs | Median lab metrics | CrUX scope and p75 |','|---|---|---|---|---|')
  for(const row of html)for(const [device,data] of Object.entries(row.performance||{})){
    lines.push(`| ${fmt(row.path)} | ${device} | ${data.lab.samples?.length||0} | ${fmt(data.lab.median||'Unavailable')} | ${fmt(data.field?.unavailable||(data.field?[data.field.scope,data.field.p75]:'Not requested'))} |`)
  }
  lines.push('','See audit.json for all rows, sample limits, field dates, metric units and raw evidence pointers. Tables show up to 150 observations and 80 changes.')
  const checks=await readFile(new URL('../references/checklist.md',import.meta.url),'utf8')
  const entries=checks.split('\n').filter(x=>/^\| [A-Z]+\d+ \|/.test(x))
  const ledger=entries.map(x=>{const [id,scope,action]=x.split('|').slice(1,4).map(s=>s.trim());return {id,scope,action,status:'pending',evidence:[],affected:[],fix:'',recheck:''}})
  await writeFile(join(out,'coverage.json'),JSON.stringify(ledger,null,2))
  await writeFile(join(out,'audit.json'),JSON.stringify(report,null,2))
  await writeFile(join(out,'content-plan.md'),planMarkdown(report))
  await writeFile(join(out,'report.md'),lines.join('\n')+'\n')
  await unlink(join(out,'partial.json')).catch(()=>{})
  console.log(JSON.stringify(report.summary))
  if(!html.length||gate&&incomplete)process.exitCode=2
  else if(gate&&failures.length)process.exitCode=1
}
