import {openBrowser} from '/Users/saeed/.codex/skills/search-visibility/scripts/browser.mjs'
import {writeFile} from 'node:fs/promises'
const browser=await openBrowser()
try{
 const ctx=await browser.newContext({viewport:{width:1366,height:850},timezoneId:'Asia/Kolkata',locale:'en-IN'})
 const p=await ctx.newPage()
 const res=await p.goto('https://gdg.community.dev/events/details/google-gdg-cloud-new-delhi-presents-aimanthan-20/?utm_source=techsnap&utm_medium=referral&utm_campaign=events&utm_content=aimanthan-2-0-1fe37718',{waitUntil:'domcontentloaded',timeout:45000})
 const raw=await res.text()
 await writeFile('work/gdg-utm.html',raw)
 await p.waitForTimeout(4800)
 const title=await p.title()
 console.log(res.status(), res.headers()['x-robots-tag'],title,p.url().includes('utm_source'),await p.locator('link[rel=canonical]').evaluateAll(es=>es.map(e=>e.href)))
 await writeFile('work/gdg-dom.html',await p.content())
 await writeFile('work/gdg-view.txt',await p.locator('body').innerText())
 await p.screenshot({path:'work/gdg-page.png',fullPage:true})
 const btn=p.getByText(/^Get tickets$/i).first()
 if(await btn.isVisible()){
  console.log(await btn.evaluate(x=>[x.tagName,x.getAttribute('href'),x.getAttribute('type')]))
  if(await btn.evaluate(x=>!x.closest('form')&&!x.closest('a[href^="http"]'))){
    await btn.click({timeout:5000})
    await p.waitForTimeout(2000)
    await writeFile('work/gdg-ticket.txt',await p.locator('body').innerText())
    await p.screenshot({path:'work/gdg-ticket.png'})
  }
 }
}finally{await browser.close()}
