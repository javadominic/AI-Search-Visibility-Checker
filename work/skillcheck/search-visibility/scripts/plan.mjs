import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {planIndex,contentPlan,repair} from './guidance.mjs'

const checkNames={
 'title-missing':'title','title-multiple':'title','title-brand-review':'title','title-suffix':'title',
 'duplicate-title':'unique','broken-link':'links','index-control':'index','canonical-missing':'canonical',
 'canonical-conflict':'canonical','share-image':'social','jsonld-invalid':'schema','snippet-control':'snippet',
 language:'lang',heading:'heading',description:'description',zoom:'zoom',alt:'alt'
}
function siteFrom(report){
 if(report.mode==='live'&&report.units?.length&&report.checks)return report
 if(!report.pages||!report.options?.target)throw Error('Use audit.json from a site or build audit, or an exported live web report.')
 const failures=new Map()
 for(const f of report.findings){
  const key=checkNames[f.rule]
  if(!key)continue
  if(!failures.has(key))failures.set(key,{key,title:f.rule.replaceAll('-',' '),misses:[]})
  failures.get(key).misses.push([f.path])
 }
 const units=report.pages.filter(p=>p.raw).map(p=>{
  const facts=p.desktop?.facts||p.mobile?.facts||p.raw
  return {path:p.path,title:facts.titles[0],content:{heading:facts.h1[0],sections:facts.headings.filter(x=>!facts.h1.includes(x)).slice(0,10),chars:facts.chars}}
 })
 return {input:{target:report.options.target},units,checks:[...failures.values()]}
}
const escape=text=>String(text||'').replace(/\s+/g,' ').replace(/[<>|*_#\[\]\\`]/g,c=>'&#'+c.charCodeAt(0)+';')
export function planMarkdown(report,competitors=[]){
 const site=siteFrom(report)
 const peers=[...(report.competitors||[]),...competitors.map(siteFrom)]
 const index=planIndex(site)
 const lines=['# Ranking and content plan','',escape(site.input.target),'',
  'Review suggestions against the source pages. Coverage is limited to this run. No search positions are inferred.','']
 if(!index.length)lines.push('No HTML was available to plan against.')
 for(const check of site.checks.filter(c=>c.misses.length)){
  const path=check.misses[0][0]
  const steps=repair(check,path)
  lines.push('## '+escape(check.title)+' · '+escape(path),'','**How to fix**  ',escape(steps.fix),'','**How to verify**  ',escape(steps.verify),'')
 }
 // Bound related-page comparisons on very large inventories. Every route still gets a brief.
 const candidates=index.slice(0,100)
 const sampledPeers=peers.map(p=>({...p,units:p.units.slice(0,100)}))
 if(index.length>100||peers.some(p=>p.units.length>100))lines.push('Link and competitor examples use up to 100 candidate pages per site.','')
 for(const item of index){
  const plan=contentPlan(item,candidates,site,sampledPeers)
  lines.push('## '+escape(plan.path)+' · '+escape(plan.topic),'',escape(plan.context),'')
  if(plan.caution)lines.push(escape(plan.caution),'')
  lines.push('**Start here**  ',escape(plan.first.text),'','**What to publish**','')
  for(const prompt of plan.prompts)lines.push('- **'+escape(prompt.heading)+'** '+escape(prompt.detail)+(prompt.similar?' Review “'+escape(prompt.similar)+'”.':''))
  if(plan.example)lines.push('','Compare with “'+escape(plan.example.title)+'” on '+escape(plan.example.domain+plan.example.path)+'. Confirm relevance before adding a section.')
  lines.push('','**Internal links**  ',escape(plan.linking),'','**Keep improving**  ',escape(plan.ongoing),'','**How to verify**  ',escape(plan.first.verify),'')
 }
 return lines.join('\n')+'\n'
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [site,...peers]=await Promise.all(process.argv.slice(2).map(async file=>JSON.parse(await readFile(file,'utf8'))))
 if(!site)throw Error('Pass audit.json followed by optional competitor audit files.')
 process.stdout.write(planMarkdown(site,peers))
}
