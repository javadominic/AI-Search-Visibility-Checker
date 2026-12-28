import {readdir,readFile,stat} from 'node:fs/promises'
import {resolve,join,relative} from 'node:path'
import {eligible,rank,sourceReport} from './signals.mjs'
const root=resolve(process.argv[2]||'.')
const paths=[]
async function walk(dir){
 for(const e of await readdir(dir,{withFileTypes:true})){
  if(e.name.startsWith('.')||paths.length>30000)continue
  const path=join(dir,e.name)
  if(e.isDirectory()&&!['node_modules','vendor','coverage','target','dist','build','search-visibility'].includes(e.name))await walk(path)
  if(e.isFile()&&eligible(relative(root,path)))paths.push(relative(root,path))
 }
}
await walk(root)
const files=[]
let total=0
for(const path of paths.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b))){
 if(files.length>=500||total>24000000)break
 const full=join(root,path),s=await stat(full)
 if(s.size>512000)continue
 total+=s.size
 files.push({path,text:await readFile(full,'utf8')})
}
const report=sourceReport({target:'Local project'},files,[files.length+' of '+paths.length+' eligible source files checked.'])
report.mode='local'
console.log(JSON.stringify(report,null,2))
