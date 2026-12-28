import {repair,contentPlan,focusReview} from '../skill/scripts/guidance.mjs'

// A shared recommendation is safe to display once only when both steps match.
export function groupAdvice(check,source=false){
 const groups=new Map()
 check.misses.forEach(([path,detail],index)=>{
  const advice=repair(check,path,source)
  const key=JSON.stringify([advice.fix,advice.verify])
  if(!groups.has(key))groups.set(key,{advice,rows:[]})
  groups.get(key).rows.push({path,detail,index})
 })
 return [...groups.values()]
}

export const followUp='After publishing, re-audit this URL and compare the same checks. Track the same search phrase, device and location over time.'
export const disclaimer='Based on the pages scanned. These suggestions do not predict a Google position.'

// Use the same briefs for reading and copying, including pages outside the current view.
export function makeBriefReader(site,pages,peers){
 const cache=new Map()
 return item=>{
  if(!cache.has(item))cache.set(item,contentPlan(item,pages,site,peers))
  return cache.get(item)
 }
}

export async function planText(origin,items,read,phrase){
 const lines=['Ranking & content plan · '+items.length+(items.length===1?' page':' pages'),disclaimer]
 let start=performance.now()
 for(const item of items){
  const {topic,path,context,caution,first,prompts,example,linking,ongoing}=read(item)
  const focus=focusReview(item.u,phrase)
  lines.push('','— — —','',topic,origin+path,context)
  if(focus)lines.push('','Focus phrase “'+phrase+'”',focus.evidence+' '+focus.action)
  if(caution)lines.push('',caution)
  lines.push('','First change · '+first.title,first.text,'','How to verify',first.verify,'','What to publish')
  for(const p of prompts)lines.push('- '+p.heading+' '+p.detail+(p.similar?' Review the existing section “'+p.similar+'”.':''))
  if(example)lines.push('','Competitor example',example.domain+example.path+' uses the heading “'+example.title+'”. Check whether your readers need that topic. Use your own evidence if they do.')
  lines.push('','Follow-up','- '+linking,'- '+ongoing,'- '+followUp)
  // Yield to input and paint during large exports.
  if(performance.now()-start>12){
   await new Promise(resolve=>setTimeout(resolve,0))
   start=performance.now()
  }
 }
 return lines.join('\n')
}
