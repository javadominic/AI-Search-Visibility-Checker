import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import {run} from './audit.mjs'
const port=Number(process.env.PORT||4190),hostAddr=process.env.HOST||'127.0.0.1',dev=process.argv.includes('--dev')
const root=resolve('dist')
const vite=dev?await (await import('vite')).createServer({server:{middlewareMode:true,hmr:false},appType:'spa'}):null
const types={'.svg':'image/svg+xml','.css':'text/css','.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png','.zip':'application/zip','.woff2':'font/woff2'}
let running=0
const server=createServer(async(req,res)=>{
 const host=req.headers.host
 const fail=(code,msg)=>{res.writeHead(code,{'content-type':'text/plain'});res.end(msg)}
 if(!host)return fail(400,'Missing Host header')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 if(req.url==='/api/audit'){
  const origin=req.headers.origin
  let validOrigin=!origin
  if(origin){try{validOrigin=new URL(origin).host===host}catch{validOrigin=false}}
  if(req.method!=='POST'||!validOrigin||!req.headers['content-type']?.startsWith('application/json'))return fail(403,'Use the app to run an audit.')
  if(running>=2)return fail(429,'Two audits are running. Please retry in a moment.')
  const controller=new AbortController()
  res.on('close',()=>controller.abort())
  running++
  const send=data=>res.write(JSON.stringify(data)+'\n')
  try{
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>4096)return fail(400,'Invalid input')}
   const options=JSON.parse(raw)
   res.writeHead(200,{'Content-Type':'application/x-ndjson','Cache-Control':'no-store'})
   const report=await run(options,AbortSignal.any([controller.signal,AbortSignal.timeout(120000)]),(message,done,total)=>send({message,done,total}))
   send({report})
  }catch(err){
   const error=err.code==='ENOTFOUND'?'Could not resolve the domain. Check the address or network.':err.name==='TimeoutError'?'The audit timed out. Try a smaller sample.':err.message
   if(!res.headersSent)return fail(400,error)
   if(!res.destroyed)send({error})
  }finally{running--;res.end()}
  return
 }
 if(dev)return vite.middlewares(req,res)
 if(req.method!=='GET'&&req.method!=='HEAD')return fail(405,'Method not allowed')
 try{
  const path=decodeURIComponent(new URL(req.url,'http://'+host).pathname)
  const file=resolve(root,'.'+(path==='/'?'/index.html':path))
  if(!file.startsWith(root+sep))return fail(403,'Forbidden')
  const data=await readFile(file)
  res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'})
  res.end(data)
 }catch{fail(404,'File not found')}
})
server.listen(port,hostAddr,()=>console.log('AI Search Visibility Checker (Arviq) running at http://'+hostAddr+':'+port))
