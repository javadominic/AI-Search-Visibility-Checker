import {inspect} from './page.mjs'
import {writeFile} from 'node:fs/promises'

export async function openBrowser(){
  const {chromium}=await import('playwright-core')
  return chromium.launch({headless:true,chromiumSandbox:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})})
}

export async function render(browser,href,device,prefix){
  const phone=device==='mobile'
  const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1440,height:960},isMobile:phone,hasTouch:phone,
    ...(phone?{userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'}:{}),
    serviceWorkers:'block',acceptDownloads:false})
  try{
    const page=await ctx.newPage()
    const failures=[]
    page.on('response',r=>{if(r.status()>=400&&failures.length<15) failures.push([r.status(),r.request().resourceType(),r.url().split('?')[0]])})
    page.on('pageerror',e=>{if(failures.length<15)failures.push(['js',e.name])})
    await page.route('**/*',route=>{
      const req=route.request()
      if(!['GET','HEAD','OPTIONS'].includes(req.method()) || (req.isNavigationRequest() && req.frame()===page.mainFrame() && new URL(req.url()).origin!==new URL(href).origin)) return route.abort()
      return route.continue()
    })
    const response=await page.goto(href,{waitUntil:'domcontentloaded',timeout:30000})
    await page.waitForLoadState('load',{timeout:7000}).catch(()=>{})
    await page.waitForTimeout(1200)
    if(!response?.ok())throw Error('Browser HTTP '+response?.status())
    const overlay=await page.evaluate(()=>{
      let el=document.elementFromPoint(innerWidth/2,innerHeight/2)
      while(el){
        const s=getComputedStyle(el),r=el.getBoundingClientRect()
        if(s.position==='fixed'&&r.width>=innerWidth*.9&&r.height>=innerHeight*.9)
          return {tag:el.tagName,classes:String(el.className).slice(0,180),timeMs:Math.round(performance.now())}
        el=el.parentElement
      }
      return null
    })
    if(overlay){
      await page.screenshot({path:prefix+'-initial.png',timeout:10000})
      await page.waitForTimeout(4000)
    }
    const facts=inspect(await page.content(),page.url())
    const info=await page.evaluate(()=>{
      const main=document.querySelector('main,[role=main]')||document.body
      const nav=performance.getEntriesByType('navigation')[0]
      return {visibleOpening:main.innerText.slice(0,1400),visibleChars:main.innerText.length,
        overflow:document.documentElement.scrollWidth-innerWidth,
        browserTTFBms:Math.round(nav.responseStart-nav.startTime),domMs:Math.round(nav.domContentLoadedEventEnd),
        heavy:performance.getEntriesByType('resource').sort((a,b)=>b.transferSize-a.transferSize).slice(0,6).map(r=>[r.name.split('?')[0],r.transferSize])}
    })
    await page.screenshot({path:prefix+'.png',timeout:10000})
    await writeFile(prefix+'.txt',await page.locator('body').innerText({timeout:5000}))
    return {facts,url:page.url(),failures,overlay,...info}
  }finally{await ctx.close()}
}

export async function lab(href,device,n,prefix){
  const {default:lighthouse}=await import('lighthouse')
  const {launch}=await import('chrome-launcher')
  const config=device==='desktop'?(await import('lighthouse/core/config/desktop-config.js')).default:undefined
  const samples=[], errors=[]
  const keys={LCPms:'largest-contentful-paint',CLS:'cumulative-layout-shift',TBTms:'total-blocking-time',FCPms:'first-contentful-paint',bytes:'total-byte-weight'}
  for(let i=1;i<=n;i++){
    let chrome
    try{
      chrome=await launch({chromeFlags:['--headless','--no-first-run','--disable-extensions'],chromePath:process.env.CHROME_PATH})
      const {lhr}=await lighthouse(href,{port:chrome.port,logLevel:'error',output:'json',onlyCategories:['performance','accessibility','seo','best-practices']},config)
      if(lhr.runtimeError)throw Error(lhr.runtimeError.message)
      const file=prefix+'-'+i+'.json'
      await writeFile(file,JSON.stringify(lhr))
      const data={file,version:lhr.lighthouseVersion,final:lhr.finalDisplayedUrl||lhr.finalUrl,
        warnings:lhr.runWarnings,
        diagnostics:Object.values(lhr.audits).filter(a=>a.score!==null&&a.score<0.9).map(a=>[a.id,a.displayValue,a.metricSavings]).slice(0,40)}
      for(const [k,id] of Object.entries(keys)) data[k]=lhr.audits[id]?.numericValue??null
      samples.push(data)
    }catch(e){errors.push(e.message.split('\n')[0]);if(!chrome)break}
    finally{await chrome?.kill()}
  }
  const median={},range={}
  for(const k of Object.keys(keys)){
    const a=samples.map(s=>s[k]).filter(Number.isFinite).sort((a,b)=>a-b)
    median[k]=a.length?(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2:null
    range[k]=a.length?[a[0],a.at(-1)]:null
  }
  return {samples,median,range,errors}
}

export async function field(href,device){
  if(!process.env.CRUX_API_KEY)return {unavailable:'No CRUX_API_KEY'}
  for(const scope of [{url:href},{origin:new URL(href).origin}]){
    const res=await fetch('https://chromeuxreport.googleapis.com/v1/records:queryRecord',{
      method:'POST',signal:AbortSignal.timeout(16000),
      headers:{'content-type':'application/json','X-Goog-Api-Key':process.env.CRUX_API_KEY},
      body:JSON.stringify({...scope,formFactor:device==='mobile'?'PHONE':'DESKTOP',
        metrics:['largest_contentful_paint','interaction_to_next_paint','cumulative_layout_shift']})})
    if(res.status===404)continue
    if(!res.ok)return {unavailable:'CrUX HTTP '+res.status}
    const {record}=await res.json()
    return {scope,key:record.key,period:record.collectionPeriod,p75:Object.fromEntries(
      Object.entries(record.metrics).map(([k,v])=>[k,v.percentiles?.p75??null]))}
  }
  return {unavailable:'No CrUX record at URL or origin'}
}
