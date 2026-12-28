import {chromium} from '/Users/saeed/.codex/skills/search-visibility/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
const p=await browser.newPage({viewport:{width:1440,height:950}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
const btn=name=>p.getByRole('button',{name,exact:true})
try{
 await p.goto('http://127.0.0.1:4199/?timed#sites=mycreatelab.com,www.mittyverse.org,robogenius.com')
 await btn('Full site comparison').click()
 await p.getByLabel('Time limit per site').selectOption('30')
 await btn('Compare sites').click()
 await p.locator('.runName',{hasText:'mittyverse.org'}).waitFor({timeout:45000})
 console.log(await p.locator('.runCard').innerText())
 await btn('Finish now').click()
 await p.locator('.siteMatrix').waitFor()
 const results=await p.locator('.siteMatrix').innerText()
 console.log(results)
 assert.match(results,/Time limit reached/)
 assert.match(results,/Skipped/)
 assert.deepEqual(errors,[])
 await btn('Back to audits').click()
 await btn('History').click()
 await p.getByText('mycreatelab.com',{exact:false}).first().waitFor({timeout:5000})
 console.log('History verified')
}finally{await browser.close()}
