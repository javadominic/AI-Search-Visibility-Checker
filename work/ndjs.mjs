import {openBrowser} from '/Users/saeed/.codex/skills/search-visibility/scripts/browser.mjs'
const b=await openBrowser()
try{
const ctx=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},isMobile:true})
const p=await ctx.newPage()
for(const name of ['home','events','events/data-and-ai-nexus-8-0']){
 const r=await p.goto('https://gdgnoida.com/'+(name==='home'?'':name),{waitUntil:'domcontentloaded',timeout:30000})
 await p.waitForTimeout(2400)
 console.log(name,r.status(),(await p.locator('body').innerText()).slice(0,190),await p.locator('a[href^="/events/"]').count())
 await p.screenshot({path:'work/nojs-'+name.split('/').at(-1)+'.png'})
}
}finally{await b.close()}
