import {openBrowser} from '/Users/saeed/.codex/skills/search-visibility/scripts/browser.mjs'
import {writeFile} from 'node:fs/promises'
const browser=await openBrowser()
try{
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'Asia/Kolkata',locale:'en-IN',serviceWorkers:'block'})
const p=await ctx.newPage()
const base='https://gdgnoida.com'
for (const path of ['/','/events','/events/data-and-ai-nexus-8-0','/teams','/community-guidelines']){
 try{
 const n=path==='/'?'home':path.split('/').at(-1)
 const res=await p.goto(base+path,{waitUntil:'domcontentloaded',timeout:30000})
 await p.waitForTimeout(5600)
 const data=await p.evaluate(()=>{
 const $=s=>[...document.querySelectorAll(s)]
 return {url:location.href,title:document.title,meta:$('meta[property="og:url"],link[rel=canonical],meta[name=description]').map(x=>x.href||x.content),headings:$('h1,h2,h3').map(x=>x.innerText),anchors:$('a[href]').map(a=>[a.innerText.slice(0,50),a.getAttribute('href')]).filter(a=>!a[1].startsWith('mailto:')),ids:$('[id]').map(x=>x.id), buttons:$('button').map(x=>x.innerText||x.ariaLabel),text:document.body.innerText}
 })
 await writeFile('work/nd-'+n+'.json',JSON.stringify(data,null,2))
 await p.screenshot({path:'work/nd-'+n+'.png'})
 console.log(n,res.status(),data.meta,data.headings.slice(0,4),data.ids.slice(0,16))
 if(n==='home'){
 for(const id of ['about','contact','faqs','privacy','terms','cookies']){
 const a=p.locator('a[href="/#'+id+'"]').last()
 if(await a.count()){
 await a.click({timeout:3000}).catch(()=>{})
 await p.waitForTimeout(500)
 console.log(id,await p.evaluate(id=>[location.hash,document.getElementById(id)?.tagName||null,scrollY],id))
 }
 }
 await p.locator('#about').first().scrollIntoViewIfNeeded({timeout:3000}).catch(()=>{})
 await p.waitForTimeout(2200)
 await p.screenshot({path:'work/nd-about.png'})
 }
 }catch(e){console.log(e.message.slice(0,120))}
}
}finally{await browser.close()}
