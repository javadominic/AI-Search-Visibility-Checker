import {inspect} from '/Users/saeed/.codex/skills/search-visibility/scripts/page.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import {setTimeout as wait} from 'node:timers/promises'
const years=JSON.parse(await readFile('work/ndyears.json','utf8'))
const paths=['/','/events','/teams','/community-guidelines','/robots.txt','/sitemap.xml','/events/', ...Object.keys(years).map(y=>'/events?year='+y),...Object.values(years).flatMap(t=>t.links).flatMap(x=>[x,x.split('?')[0]])]
const data=[]
for (let path of new Set(paths)){
 const url='https://gdgnoida.com'+path
 try {
 const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(12500),headers:{'User-Agent':'SearchVisibility/1.0'}})
 const text=await r.text()
 const p=inspect(text,url)
 data.push({path,status:r.status,redirect:r.headers.get('location'),xrobots:r.headers.get('x-robots-tag'),ogUrls:[...text.matchAll(/property="og:url" content="([^"]+)"/g)].map(x=>x[1]),...p,links:p.links.filter(l=>l.startsWith('https://gdgnoida.com/events/'))})
 if(r.status===429||r.status===503)break
 }catch(e){data.push({path,error:e.message})}
 await writeFile('work/ndcheck.json',JSON.stringify(data))
 await wait(700)
}
console.log(data.length)
