import {spawn} from 'node:child_process'
import {screenshotURLs} from '../src/keywords.mjs'

// Loopback only. Read from stdin, never persist screenshots or recognized text.
export async function readScreenshot(req,signal){
 const chunks=[]
 let bytes=0
 for await(const chunk of req){
  bytes+=chunk.length
  if(bytes>8*1024*1024)throw Error('Choose an image smaller than 8 MB.')
  chunks.push(chunk)
 }
 const image=Buffer.concat(chunks)
 if(!image.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))||image.length<24||
    image.readUInt32BE(16)*image.readUInt32BE(20)>16000000)throw Error('Choose a smaller PNG screenshot.')
 return new Promise((resolve,reject)=>{
  const reader=spawn('tesseract',['stdin','stdout','-l','eng','--psm','6'],{signal,stdio:['pipe','pipe','ignore']})
  let text=''
  reader.on('error',()=>reject(Error('Local text recognition unavailable. Paste the URLs instead.')))
  reader.stdout.setEncoding('utf8').on('data',part=>{text+=part})
  reader.stdin.on('error',()=>{})
  reader.on('close',code=>code?reject(Error('Unable to read that screenshot. Paste the URLs instead.')):resolve(screenshotURLs(text)))
  reader.stdin.end(image)
 })
}
