from pathlib import Path
f=Path('src/main.jsx')
s=f.read_text().replace("import {collect}","import {WebsiteInputs,row} from './WebsiteInputs'\nimport {collect}")
s=s.replace("const [compare,setCompare]=state(false),[others,setOthers]=state(''),[extra,setExtra]=state('')","""const [rows,setRows]=state([]),[extra,setExtra]=state('')
 const compare=mode==='live'&&rows.length>0
 const others=rows.map(r=>r.value.trim()).join('\\n')""")
s=s.replace("setOthers(i.others||'');setExtra(i.extra||'');setCompare(!!i.compare);","setRows((i.others||'').split(/[\\s,]+/).filter(Boolean).map(row));setExtra(i.extra||'');")
s=s.replace("if(!busy)run({mode,target:values[mode]","""if(compare&&rows.some(r=>!r.value.trim())){error('Enter the next competitor URL or remove the empty row.');return}if(!busy)run({mode,target:values[mode]""")
a=s.index(" {mode==='live'&&<button type=\"button\" disabled={!!busy} className={'compareToggle")
b=s.index(" {err&&",a)
s=s[:a]+""" </div>
 <WebsiteInputs mode={mode} field={field} value={values[mode]} change={v=>{edit({...values,[mode]:v});error('')}} rows={rows} setRows={r=>{setRows(r);error('')}} invalid={!!err} busy={!!busy} cancel={()=>controller.current?.abort()}/>
"""+s[b:]
s=s.replace("<section className=\"hero\"><div className={'wrap stage '+(compare&&mode==='live'?'expand':'')}>","<section className=\"hero\"><div className={'wrap stage '+(compare?'expand':mode==='live'&&values.live.trim()?'typing':'')}>")
f.write_text(s)
