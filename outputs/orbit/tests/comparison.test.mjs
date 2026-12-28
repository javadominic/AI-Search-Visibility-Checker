import test from 'node:test'
import assert from 'node:assert/strict'
import {collect,searchSnapshots} from '../src/compare.mjs'
import {matchPages} from '../src/sampling.mjs'
import {lookupRanks} from '../server/rankings.mjs'

const config={mode:'live',compare:true,target:'one.example',others:'two.example'}
const fresh=()=>new AbortController().signal
const page=(origin,path)=>({href:origin+path,path,links:[],title:path,results:{heading:[true,'1 H1 · '+path],body:[true,'Hello'],title:[true,path]}})
function fake(urls){
 return async({target,batch:{tasks,stage}})=>{
  const origin=new URL(target).origin
  return {origin,maps:['/map'],entries:tasks.map(path=>stage==='maps'?{path,valid:true,urls}:page(origin,path))}
 }
}
const many=[...Array.from({length:300},(_,i)=>'/blog/item-'+i),'/pricing','/services/robotics','/contact','/privacy']
test('smart budget is per site, includes equivalent offerings, avoids boilerplate and leaves full scope uncapped',async()=>{
 for(const size of [15,20,30]){
  const result=await collect({...config,size},fresh(),()=>{},fake(many))
  assert.equal(result.input.scope,'smart')
  for(const s of [result,...result.competitors]){
   assert.equal(s.units.length,size)
   assert.equal(s.coverage.partial,false)
   assert.equal(s.coverage.discovered,305)
   assert.ok(!s.units.some(x=>x.path==='/privacy'))
  }
  const pairs=matchPages(result,result.competitors[0])
  assert.ok(pairs.some(x=>x.a.path==='/services/robotics'&&x.b.path===x.a.path))
 }
 const full=await collect({...config,scope:'full'},fresh(),()=>{},fake(many))
 assert.equal(full.units.length,305)
 const single=await collect({...config,scope:'smart',compare:false,others:''},fresh(),()=>{},fake(many))
 assert.equal(single.units.length,305)
})
test('keyword comparisons use actual page text and URL matches, without inferring a rank',async()=>{
 const result=await collect({...config,scope:'keyword',keyword:'robotics'},fresh(),()=>{},fake(many))
 assert.deepEqual(result.units.map(x=>x.path),['/services/robotics'])
 assert.equal(result.coverage.attempted,15)
 assert.equal(result.snapshots,undefined)
 await assert.rejects(collect({...config,scope:'keyword',keyword:'ballet'},fresh(),()=>{},fake(many)),/No keyword match/)
})
const response={tasks:[{status_code:20000,data:{se:'google',se_type:'organic'},result:[{keyword:'robotics',datetime:'2026-12-01',items:[
 {type:'organic',url:'https://one.example/class',rank_group:2},
 {type:'organic',url:'https://two.example/offering',rank_group:1},
 {type:'organic',url:'https://two.example/filter?q=1',rank_group:3}]}]}]}
test('snapshot limits crawl to observed, query-free URLs and preserves dated evidence',async()=>{
 const [snapshot]=searchSnapshots(response)
 const result=await collect({...config,scope:'keyword',keyword:'robotics',snapshot},fresh(),()=>{},fake(many))
 assert.equal(result.units[0].path,'/class')
 assert.equal(result.competitors[0].units[0].path,'/offering')
 assert.equal(result.competitors[0].coverage.attempted,1)
 assert.equal(result.snapshots[0].when,'2026-12-01')
 await assert.rejects(collect({...config,scope:'keyword',keyword:'other',snapshot},fresh(),()=>{},fake(many)),/snapshot/)
})
test('manual stop keeps the completed portion, skips forward, and finish now retains past sites',async()=>{
 let stop
 const run=await collect({...config,scope:'full',others:'two.example three.example'},fresh(),progress=>{stop=progress.stop},async q=>{
  const batch=await fake(many)(q)
  if(q.batch.stage==='maps')stop(q.target.includes('two.'))
  return batch
 })
 assert.equal(run.units.length,1)
 assert.equal(run.coverage.stopReason,'Site stopped manually')
 assert.equal(run.competitors[0].coverage.stopReason,'Comparison finished early')
 assert.match(run.failedSites[0].reason,/Skipped/)
})
test('time limit interrupts only the current site and keeps earlier pages',async()=>{
 const run=await collect({...config,scope:'full',seconds:.02},fresh(),()=>{},async(q,signal)=>{
  if(q.batch.stage==='maps'&&q.target.includes('one.'))return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))
  return fake(['/next'])(q)
 })
 assert.equal(run.units.length,1)
 assert.equal(run.coverage.stopReason,'Time limit reached')
 assert.equal(run.competitors[0].units.length,2)
})
test('live lookup handles an unconfigured server and returns only normalized observations',async()=>{
 const input={keyword:'robotics',location:'India',language:'en',device:'mobile'}
 await assert.rejects(lookupRanks(input,fresh(),()=>assert.fail(),{}),/DATAFORSEO_LOGIN/)
 const snap=await lookupRanks(input,fresh(),async(url,options)=>{
  assert.equal(JSON.parse(options.body)[0].device,'mobile')
  assert.equal(JSON.parse(options.body)[0].depth,10)
  return {ok:true,json:async()=>response}
 },{DATAFORSEO_LOGIN:'test',DATAFORSEO_PASSWORD:'sample'})
 assert.equal(snap.source,'live')
 assert.equal(snap.rows[0].rank,1)
 assert.doesNotMatch(JSON.stringify(snap),/q=1|sample/)
})
