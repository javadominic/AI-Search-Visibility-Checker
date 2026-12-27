import {lab} from '/Users/saeed/.codex/skills/search-visibility/scripts/browser.mjs'
import {writeFile} from 'node:fs/promises'
for (const [n,path] of [['event','/events/data-and-ai-nexus-8-0'],['home','/']]){
 const r=await lab('https://gdgnoida.com'+path,'mobile',3,'work/nd-repeat-'+n)
 await writeFile('work/nd-mob-'+n+'.json',JSON.stringify(r))
 console.log(n,r.median,r.range)
}
