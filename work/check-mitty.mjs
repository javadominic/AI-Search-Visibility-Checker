import {chromium} from '/Users/saeed/.codex/skills/search-visibility/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const hosts=["www.mittyverse.org","mycreatelab.com","stemmetaverse.in","www.incrediminds.in","home.rancholabs.com","robogenius.com"]
const b=await chromium.launch({channel:'chrome',chromiumSandbox:true})
try {
 const p=await b.newPage({reducedMotion:'reduce'})
 p.on('pageerror',e=>console.log('pageerror',e.message))
 const link='http://127.0.0.1:4199/?compare=1#sites='
 await p.goto(link+hosts.join(','))
 await p.getByRole('button',{name:'Compare sites'}).waitFor()
 const fields=await Promise.all((await p.locator('.siteInputs input').all()).map(i=>i.inputValue()))
 assert.deepEqual(fields,hosts.map(h=>'https://'+h))
 console.log('Six URLs verified',fields)
 await p.getByRole('button',{name:'Compare sites'}).click()
 await p.getByRole('status').filter({hasText:'2 / 6'}).waitFor({timeout:50000})
 console.log('Advanced to', await p.getByRole('status').innerText())
 await p.getByRole('button',{name:'Cancel'}).click()
 await p.goto(link.replace('=1#','=2#')+hosts[0]+',aisearchvisibilitychecker.arviqdigitalsolution.live')
 await p.getByRole('button',{name:'Compare sites'}).click()
 await p.locator('.siteMatrix, .error').first().waitFor({timeout:75000})
 console.log((await p.locator('body').innerText()).slice(0,1900))
 assert.equal(await p.locator('.siteMatrix tbody tr').count(),2)
 assert.match(await p.locator('body').innerText(),/HTML at \/robots.txt/)
}finally{await b.close()}
