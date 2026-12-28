import {chromium} from '/Users/saeed/.codex/skills/search-visibility/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',chromiumSandbox:true})
try{
for (const width of [1374,390]){
 const p=await b.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
 await p.goto('http://127.0.0.1:4199/')
 const button=name=>p.getByRole('button',{name,exact:true})
 await button('Compare sites').waitFor({timeout:5000})
 await p.waitForTimeout(500)
 if(width===1374)await p.locator('.launch').screenshot({path:'work/compare-entry.png'})
 await button('Compare sites').click()
 await p.getByLabel('Competitor 1 URL').waitFor({timeout:3000})
 await p.getByLabel('Website URL').fill('arviqdigitalsolution.live')
 await p.getByLabel('Competitor 1 URL').fill('gdgnoida.com')
 await button('Add more').click()
 await p.getByLabel('Competitor 2 URL').waitFor({timeout:3000})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
 console.log(width,'Verified')
 await p.close()
}
}finally{await b.close()}
