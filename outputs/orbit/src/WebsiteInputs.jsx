import React,{useRef} from 'react'
import {AnimatePresence,motion as m} from 'framer-motion'
import {CornerDownLeft,Plus,Link2,Github,ArrowRight,X} from 'lucide-react'

export const row=value=>({id:crypto.randomUUID(),value})
export function WebsiteInputs({mode,field,value,change,rows,setRows,invalid,busy,cancel,waiting,resume}){
 const live=mode==='live',stack=live&&rows.length>0
 const button={type:'button'}
 const current=useRef(null)
 function focus(id){
  requestAnimationFrame(()=>{
   const input=id?document.getElementById('peer-'+id):field.current
   input?.focus({preventScroll:true})
   input?.scrollIntoView({block:'nearest',behavior:'auto'})
  })
 }
 function add(){
  if(!live||busy)return
  const empty=rows.find(r=>!r.value.trim())
  if(empty)return focus(value.trim()?empty.id:null)
  const item=row('')
  setRows([...rows,item]);focus(value.trim()?item.id:null)
 }
 function next(e,i=-1){
  if(!live||e.key!=='Enter'||e.nativeEvent.isComposing)return
  e.preventDefault()
  if(e.repeat||!e.currentTarget.value.trim())return
  if(resume)return resume()
  if(rows[i+1])focus(rows[i+1].id)
  else add()
 }
 function remove(i){
  setRows(rows.filter((_,j)=>i!==j))
  focus((rows[i+1]||rows[i-1])?.id)
 }
 function paste(event,i=-1){
  if(!live)return
  const parts=event.clipboardData.getData('text').trim().split(/[\n\r\t ,]+/).filter(Boolean)
  if(parts.length<2)return
  event.preventDefault()
  const [first,...tail]=parts
  const more=tail.map(row)
  if(i===-1){change(first);setRows([...more,...rows.filter(r=>r.value.trim())])}
  else setRows([...rows.slice(0,i),{...rows[i],value:first},...more,...rows.slice(i+1)])
  focus(more.at(-1).id)
 }
 function action(){
  return busy?<button {...button} key="cancel" className="primary" onClick={cancel}>Cancel <X/></button>:
  <m.button layoutId="run-button" whileTap={{scale:.96}} className="primary" disabled={waiting} type="submit">{stack?'Compare sites':'Run audit'} <ArrowRight/></m.button>
 }
 return <div className={'siteInputs '+(stack?'stack':'')}>
 <div className={'url mainUrl '+(invalid?'invalid':'')}>
 {stack?<span className="siteTag">You</span>:live?<Link2/>:<Github/>}
 <input aria-label={live?'Website URL':'GitHub repository'} type="text" inputMode="url" ref={field} placeholder={stack?'Your website URL':live?'https://example.com':'github.com/owner/repo'} value={value} spellCheck={false} autoComplete="off" autoCapitalize="off" disabled={busy} onChange={e=>change(e.target.value)} enterKeyHint={live?'next':'go'} onKeyDown={next} onPaste={e=>paste(e)}/>
 {action()}</div>
 <AnimatePresence initial={false}>
 {stack&&rows.map(({id,value:v},i)=><m.div key={id} className="peer" initial={{height:0,opacity:0,y:-8}} animate={{height:'auto',opacity:1,y:0}} exit={{height:0,opacity:0,y:-6}} transition={{duration:.23,ease:[.22,1,.36,1]}} onAnimationComplete={()=>{if(document.activeElement?.id==='peer-'+id)current.current?.scrollIntoView({block:'nearest'})}}>
 <div className="url"><span className="siteNumber">{i+1}</span>
 <input id={'peer-'+id} aria-label={'Competitor '+(i+1)+' URL'} placeholder={'Competitor '+(i+1)+' URL'} value={v} type="text" inputMode="url" spellCheck={false} autoComplete="off" autoCapitalize="off" disabled={busy} onChange={e=>setRows(rows.map(r=>r.id===id?{...r,value:e.target.value}:r))} onPaste={e=>paste(e,i)} enterKeyHint="next" onKeyDown={e=>{next(e,i);if(e.key==='Escape'&&!v)remove(i)}}/>
 <button {...button} disabled={busy} style={{visibility:rows.length===1&&!v?'hidden':undefined}} className="icon" aria-label={'Remove competitor '+(i+1)} title="Remove website" onClick={()=>remove(i)}><X/></button>
 </div></m.div>)}
 </AnimatePresence>
 <AnimatePresence>{(stack&&!busy)&&<m.div className="rowActions" ref={current} initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} transition={{duration:.17}}>
 <div>{!busy&&<button {...button} className="addMore" onClick={add}><Plus/>Add more</button>}
 {!busy&&<span className="keyHint"><kbd><CornerDownLeft/> Enter</kbd> adds another URL</span>}</div></m.div>}</AnimatePresence>
 </div>
}
