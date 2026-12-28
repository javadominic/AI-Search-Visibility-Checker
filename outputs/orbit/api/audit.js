import {sendReport} from "../server/transport.mjs"
import {run} from '../server/audit.mjs'

export default async function handler(req,res){
 const host=req.headers.host
 const fail=(code,msg)=>{res.statusCode=code;res.setHeader('Content-Type','text/plain');res.end(msg)}
 if(!host)return fail(400,'Missing Host header')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 const origin=req.headers.origin
 let validOrigin=!origin
 if(origin){try{validOrigin=new URL(origin).host===host}catch{validOrigin=false}}
 if(req.method!=='POST'||!validOrigin||!req.headers['content-type']?.startsWith('application/json')){
  return fail(403,'Use the app to run an audit.')
 }
 const controller=new AbortController()
 res.on('close',()=>controller.abort())
 const send=data=>res.write(JSON.stringify(data)+'\n')
 try{
  let options=req.body
  if(typeof options==='string')options=JSON.parse(options)
  if(!options||typeof options!=='object'){
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>32768)return fail(400,'Invalid input')}
   options=JSON.parse(raw)
  }
  res.writeHead(200,{'Content-Type':'application/x-ndjson','Cache-Control':'no-store'})
  const report=await run(options,AbortSignal.any([controller.signal,AbortSignal.timeout(55000)]),(message,done,total)=>send({message,done,total}))
  sendReport(report,send)
 }catch(err){
  const error=err.code==='ENOTFOUND'?'Could not resolve the domain. Check the address or network.':err.name==='TimeoutError'?'The audit timed out. Retry after the host responds.':err.message
  if(!res.headersSent)return fail(400,error)
  if(!res.destroyed)send({error})
 }finally{
  if(!res.destroyed)res.end()
 }
}
