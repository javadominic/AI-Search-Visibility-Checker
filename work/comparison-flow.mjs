import {chromium} from '/Users/saeed/.codex/skills/search-visibility/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
const errors=[]
const p=await browser.newPage({viewport:{width:1280,height:930},reducedMotion:'reduce'})
p.on('pageerror',e=>{errors.push(e.message);console.log(e)})
const button=name=>p.getByRole('button',{name,exact:true})
const link='http://127.0.0.1:4199/'
async function report(){
 await p.locator('.siteMatrix,.error').first().waitFor({timeout:95000})
 console.log((await p.locator('body').innerText()).slice(0,850))
 assert.equal(await p.locator('.siteMatrix tbody tr').count(),2)
}
try{
 await p.goto(link)
 for(const [i,site] of ['mycreatelab.com','www.mittyverse.org'].entries()){
  const field=p.locator('.siteInputs input').nth(i)
  await field.fill(site);await field.press('Enter')
  await p.locator('.siteInputs input:focus').and(p.getByLabel('Competitor '+(i+1)+' URL')).waitFor()
  assert.equal(await p.locator('.siteInputs input:focus').getAttribute('aria-label'),'Competitor '+(i+1)+' URL')
 }
 await button('Add more').click()
 assert.equal(await p.locator('.siteInputs input').count(),3)
 await button('Full site comparison').click()
 await p.locator('.launch').screenshot({path:'work/check-full.png'})
 await button('Compare sites').click()
 await p.locator('.runCard p').filter({hasText:/^([3-9]|\d{2,}) \/ /}).first().waitFor({timeout:50000})
 await p.locator('.runCard').screenshot({path:'work/check-running.png'})
 await button('Stop & next').click()
 await report()
 assert.match(await p.locator('.siteMatrix').innerText(),/stopped manually/)
 await p.goto(link+'?s=1#sites=www.mittyverse.org,aisearchvisibilitychecker.arviqdigitalsolution.live')
 await button('Compare sites').click()
 await report()
 assert.match(await p.locator('.pageMatches').innerText(),/Homepage/)
 await p.goto(link+'?s=2#sites=www.mittyverse.org,aisearchvisibilitychecker.arviqdigitalsolution.live')
 await button('Keyword comparison').click()
 await p.getByLabel('Search phrase').fill('Mittyverse')
 await p.getByText('Measure Google positions').click()
 await p.setViewportSize({width:375,height:950})
 await p.locator('.launch').screenshot({path:'work/check-mobile.png'})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await button('Compare sites').click()
 await report()
 assert.match(await p.locator('.pageMatches').innerText(),/Mittyverse/)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
