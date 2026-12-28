export const readScope='https://www.googleapis.com/auth/webmasters.readonly'
const base='https://www.googleapis.com/webmasters/v3/sites'
async function google(path,token,signal,body){
 const response=await fetch(base+path,{
  signal,redirect:'error',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},
  ...(body?{method:'POST',body:JSON.stringify(body)}:{})
 })
 if(!response.ok)throw Error(response.status===401?'Google authorization expired. Reconnect your account.':
  response.status===403?'Access denied. Check property permissions and enable the Search Console API.':'Search Console request failed (HTTP '+response.status+').')
 return response.json()
}
export async function properties(token,signal){
 const data=await google('',token,signal)
 return (data.siteEntry||[]).filter(x=>x.permissionLevel!=='siteUnverifiedUser').map(x=>x.siteUrl)
}
export function periods(now=new Date()){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(now)
 const day=offset=>new Date(Date.parse(today)-offset*86400000).toISOString().slice(0,10)
 return [{startDate:day(30),endDate:day(3)},{startDate:day(58),endDate:day(31)}]
}
function changes([rows,previous]){
 const prior=new Map(previous.map(x=>[x.keys[0],x]))
 return rows.map(x=>{
  const name=x.keys[0],before=prior.get(name)
  return {name,clicks:x.clicks,impressions:x.impressions,ctr:x.ctr*100,position:x.position,
    gain:before?before.position-x.position:null,clickGain:before?x.clicks-before.clicks:null}
 })
}
export async function performanceData({token,property,country,device,signal},query=google){
 const dates=periods()
 const filters=[]
 if(country)filters.push({dimension:'country',operator:'equals',expression:country})
 if(device)filters.push({dimension:'device',operator:'equals',expression:device})
 const path='/'+encodeURIComponent(property)+'/searchAnalytics/query'
 const result={dates,filters:{country,device},property}
 for(const dimension of ['query','page','country','device']){
  const groups=[]
  for(const date of dates){
   const body={...date,type:'web',dataState:'final',dimensions:[dimension],rowLimit:1000,
    ...(filters.length?{dimensionFilterGroups:[{filters}]}:{})}
   const data=await query(path,token,signal,body)
   groups.push(data.rows||[])
  }
  result[dimension]=changes(groups)
 }
 result.opportunities=result.query.filter(r=>r.position>=4&&r.position<=20).sort((a,b)=>b.impressions-a.impressions)
 result.gaining=result.page.filter(r=>r.gain>0).sort((a,b)=>b.gain-a.gain)
 result.losing=result.page.filter(r=>r.gain<0).sort((a,b)=>a.gain-b.gain)
 return result
}
