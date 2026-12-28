import test from 'node:test'
import assert from 'node:assert/strict'
import {prepare,parseMap} from '../server/audit.mjs'
import {discover,publicPath} from '../skill/scripts/discovery.mjs'
import {rate,gapList,targets,searchSnapshots,pageGaps} from '../src/compare.mjs'
import {sendReport} from '../server/transport.mjs'

const origin='https://site.example'
const make=path=>({path,href:origin+path,title:path,status:200,links:[],results:{title:[true,path],body:[true,'text']}})
test('site-wide discovery traverses child maps beyond old caps, deduplicates routes and retries batch tails',async()=>{
 const input=prepare({target:origin+'/deep',mode:'live',limit:10})
 assert.equal(input.limit,'all')
 const calls=[]
 const report=await discover(input,async({batch:b})=>{
  calls.push(b)
  const entries=b.tasks.slice(0,5).map(path=>{
   if(path==='/map')return {path,valid:true,maps:['/a','/b','/c','/d','/map']}
   if(b.stage==='maps')return {path,valid:true,urls:path==='/d'?Array.from({length:2071},(_,i)=>'/item/'+i):['/deep','/']}
   if(path==='/item/2070')return {...make(path),links:[origin+'/tail',origin+'/']}
   if(path==='/tail')return {...make(path),title:'/deep',links:[origin+'/deep']}
   return make(path)
  })
  return {entries,origin,maps:['/map']}
 })
 assert.equal(report.units.length,2074)
 assert.equal(report.coverage.sitemaps,5)
 assert.equal(report.coverage.partial,false)
 assert.equal(report.checks.find(c=>c.key==='unique').misses.length,2)
 assert.ok(calls.every(c=>c.tasks.length<=8))
})
test('a rate limit, error or query exclusion leaves partial coverage',async()=>{
 const report=await discover({target:origin},async()=>({origin,entries:[{...make('/'),links:[origin+'/later',origin+'/dir?x=1']}],maps:[],stopped:true}))
 assert.equal(report.coverage.remaining,1)
 assert.equal(report.coverage.queryPaths,1)
 assert.ok(report.coverage.partial)
 assert.equal(publicPath('https://other.example/x',origin),undefined)
 assert.equal(publicPath('/logout',origin),undefined)
})
test('sitemap parser separates nested and image locations',()=>{
 assert.deepEqual(parseMap('<urlset><url><loc>/a</loc><image:image><image:loc>/icon</image:loc></image:image></url></urlset>').urls,['/a'])
 assert.deepEqual(parseMap('<sm:sitemapindex><sm:sitemap><sm:loc>/deep.xml.gz</sm:loc></sm:sitemap></sm:sitemapindex>').maps,['/deep.xml.gz'])
 const sent=[]
 sendReport({entries:[{urls:Array.from({length:3000},(_,i)=>'/'+i)}]},e=>sent.push(e))
 assert.equal(sent.flatMap(e=>e.part?.values||[]).length,3000)
})
test('competitor comparison deduplicates domains and counts only applicable checks',()=>{
 assert.equal(targets('site.example','www.site.example/a, b.example c.example').length,3)
 const site=n=>({input:{target:origin},checks:[{key:'title',seen:4,misses:Array(n).fill(['/',''])}]})
 assert.equal(rate(undefined),null)
 const [gap]=gapList(site(3),[site(1),site(0),{input:{target:origin},checks:[]}])
 assert.equal(gap.median,87.5)
 assert.equal(gap.leads.length,2)
})
test('rank importer excludes ads, rejects missing observations and requires exact page evidence',()=>{
 assert.throws(()=>searchSnapshots({tasks:[]}))
 const [snap]=searchSnapshots({tasks:[{status_code:20000,data:{se:'google',se_type:'organic'},result:[{keyword:'test',datetime:'2026-10-01',items:[{type:'paid',rank_group:1,url:origin},{type:'organic',rank_group:1,url:'https://other.example/'},{type:'organic',rank_group:4,url:origin+'/deep'}]}]}]})
 assert.deepEqual(snap.rows.map(x=>x.rank),[1,4])
 const own={origin,units:[{path:'/deep',evaluated:['title']}],checks:[{key:'title',misses:[['/deep','missing']]}]}
 const leader={origin:'https://other.example',units:[{path:'/',evaluated:['title']}],checks:[{key:'title',misses:[]}]}
 assert.equal(pageGaps(own,leader,snap).length,1)
 leader.units=[]
 assert.equal(pageGaps(own,leader,snap).length,0)
})

import {readPolicy} from '../server/audit.mjs'
import {collect,draftSites} from '../src/compare.mjs'

test('an HTML fallback at robots.txt is a coverage warning and readable rules still apply',()=>{
 const html='<!doctype html>\n<html><title>Site</title></html>'
 const result=readPolicy(origin,{status:200,text:html})
 assert.match(result.warning,/HTML/)
 assert.equal(result.policy.isAllowed(origin+'/','ArviqVisibilityChecker'),true)
 const mixed=readPolicy(origin,{status:200,text:html+'\nUser-agent: *\nDisallow: /private\nAllow: /private/public'})
 assert.equal(mixed.policy.isDisallowed(origin+'/private','ArviqVisibilityChecker'),true)
 assert.equal(mixed.policy.isAllowed(origin+'/private/public','ArviqVisibilityChecker'),true)
 assert.throws(()=>parseMap(html),/web page/)
 assert.equal(publicPath('/downloads/app.apk',origin),undefined)
})
test('unavailable robots and challenge pages still stop that site',()=>{
 for(const status of [401,403,429,500,503])assert.throws(()=>readPolicy(origin,{status}),/paused/)
 assert.throws(()=>readPolicy(origin,{status:200,text:'<title>Just a moment...</title>'}),/challenge/)
 for(const status of [404,410])assert.ok(readPolicy(origin,{status}).policy)
})
test('reference site failure preserves the other sites without assigning the wrong owner',async()=>{
 const result=await collect({target:origin,others:'other.example third.example',mode:'live',compare:true},new AbortController().signal,()=>{},async q=>{
  const host=new URL(q.target).origin
  if(host===origin)throw Error('Crawl paused')
  return {origin:host,entries:[{...make('/'),href:host+'/'}],maps:[]}
 })
 assert.equal(result.input.target,origin+'/')
 assert.equal(result.unavailable,'Crawl paused')
 assert.deepEqual(result.scores,{})
 assert.equal(result.competitors.length,2)
 assert.deepEqual(gapList(result,result.competitors),[])
})
test('a comparison link only prefills public domain names',()=>{
 assert.deepEqual(draftSites('#sites=a.example,b.example'),['https://a.example','https://b.example'])
 assert.deepEqual(draftSites('#sites=a.example/secret'),[])
})
