import {chromium} from '/Users/saeed/.codex/skills/search-visibility/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
const p=await browser.newPage({reducedMotion:'reduce'})
const button=name=>p.getByRole('button',{name,exact:true})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
try{
 await p.goto('http://127.0.0.1:4199/')
 await button('Compare').click()
 await p.getByLabel('Competitor 1 URL').fill('www.mittyverse.org')
 await button('Live URL').click()
 const main=p.getByLabel('Website URL')
 await main.fill('aisearchvisibilitychecker.arviqdigitalsolution.live')
 await main.press('Enter')
 await p.locator('input[aria-label="Competitor 1 URL"]:focus').waitFor({timeout:3000})
 assert.equal(await p.getByLabel('Competitor 1 URL').inputValue(),'www.mittyverse.org')
 await button('Keyword comparison').click()
 const data={tasks:[{status_code:20000,data:{se:'google',se_type:'organic'},result:[{keyword:'isolated test fixture',datetime:'2026-01-01',items:['www.mittyverse.org','aisearchvisibilitychecker.arviqdigitalsolution.live'].map((host,i)=>({type:'organic',rank_group:i+1,url:'https://'+host+'/'}))}]}]}
 await p.locator('input[type=file]').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 await p.getByLabel('Clear results').waitFor()
 await button('Compare sites').click()
 await p.locator('.siteMatrix').waitFor()
 assert.deepEqual(await p.locator('.rankCell').allTextContents(),['#2','#1'])
 assert.deepEqual(errors,[])
 console.log('Previous inputs retained. Isolated rank import and exact URL check passed.')
}finally{await browser.close()}
