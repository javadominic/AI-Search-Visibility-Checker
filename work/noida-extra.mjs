import {openBrowser} from '/Users/saeed/.codex/skills/search-visibility/scripts/browser.mjs'
import {writeFile} from 'node:fs/promises'
const b=await openBrowser(),base='https://gdgnoida.com'
try{
const ctx=await b.newContext({viewport:{width:1440,height:960},timezoneId:'Asia/Kolkata'})
const p=await ctx.newPage()
const go=async url=>{const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:35000});await p.waitForTimeout(4200);return r.status()}
await go(base+'/events')
const years={}
for (const year of [2026,2025,2024,2023,2022]){
 if (year!==2026) await p.getByRole('button',{name:String(year),exact:true}).first().click({timeout:4500})
 await p.waitForTimeout(1200)
 years[year]=await p.evaluate(()=>({url:location.href,links:[...new Set([...document.querySelectorAll('a[href^="/events/"]')].map(a=>a.getAttribute('href')))],hero:document.body.innerText.slice(0,310)}))
 console.log(year,years[year].url,years[year].links.length,years[year].links[0])
 await writeFile('work/ndyears.json',JSON.stringify(years,null,2))
}
await go(base)
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
await p.waitForTimeout(1800)
for(const id of ['contact','faqs','privacy','terms','cookies','about']){
 const a=p.locator('a[href="/#'+id+'"]').last()
 await a.click({timeout:3500}).catch(e=>console.log(id,e.message.slice(-175)))
 await p.waitForTimeout(1000)
 console.log(id,await p.evaluate(id=>[location.hash,document.getElementById(id)?.tagName||null,scrollY,!!document.querySelector('dialog[open],[aria-modal=true]')],id))
}
console.log('commudle',await go('https://www.commudle.com/communities/gdg-noida'),p.url().split('?')[0],(await p.locator('body').innerText()).slice(0,450))
}finally{await b.close()}
