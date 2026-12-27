import {chromium} from '/Users/saeed/.codex/skills/search-visibility/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome',chromiumSandbox:true,args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1440,height:930}})
p.on('console',m=>{if(['error','warning'].includes(m.type())) console.log(m.text().slice(0,600))})
p.on('pageerror',console.log)
await p.goto('http://127.0.0.1:'+(process.argv[2]||'5173'))
await p.waitForTimeout(2000)
console.log(await p.locator('canvas').count())
if (await p.locator('canvas').count()){
const data=await p.locator('canvas').evaluate(e=>e.toDataURL())
fs.writeFileSync('work/preview.png',Buffer.from(data.split(',')[1],'base64'))
}
await p.screenshot({path:'work/desktop.png'})
await p.setViewportSize({width:390,height:850})
await p.waitForTimeout(350)
await p.screenshot({path:'work/mobile.png'})
}finally{await b.close()}
