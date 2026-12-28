// Optional local-only paid lookup. Credentials must never reach the client.
import {searchSnapshots} from '../src/compare.mjs'
export async function lookupRanks({keyword,location,language,device},signal,request=fetch,env=process.env){
 const {DATAFORSEO_LOGIN:login,DATAFORSEO_PASSWORD:password}=env
 if(!login||!password)throw Error('Live lookup needs DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD on the local server. You can still import results or compare by relevance.')
 if(typeof keyword!=='string'||!keyword.trim()||keyword.length>180||typeof location!=='string'||!location.trim()||location.length>100||
    !['desktop','mobile'].includes(device)||!['en','hi','fr','de','es','pt','ja'].includes(language))throw Error('Check the query, location, device and language.')
 const response=await request('https://api.dataforseo.com/v3/serp/google/organic/live/advanced',{
  method:'POST',signal,redirect:'error',
  headers:{Authorization:'Basic '+Buffer.from(login+':'+password).toString('base64'),'Content-Type':'application/json'},
  body:JSON.stringify([{keyword:keyword.trim(),location_name:location.trim(),language_code:language,device,depth:10,resolve_poisoned_results:false}])
 })
 if(!response.ok)throw Error('Google results unavailable. Check your DataForSEO account and try again.')
 const data=await response.json()
 if(data.tasks?.[0]?.status_code!==20000)throw Error('DataForSEO could not complete the lookup. Check your location, account access and balance.')
 const [snap]=searchSnapshots(data)
 return {...snap,source:'live'}
}

import {orderedURL,clean} from '../src/keywords.mjs'
export async function googleRanks({keyword,location='',language='en',device='desktop',apiKey},signal,request=fetch,env=process.env){
 const key=apiKey?.trim()||env.SERPAPI_KEY
 if(!key)throw Error('Connect a SerpApi key or use manual import.')
 if(typeof keyword!=='string'||!clean(keyword)||keyword.length>180||typeof location!=='string'||location.length>100||!['desktop','mobile'].includes(device)||!/^[a-z]{2,3}$/.test(language))throw Error('Check the phrase and search settings.')
 const params=new URLSearchParams({engine:'google',q:clean(keyword),hl:language,device,api_key:key,no_cache:'true'})
 if(clean(location))params.set('location',clean(location))
 let data
 try{
  const r=await request('https://serpapi.com/search.json?'+params,{signal,redirect:'error'})
  if(r.status===401||r.status===403)throw Error('Check your SerpApi key.')
  if(r.status===429)throw Error('SerpApi quota or rate limit reached.')
  if(!r.ok)throw Error('SerpApi could not run this search. Check the location and key.')
  data=await r.json()
 }catch(e){
  signal.throwIfAborted()
  if(e.message.startsWith('Check your SerpApi')||e.message.startsWith('SerpApi '))throw e
  throw Error('Could not contact SerpApi. Try again later.')
 }
 if(data.error||!Array.isArray(data.organic_results))throw Error('No usable organic results returned. Check the location and query.')
 const rows=[]
 for(const item of data.organic_results){
  if(!Number.isInteger(item.position)||item.position<1)continue
  try{rows.push(orderedURL(item.link,item.position))}catch{}
 }
 if(!rows.length)throw Error('No organic URLs returned.')
 const p=data.search_parameters||{}
 return {query:clean(keyword),source:'serpapi',when:data.search_metadata?.processed_at||new Date().toISOString(),
  location:p.location_used||clean(location)||'Provider default',language:p.hl||language,device:p.device||device,
  rows:rows.sort((a,b)=>a.rank-b.rank)}
}
