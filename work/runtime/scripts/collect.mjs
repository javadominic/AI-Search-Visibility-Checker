import {readFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {gunzipSync} from 'node:zlib'
import {load} from 'cheerio'
import robotsParser from 'robots-parser'
import {url,unique} from './page.mjs'

const bots=['Googlebot','Bingbot','OAI-SearchBot','Claude-SearchBot','PerplexityBot','GPTBot','ClaudeBot','Google-Extended']
const max=12*1024*1024
export async function inventory(options,report,add){
  const {origin,production,dir}=options
  const map=new Map(),queue=new Set(),sitemap=new Set()
  const local=v=>{
    const h=url(v,origin)
    if(!h)return null
    const u=new URL(h)
    if(u.origin!==origin && u.origin!==production)return null
    return origin+u.pathname+u.search
  }
  function enqueue(v){
    const h=local(v)
    if(!h || new URL(h).search || /\.(?:pdf|zip|jpeg|jpg|webp|svg|png|gif|avif|css|js|woff2?|mp4|xml|ico|txt|json|mp3)$/i.test(h))return
    if(/\/(?:logout|signout|delete|unsubscribe|cart\/add|checkout)(?:\/|$)/i.test(new URL(h).pathname))return
    if(queue.size<50000)queue.add(h)
  }
  if(dir){
    async function walk(rel=''){
      for(const f of await readdir(join(dir,rel),{withFileTypes:true})){
        if(f.name.startsWith('.')||f.name==='node_modules')continue
        const path=join(rel,f.name)
        if(f.isDirectory()) await walk(path)
        if(!f.isFile())continue
        const h=origin+'/'+path.split(/[\\/]/).map(encodeURIComponent).join('/')
        map.set(h,path)
        if(h.endsWith('/index.html'))map.set(h.slice(0,-10),path)
      }
    }
    await walk()
  }
  let last=0,delay=options.delay,policy,stop=false
  async function get(href,isPolicy=false){
    const hops=[]
    let h=href
    try{
      for(let i=0;i<=6;i++){
        if(stop)return {hops,skip:'Crawl paused'}
        if(new URL(h).origin!==origin)return {hops,skip:'Redirect outside origin',destination:h}
        if(!dir && !isPolicy && policy?.isDisallowed(h,'SearchVisibility'))return {hops,skip:'Disallowed by robots.txt'}
        if(dir){
          const file=map.get(h)||map.get(h+'/')||map.get(h+'.html')
          if(!file)return {hops,status:404,final:h,headers:{}}
          const data=await readFile(join(dir,file))
          return {file,hops,status:200,final:h,headers:{},text:(file.endsWith('.gz')?gunzipSync(data,{maxOutputLength:max}):data).toString()}
        }
        await wait(Math.max(0,last+delay-Date.now()))
        last=Date.now()
        const res=await fetch(h,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'user-agent':'SearchVisibility/1.0'}})
        const status=res.status,headers={}
        for(const key of ['content-type','x-robots-tag','link','cache-control','content-encoding','content-language','vary','age','retry-after'])if(res.headers.has(key))headers[key]=res.headers.get(key)
        if([301,302,303,307,308].includes(status)){
          await res.body?.cancel()
          const next=url(res.headers.get('location'),h)
          hops.push({url:h,status,next})
          if(!next||hops.some(x=>x.url===next))return {hops,skip:'Redirect loop or invalid location'}
          h=next
          continue
        }
        const facts={hops,status,headers,final:h,headersMs:Date.now()-last}
        if(status===429)stop=true
        if(status!==200){await res.body?.cancel();return facts}
        const parts=[]
        let size=0
        for await(const part of res.body){
          size+=part.length
          if(size>max)throw Error('Body exceeds 12 MiB')
          parts.push(part)
        }
        let data=Buffer.concat(parts)
        if(data[0]===31&&data[1]===139)data=gunzipSync(data,{maxOutputLength:max})
        return {...facts,bytes:data.length,text:data.toString('utf8')}
      }
      return {skip:'Too many redirects',hops}
    }catch(e){return {skip:e.cause?.code||e.message,hops}}
  }
  const robots=origin+'/robots.txt'
  const {text,...meta}=await get(robots,true)
  report.robots={...meta,content:text?.slice(0,512000)}
  if((meta.status===200&&!/^\s*</.test(text))||[404,410].includes(meta.status)){
    policy=robotsParser(robots,text||'')
    delay=Math.max(delay,1000*(policy.getCrawlDelay('SearchVisibility')||0))
  }else{
    report.limits.push('Robots policy unavailable or unexpected. Verify response before a wider crawl.')
    if(!dir)stop=true
  }
  const access=h=>Object.fromEntries(bots.map(b=>[b,{allowed:policy?.isAllowed(h,b)??null,line:policy?.getMatchingLineNumber(h,b)??null}]))
  enqueue(options.target)
  for(const seed of options.seeds)enqueue(seed)
  if(dir) for(const h of map.keys())if(h.endsWith('.html')){
    const short=h.replace(/\/index\.html$/,'/').replace(/\.html$/,'')
    enqueue(short && !map.has(short) ? short : h.replace(/\/index\.html$/,'/'))
  }
  const maps=new Set([...(policy?.getSitemaps()||[]),origin+'/sitemap.xml'])
  report.sitemaps=[]
  for(const value of maps){
    if(stop||report.sitemaps.length>=12)break
    const h=local(value)
    if(!h){report.sitemaps.push({value,skip:'External sitemap'});continue}
    const {text:xml,...facts}=await get(h)
    const result={url:h,...facts}
    report.sitemaps.push(result)
    if(!xml)continue
    const $=load(xml,{xml:true})
    const root=$.root().children().first()
    const kind=root.prop('tagName')?.toLowerCase().split(':').pop()
    result.kind=kind
    if(!['urlset','sitemapindex'].includes(kind)){add(h,'map-format','review',kind||'empty','Verify sitemap format, content type and XML validity.');continue}
    let count=0,invalid=0
    root.children().each((_,e)=>{
      const loc=$(e).children().filter((_,child)=>child.name.split(':').pop()==='loc').first().text().trim()
      if(!url(loc)){invalid++;return}
      count++
      if(kind==='sitemapindex')maps.add(loc)
      else if(local(loc))sitemap.add(local(loc))
    })
    Object.assign(result,{count,invalid})
    if(!count||invalid||count>50000)add(h,'map-entries','review',{count,invalid},'Inspect the XML entries and split large sitemaps.')
  }
  if(maps.size>12)report.limits.push('Sitemap sample capped at 12 files')
  report.sitemapURLs=[...sitemap]
  return {queue,sitemap,get,access,enqueue,local,delay,stopped:()=>stop,hasFile:h=>map.has(h)||map.has(h+'/')||map.has(h+'.html')}
}
