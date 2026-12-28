import {chromium} from '/Users/saeed/.codex/skills/search-visibility/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
const errors=[]
const p=await browser.newPage({viewport:{width:1280,height:880}})
const url='http://127.0.0.1:4199/'
const btn=name=>p.getByRole('button',{name,exact:true})
const capture=async name=>{await p.waitForTimeout(550);await p.locator('.launch').screenshot({path:'work/tab-'+name+'.png'})}
p.on('pageerror',e=>errors.push(e.message))
try{
 await p.goto(url)
 await btn('Compare').waitFor()
 await p.locator('.intro-loader').waitFor({state:'hidden'})
 await capture('home')
 await btn('Compare').click()
 await p.locator('.peer input').first().waitFor()
 assert.equal(p.url(),url+'#compare')
 await capture('compare')
 await p.getByLabel('Website URL').fill('www.mittyverse.org')
 await p.getByLabel('Competitor 1 URL').fill('aisearchvisibilitychecker.arviqdigitalsolution.live')
 await p.getByLabel('Competitor 1 URL').press('Enter')
 await p.locator('input[aria-label="Competitor 2 URL"]:focus').waitFor({timeout:2500})
 await btn('GitHub repo').click()
 await p.getByLabel('GitHub repository').waitFor()
 await p.goBack()
 await p.getByLabel('Competitor 2 URL').waitFor()
 assert.match(await p.getByLabel('Competitor 1 URL').inputValue(),/arviq/)
 await btn('Compare sites').click()
 await p.locator('.siteMatrix').waitFor()
 console.log(await p.locator('.siteMatrix').innerText())
 await p.goto(url+'?view=2#compare')
 await p.locator('.intro-loader').waitFor({state:'hidden'})
 for(const width of [320,390,720]){
  await p.setViewportSize({width,height:910})
  await btn('Compare sites').waitFor()
  await capture('width'+width)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await btn('Live URL').click()
 await p.getByLabel('Website URL').fill('mittyverse.org')
 await p.getByLabel('Website URL').press('Enter')
 await p.locator('input[aria-label="Competitor 1 URL"]:focus').waitFor({timeout:2500})
 await btn('Add more').click()
 assert.equal(await p.locator('.siteInputs input').count(),2)
 console.log('Navigation, form, keyboard, focus, viewport checks passed',errors)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
