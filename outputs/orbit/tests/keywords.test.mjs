import test from 'node:test'
import assert from 'node:assert/strict'
import {collect} from '../src/compare.mjs'
import {uniqueTerms,manualSnapshot,screenshotURLs,googleURL,localeDefaults} from '../src/keywords.mjs'
import {googleRanks} from '../server/rankings.mjs'
import {performanceData,periods} from '../src/searchConsole.mjs'

const signal=new AbortController().signal
test('phrases keep words, punctuation and input order while collapsing duplicate whitespace and case',()=>{
 assert.deepEqual(uniqueTerms(['  After School ', 'after   SCHOOL','shop, Delhi','  ']),['After School','shop, Delhi'])
 assert.equal(new URL(googleURL('C++ & design','en')).searchParams.get('q'),'C++ & design')
 assert.throws(()=>uniqueTerms(['a'.repeat(181)]))
})
test('manual observations preserve position gaps and remove tracking parameters, OCR suggests only',()=>{
 const data=manualSnapshot('example','1. a.example/course\n#3 https://b.example/other?ref=abc#x',localeDefaults)
 assert.equal(data.rows[1].rank,3)
 assert.equal(data.rows[1].url,'https://b.example/other')
 assert.equal(data.rows[1].variant,true)
 assert.equal(data.source,'manual')
 assert.match(data.location,/unspecified/)
 assert.throws(()=>manualSnapshot('test','2 a.example\n1 b.example',localeDefaults))
 assert.throws(()=>manualSnapshot('test','https://user:pass@test.example',localeDefaults))
 assert.deepEqual(screenshotURLs('Google\nhttps://abc.example/robots\nMore results\nwww.b.example › Shop'),['https://abc.example/robots','www.b.example'])
})
test('one request per term, no invented worldwide rank, only organic URLs and no API key in the result',async()=>{
 const input={keyword:'robotics classes',apiKey:'testonly',...localeDefaults}
 const result=await googleRanks(input,signal,async url=>{
  const params=new URL(url).searchParams
  assert.equal(params.get('q'),input.keyword)
  assert(!params.has('location'))
  assert.equal(params.get('no_cache'),'true')
  return {ok:true,json:async()=>({ads:[{position:1,link:'https://example.net'}],organic_results:[{position:2,link:'https://abc.example/page'}]})}
 },{})
 assert.equal(result.location,'Provider default')
 assert.equal(result.rows.length,1)
 assert.equal(result.rows[0].rank,2)
 assert(!JSON.stringify(result).includes(input.apiKey))
 await assert.rejects(googleRanks(input,signal,async url=>{throw Error(url)},{}),e=>!e.message.includes(input.apiKey))
})
test('multi-phrase comparisons reuse identical requests, isolate ranks, preserve stops and survive one missing phrase',async()=>{
 const phrases=['robotics','school','no match']
 const observations=[manualSnapshot(phrases[0],'a.example\nb.example',localeDefaults),manualSnapshot(phrases[1],'b.example\na.example',localeDefaults)]
 const config={mode:'live',compare:true,scope:'keyword',target:'a.example',others:'b.example',phrases,observations}
 let requests=0
 const send=async({target})=>{
  requests++
  return {origin:new URL(target).origin,maps:[],entries:[{href:target,path:'/',links:[],title:'Learning',results:{body:[true,'yes']}}]}
 }
 const result=await collect(config,signal,()=>{},send)
 assert.equal(requests,2)
 assert.equal(result.units[0].match.reason,'Observed organic result #1')
 assert.equal(result.otherPhrases[0].units[0].match.reason,'Observed organic result #2')
 assert.equal(result.missedPhrases[0].keyword,'no match')
 const again=await collect(result.input,signal,()=>{},send)
 assert.deepEqual(again.input.phrases,phrases)
 assert.doesNotThrow(()=>JSON.stringify(again))
})
test('Search Console separates filters from analytics, uses 28-day periods, excludes missing observations from trends',async()=>{
 assert.deepEqual(periods(new Date('2026-12-25T18:00Z')),[{startDate:'2026-11-25',endDate:'2026-12-22'},{startDate:'2026-10-28',endDate:'2026-11-24'}])
 const config={country:'IND',device:'MOBILE',property:'sc-domain:example.org',token:'test',signal}
 let i=0
 const result=await performanceData(config,async(path,token,signal,body)=>{
  assert.match(path,/sc-domain%3Aexample.org/)
  assert.deepEqual(body.dimensionFilterGroups[0].filters.map(x=>x.expression),['IND','MOBILE'])
  const current=i++%2===0
  const row=(name,position)=>({keys:[name],position,clicks:1,impressions:100,ctr:0.01})
  return {rows:[row('a',current?5:7),row('b',current?23:3),...(current?[row('c',1)]:[])]}
 })
 assert.equal(result.filters.country,'IND')
 assert.equal(result.filters.device,'MOBILE')
 assert.equal(result.opportunities.length,1)
 assert.equal(result.opportunities[0].ctr,1)
 assert.equal(result.gaining[0].gain,2)
 assert.equal(result.losing[0].gain,-20)
 assert.equal(result.country[2].gain,null)
 assert.equal(i,8)
})
