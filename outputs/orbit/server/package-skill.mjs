import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {zipSync} from 'fflate'
const files={}
function visit(path){
 for(const entry of readdirSync(path,{withFileTypes:true})){
  if(entry.name.startsWith('.')||entry.name==='node_modules')continue
  const p=path+'/'+entry.name
  if(entry.isDirectory())visit(p)
  if(entry.isFile())files[p.replace(/^skill\//,'search-visibility/')]=readFileSync(p)
 }
}
visit('skill')
writeFileSync('public/search-visibility.zip',zipSync(files))
const register=readFileSync('skill/references/checklist.md','utf8').split('\n').filter(l=>/^\| [A-Z]+\d+ /.test(l)).map(l=>l.split('|').slice(1,4).map(s=>s.trim()))
if(register.length!==123)throw Error('Unexpected checklist length '+register.length)
writeFileSync('public/register.json',JSON.stringify(register))
