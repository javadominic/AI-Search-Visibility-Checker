import React,{useState,useRef,useEffect} from 'react'
import {Plus,Check,LoaderCircle} from 'lucide-react'
import {properties,performanceData,readScope} from './searchConsole.mjs'
import {fold} from './keywords.mjs'

let loader
function loadIdentity(){
 if(window.google?.accounts?.oauth2)return Promise.resolve()
 if(!loader)loader=new Promise((done,fail)=>{
  const script=document.createElement('script')
  script.src='https://accounts.google.com/gsi/client'
  script.async=true
  script.onload=done
  script.onerror=()=>{loader=null;fail(Error('Google sign-in could not load. Check the connection.'))}
  document.head.appendChild(script)
 })
 return loader
}
const tabs={query:'Queries',opportunities:'Positions 4–20',page:'Pages',gaining:'Gaining',losing:'Losing',country:'Countries',device:'Devices'}
function SearchTable({data,phrases,add}){
 const [tab,select]=useState('query'),[count,show]=useState(10),[filter,change]=useState('')
 const rows=data[tab].filter(r=>fold(r.name).includes(fold(filter)))
 const queries=tab==='query'||tab==='opportunities'
 return <section>
 <p><b>{data.property}</b> · {data.filters.country||'Worldwide'} · {data.filters.device||'All devices'}</p>
 <p>{data.dates.map(d=>d.startDate+' – '+d.endDate).join(' vs ')} · Finalized web data, up to 1,000 rows per view. Changes require both periods.</p>
 <div className="keywordActions">
 <select aria-label="Performance breakdown" value={tab} onChange={e=>{select(e.target.value);show(10);change('')}}>{Object.entries(tabs).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select>
 <input aria-label="Filter performance" placeholder="Filter rows" value={filter} onChange={e=>change(e.target.value)}/>
 </div>
 {!rows.length?<p>No matching rows for this period and selection.</p>:<>
 <div className="matrix"><table><thead><tr><th>{tabs[tab]}</th><th>Avg. position</th><th>Gain</th><th>Clicks</th><th>Impr.</th><th>CTR</th></tr></thead>
 <tbody>{rows.slice(0,count).map(r=><tr key={r.name}><td>{queries&&(phrases.some(q=>fold(q)===fold(r.name))?<Check/>:<button type="button" aria-label={'Use '+r.name} disabled={r.name.length>180} onClick={()=>add(r.name)}><Plus/></button>)}{r.name}</td>
 <td>{r.position.toFixed(1)}</td><td>{r.gain==null?'—':(r.gain>0?'+':'')+r.gain.toFixed(1)}</td><td>{r.clicks}</td><td>{r.impressions}</td><td>{r.ctr.toFixed(1)}%</td></tr>)}</tbody></table></div>
 {rows.length>count&&<button type="button" className="txtlink" onClick={()=>show(count+20)}>Show more</button>}
 <p>Positive gain means a better average position. {queries?'Use + to add a query to this comparison.':''}</p></>}
 </section>
}
export function SearchConsole({clientId,phrases,add}){
 const [id,setId]=useState(''),[ready,setReady]=useState(false),[error,problem]=useState(''),[loading,set]=useState('')
 const [sites,list]=useState([]),[property,choose]=useState(''),[country,place]=useState(''),[device,deviceSet]=useState(''),[data,show]=useState()
 const token=useRef(),job=useRef()
 const client=(clientId||id).trim()
 useEffect(()=>{
  if(!client.endsWith('.apps.googleusercontent.com'))return
  let active=true
  loadIdentity().then(()=>{if(active)setReady(true)}).catch(e=>{if(active)problem(e.message)})
  return ()=>{active=false}
 },[client])
 useEffect(()=>()=>{job.current?.abort();token.current=null},[])
 function clear(){
  job.current?.abort();token.current=null;list([]);choose('');show(null);problem('');set('')
 }
 function connect(){
  clear();set('Waiting for Google')
  const controller=new AbortController()
  job.current=controller
  const failed=()=>{if(!controller.signal.aborted){problem('Sign-in was closed or denied. Try again to grant read-only access.');set('')}}
  try{
   window.google.accounts.oauth2.initTokenClient({
    client_id:client,scope:readScope,include_granted_scopes:false,error_callback:failed,
    callback:async response=>{
     if(controller.signal.aborted)return
     if(!response.access_token||!response.scope?.split(' ').includes(readScope))return failed()
     token.current=response.access_token
     set('Finding your properties')
     try{
      const values=await properties(token.current,controller.signal)
      if(!values.length)throw Error('No available Search Console properties on this account.')
      list(values);choose(values[0])
     }catch(err){if(!controller.signal.aborted)problem(err.message)}
     finally{if(!controller.signal.aborted)set('')}
    }
   }).requestAccessToken()
  }catch{failed()}
 }
 async function measure(){
  if(country&&!/^[A-Z]{3}$/.test(country)){problem('Use a three-letter country code such as IND, or leave it blank.');return}
  job.current?.abort()
  const controller=new AbortController()
  job.current=controller
  set('Reading performance');problem('');show(null)
  try{show(await performanceData({property,token:token.current,signal:controller.signal,country,device}))}
  catch(err){if(!controller.signal.aborted)problem(err.message)}
  finally{if(!controller.signal.aborted)set('')}
 }
 return <div className="gsc" onKeyDown={e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.preventDefault()}}>
 <p>See your own Google performance across all countries. Average positions are separate from live competitor rankings. Only queries you add enter the audit.</p>
 {!sites.length?<>{!clientId&&<><input aria-label="Google OAuth client ID" placeholder="Google web client ID" value={id} onChange={e=>setId(e.target.value)}/>
 <p>Use a Google OAuth web client with the Search Console API enabled and <a href="https://aisearchvisibilitychecker.arviqdigitalsolution.live" target="_blank" rel="noreferrer"><b>https://aisearchvisibilitychecker.arviqdigitalsolution.live</b></a> as an authorized JavaScript origin. Enter the public client ID only.</p>
 {location.hostname!=='aisearchvisibilitychecker.arviqdigitalsolution.live'&&<p>For a local preview, also authorize the exact origin shown in your browser.</p>}</>}
 <button type="button" className="outline" onClick={connect} disabled={!ready||!!loading||!client.endsWith('.apps.googleusercontent.com')}>Connect Google · read only</button></>:<>
 <select aria-label="Search Console property" disabled={!!loading} value={property} onChange={e=>{choose(e.target.value);show(null)}}>{sites.map(s=><option key={s}>{s}</option>)}</select>
 <div className="keywordActions">
 <input aria-label="Search Console country" disabled={!!loading} value={country} maxLength={3} placeholder="Worldwide · optional IND" onChange={e=>{place(e.target.value.toUpperCase());show(null)}}/>
 <select aria-label="Search Console device" value={device} disabled={!!loading} onChange={e=>{deviceSet(e.target.value);show(null)}}><option value="">All devices</option><option value="DESKTOP">Desktop</option><option value="MOBILE">Mobile</option><option value="TABLET">Tablet</option></select>
 <button type="button" disabled={!!loading} className="outline" onClick={measure}>View performance</button></div>
 </>}
 {(sites.length>0||loading)&&<button type="button" className="txtlink" onClick={clear}>{loading?'Cancel':'Disconnect'}</button>}
 {loading&&<p role="status"><LoaderCircle/>{loading}</p>}
 {error&&<p className="error" role="alert">{error}</p>}
 {data&&<SearchTable {...{data,phrases,add}}/>}
 </div>
}
