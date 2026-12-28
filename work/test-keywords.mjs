import {chromium} from '/Users/saeed/.codex/skills/search-visibility/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',chromiumSandbox:true})
const p=await b.newPage({reducedMotion:'reduce',viewport:{width:1340,height:1080}})
const errors=[]
p.setDefaultTimeout(7000)
p.on('pageerror',e=>{errors.push(e.message);console.log('page error',e.message)})
const btn=name=>p.getByRole('button',{name,exact:true})
const field=name=>p.getByLabel(name,{exact:true})
const url='http://127.0.0.1:4199/?search=1#keyword'
const screen=async(name,selector='.launch')=>{await p.waitForTimeout(350);await p.locator(selector).screenshot({path:'work/key-'+name+'.png'})}
const terms=['robotics classes for kids','STEM workshops']
const hosts=['www.mittyverse.org','aisearchvisibilitychecker.arviqdigitalsolution.live']
try{
 await p.goto(url)
 const input=field('Search phrase')
 for(const q of [...terms,'  STEM   WORKSHOPS   ']){await input.fill(q);await input.press('Enter')}
 assert.equal(await p.locator('.token').count(),2)
 assert(await input.evaluate(el=>document.activeElement===el))
 await screen('desktop')
 for(const w of [320,390,760]){
  await p.setViewportSize({width:w,height:950})
  await screen(w)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.setViewportSize({width:1340,height:1080})
 await btn('Manual import').click()
 const fixture=await b.newPage({viewport:{width:870,height:180}})
 await fixture.setContent('<body style="padding:20px;font:32px/2 Arial">https://www.mittyverse.org/<br>https://robogenius.com/</body>')
 const png=await fixture.screenshot()
 await fixture.close()
 await p.locator('input[accept^="image/"]').setInputFiles({name:'test.png',mimeType:'image/png',buffer:png})
 await p.waitForFunction(()=>document.querySelector('textarea').value||document.querySelector('[role=alert]'))
 console.log('OCR',await p.locator('textarea').inputValue(),await p.locator('[role=alert]').allInnerTexts())
 assert.match(await p.locator('textarea').inputValue(),/mittyverse/)
 await field('Ordered Google result URLs').fill(hosts.join('\n'))
 await btn('Confirm order').click()
 await screen('manual','.kw')
 await btn('robotics classes for kids').click()
 await field('Ordered Google result URLs').fill(hosts.toReversed().join('\n'))
 await btn('Confirm order').click()
 await field('Website URL').fill(hosts[0])
 await btn('Add '+hosts[1]).click()
 await btn('Compare sites').click()
 await p.locator('.siteMatrix').waitFor({timeout:50000})
 console.log('First query',await p.locator('.rankCell').allTextContents())
 assert.deepEqual(await p.locator('.rankCell').allTextContents(),['#2','#1'])
 await btn(terms[1]).click()
 assert.deepEqual(await p.locator('.rankCell').allTextContents(),['#1','#2'])
 await p.reload()
 await btn('History').click()
 await p.locator('.grid.entry').first().click()
 await btn(terms[1]).click()
 assert.deepEqual(await p.locator('.rankCell').allTextContents(),['#1','#2'])
 console.log('Per-phrase rankings and saved reports passed')
 await p.goto('http://127.0.0.1:4199/?search=2#keyword')
 await btn('Search Console').click()
 await p.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',body:"window.google={accounts:{oauth2:{initTokenClient:({scope,callback})=>({requestAccessToken:()=>callback({access_token:'test-only',scope})})}}}"}))
 await p.route('https://www.googleapis.com/**',r=>{
   const data=r.request().postDataJSON()
   const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Allow-Methods':'GET,POST'}
   const result=data?{rows:[{keys:[data.dimensions[0]==='query'?terms[0]:'test'],clicks:20,impressions:100,position:9,ctr:0.2}]}:{siteEntry:[{siteUrl:'sc-domain:site.example',permissionLevel:'siteOwner'}]}
   return r.fulfill({headers,json:result})
 })
 await field('Google OAuth client ID').fill('test.apps.googleusercontent.com')
 await btn('Connect Google · read only').click()
 await btn('View performance').click()
 await field('Performance breakdown').selectOption('opportunities')
 await btn('Use '+terms[0]).click()
 assert.match(await p.locator('.token').innerText(),/robotics/)
 await btn('Live search').click()
 await input.fill(terms[1]);await input.press('Enter')
 await field('SerpApi key').fill('test-only-key')
 const calls=[]
 await p.route('**/api/audit',r=>{
  const q=r.request().postDataJSON()
  if(q.mode!=='rankings')return r.continue()
  calls.push(q.keyword)
  return r.fulfill({body:JSON.stringify({report:{query:q.keyword,location:'Test',source:'serpapi',language:q.language,device:q.device,when:'test',rows:[{rank:1,domain:'site.example',path:'/',url:'https://site.example/'}]}})+'\n'})
 })
 await btn('Search all 2').click()
 await p.locator('.organicList').waitFor()
 await btn('Search all 2').waitFor()
 assert.deepEqual(calls,terms)
 assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('test-only')))
 assert.deepEqual(errors,[])
 console.log('Search Console, live queue and key isolation checks passed')
}catch(e){console.log((await p.locator('body').innerText()).slice(0,1100));throw e}finally{await b.close()}
