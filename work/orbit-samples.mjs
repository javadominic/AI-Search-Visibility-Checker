import {run} from '../outputs/orbit/server/audit.mjs'
import {readPage,liveReport} from '../outputs/orbit/skill/scripts/signals.mjs'
import fs from 'node:fs'
const samples=[]
for(const [name,host] of [['noida','gdgnoida.com'],['arviq-recheck','www.arviqdigitalsolution.live']]){
 const path='work/'+name
 const d=JSON.parse(fs.readFileSync(path+'/audit.json'))
 const items=d.pages.map(p=>p.raw?readPage(fs.readFileSync(path+'/evidence/'+p.evidence+'.html.txt','utf8'),p.url,{status:p.status,bytes:p.bytes,ms:p.headersMs,blocked:[],robots:p.headers['x-robots-tag']}):{href:p.url,path:p.path,status:p.status})
 const r=liveReport({mode:'live',target:'https://'+host+'/',groups:['SEO','AEO','GEO'],limit:name==='noida'?10:20},items,[!!d.sitemapURLs.length,d.sitemapURLs.length+' sitemap URLs found'],['Saved HTML sample from the original audit. Browser measures below use separate Lighthouse runs.'])
 r.date=d.started
 const perf=d.pages[0].performance
 r.lab=['mobile','desktop'].map(k=>({device:k,...perf[k].lab.median}))
 samples.push(r)
}
const r=await run({mode:'github',target:'vercel/nextjs-portfolio-starter',limit:10},AbortSignal.timeout(90000),console.log)
samples.splice(1,0,r)
for(const [i,s] of samples.entries()){ s.id='example-'+i;s.sample=true;console.log(s.date,s.scores,s.units.length)}
fs.writeFileSync('outputs/orbit/public/examples.json',JSON.stringify(samples))
