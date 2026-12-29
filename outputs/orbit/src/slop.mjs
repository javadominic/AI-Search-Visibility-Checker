// Browser-facing slop helpers. No Node, no network — the engine is pure.
import {analyzeText,siteSlop} from '../skill/scripts/slop.mjs'
import {summarize} from '../skill/scripts/results.mjs'

// Build a report in the same shape as a live/github audit, from pasted text only.
export function textReport(text){
 const slop=analyzeText(text)
 const strong=(slop.wordCounts||[]).filter(w=>w.tier<=2)
 const results={
  text:slop.short?null:[slop.level==='clean'||slop.level==='low',slop.level+' slop risk · score '+slop.score+(slop.partial?' · cross-language':'')],
  vocab:slop.short?null:[!strong.length,strong.length?strong.slice(0,5).map(w=>'"'+w.word+'"').join(', '):'No strong buzzwords detected'],
  phrases:slop.short?null:[!(slop.phraseList||[]).length,(slop.phraseList||[]).slice(0,5).map(h=>'"'+h.phrase+'"').join(', ')||'No cliché phrases detected'],
  invisible:[!(slop.invisible||[]).some(x=>x.severity==='critical'),(slop.invisible||[]).filter(x=>x.severity==='critical').map(x=>x.label+' ×'+x.count).join(', ')||'No hidden characters']
 }
 return summarize({target:'Pasted text',mode:'text',groups:['SLOP']},[{path:'Pasted text',results}],
  'text',['Analyzed locally in this browser. No crawl and no network request was made.'],{slop})
}

// Normalize the different slop shapes (full analyzeText vs siteSlop vs per-unit compact)
// into one object the panel can render.
const DIMS=['Vocabulary','Phrases','Structure','Diversity','Substance']
function dimsOf(s){
 const src=s.dimensions||s.dims||[]
 return DIMS.map(name=>{
  const d=src.find(x=>x.name===name)
  return {name,score:d?.score??0,note:d?.note?.[0]||d?.details?.[0]}
 })
}
export function panelData(report){
 if(!report)return null
 if(report.mode==='text'){
  const s=report.slop
  if(!s)return null
  return{
   score:s.score,level:s.level,lang:s.lang,partial:s.partial,short:s.short,pages:1,
   dims:dimsOf(s),words:s.wordCounts||[],phrases:s.phraseList||[],
   invisible:s.invisible||[],layout:[],notes:s.notes||[],stats:s.stats,worst:null
  }
 }
 const units=(report.units||[]).filter(u=>u.slop&&!u.slop.short)
 const agg=siteSlop(report.units||[])
 if(!agg)return null
 // Average the five dimensions across the scored pages.
 const dims=DIMS.map(name=>{
  const vals=units.map(u=>(u.slop.dimensions||u.slop.dims||[]).find(d=>d.name===name)?.score??0)
  return{name,score:Math.round(vals.reduce((a,b)=>a+b,0)/Math.max(1,vals.length))}
 })
 return{
  score:agg.score,level:agg.level,lang:null,partial:units.some(u=>u.slop.partial),pages:agg.pages,
  dims,words:agg.topWords||[],phrases:agg.topPhrases||[],invisible:[],layout:agg.layout||[],
  notes:agg.invisiblePages?['Invisible characters detected on '+agg.invisiblePages+' page'+(agg.invisiblePages>1?'s':'')]:[],
  worst:agg.worst||null
 }
}
