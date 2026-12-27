import {rules} from '../skill/scripts/signals.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
writeFileSync('src/rules.json',JSON.stringify(rules))
for(let f of ['examples','register'])writeFileSync('src/'+f+'.json',readFileSync('public/'+f+'.json'))
