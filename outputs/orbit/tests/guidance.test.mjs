import test from 'node:test'
import assert from 'node:assert/strict'
import {readPage} from '../skill/scripts/signals.mjs'
import {liveReport,rules} from '../skill/scripts/results.mjs'
import {repair,contentPlan,planIndex,focusReview} from '../skill/scripts/guidance.mjs'
import {groupAdvice,makeBriefReader,planText} from '../src/pageGuidance.mjs'
import {planMarkdown} from '../skill/scripts/plan.mjs'
const site='https://test.example'
function report(){
 const rows=['/','/pricing','/privacy','/about'].map(path=>readPage('<main><h1>Robotics</h1><h2>What is the full cost?</h2><a href="/pricing">Compare plans</a></main>',site+path))
 return liveReport({target:site,groups:['SEO','AEO','GEO']},rows,null,[],{origin:site})
}
test('all checks explain the change and acceptance criteria, conditional dates and lists depend on the page',()=>{
 for(const check of rules){
  const advice=repair(check,'/')
  assert.ok(advice.fix&&advice.verify)
 }
 assert.match(repair({key:'date'},'/privacy').fix,/effective date/)
 assert.match(repair({key:'date'},'/about').fix,/evergreen/)
 assert.match(repair({key:'format'},'/how-it-works').fix,/numbered/)
 assert.match(repair({key:'format'},'/about').fix,/prose/)
})
test('ranking briefs reuse real headings and links without assigning positions',()=>{
 const s=report(),pages=planIndex(s)
 const price=pages.find(x=>x.u.path==='/pricing')
 assert.ok(price.u.linkedFrom.includes('/'))
 const plan=contentPlan(price,pages,s)
 assert.equal(plan.prompts[1].similar,'What is the full cost?')
 assert.match(plan.linking,/Review the link/)
 assert.equal(plan.example,undefined)
 const peer=report()
 peer.input.target='https://peer.example'
 peer.units[1].content.sections=['Can I change my billing period?']
 assert.equal(contentPlan(price,pages,s,[peer]).example.domain,'peer.example')
 assert.ok(planMarkdown(s).includes('How to verify'))
})
test('old saved audits stay usable without a heading outline',()=>{
 const s=report()
 s.units.forEach(x=>{delete x.content;delete x.linkedFrom})
 assert.match(planMarkdown(s),/Re-audit for a fresh outline/)
})

test('focus wording is measured only in recorded fields and respects phrase boundaries',()=>{
 const unit=report().units[0]
 assert.match(focusReview(unit,'Robotics').evidence,/H1/)
 assert.match(focusReview(unit,'full cost').evidence,/section headings/)
 assert.match(focusReview(unit,'robot').evidence,/No exact/)
 assert.equal(focusReview(unit,''),null)
})

test('view all preserves every page and separates fixes that depend on page type',()=>{
 const misses=[['/privacy','missing date'],['/pricing','no time'],['/terms','no date'],['/','no date']]
 const groups=groupAdvice({key:'date',misses})
 assert.equal(groups.length,3)
 assert.deepEqual(groups[0].rows.map(x=>x.index),[0,2])
 assert.match(groups[0].advice.fix,/effective date/)
 assert.match(groups[1].advice.fix,/rates/)
 assert.deepEqual(groups.flatMap(g=>g.rows).sort((a,b)=>a.index-b.index).map(r=>[r.path,r.detail]),misses)
})
test('view all preserves evidence past ten pages and keeps source guidance',()=>{
 const misses=Array.from({length:301},(_,i)=>['/p/'+i,'Evidence '+i])
 const groups=groupAdvice({key:'title',misses},true)
 assert.equal(groups.length,1)
 assert.equal(groups[0].rows.at(-1).detail,'Evidence 300')
 assert.match(groups[0].advice.fix,/deployed page/)
})
test('copy all includes each URL, checks, focus phrase and follow-up without selecting a page',async()=>{
 const s=report(),pages=planIndex(s),read=makeBriefReader(s,pages,[])
 const text=await planText(site,pages,read,'Robotics')
 for(const p of pages)assert.ok(text.split('\n').includes(site+p.u.path))
 for(const section of ['What to publish','How to verify','Follow-up','Focus phrase “Robotics”']){
  assert.equal(text.split(section).length-1,pages.length)
 }
 const single=await planText(site,[pages[0]],read,'')
 assert.equal(single.split('What to publish').length-1,1)
 assert.ok(!single.includes('Focus phrase'))
})
