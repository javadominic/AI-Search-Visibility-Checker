const definitions=[
 ['SEO','title','One descriptive title','Use the page topic as the title and add the brand once in the layout.','Inspect the final head and browser tab for a single, unique title.'],
 ['SEO','description','Page description','Summarize the page’s purpose and the visitor’s next step in the description.','Check that the rendered page has one nonempty meta description.'],
 ['SEO','canonical','Preferred URL','Check any HTTP canonical, then specify one absolute preferred URL for equivalent content.','Check that the declared URL returns 200 and matches the intended indexable page.'],
 ['SEO','lang','Document language','Set the HTML lang attribute from the page locale.','Inspect the root element on every language variant.'],
 ['SEO','zoom','Mobile zoom','Set width=device-width, initial-scale=1 and remove zoom restrictions.','Zoom to 200% on a phone. Confirm navigation and actions still work.'],
 ['SEO','index','Indexing controls','Check whether the route should be public. Preserve intentional exclusions.','Inspect both response headers and the final robots meta tag.'],
 ['SEO','alt','Image alternatives','Describe informative images. Give decorative images an empty alt attribute.','Review each image in context and inspect its accessible name.'],
 ['SEO','links','Internal destinations','Update the referring link or restore the missing page.','Follow the affected links and confirm a useful 200 response.'],
 ['SEO','unique','Distinct page titles','Replace the generic fallback with a unique title for each route.','Compare titles across all distinct pages in the sample.'],
 ['SEO','sitemap','Sitemap discovery','Publish an XML sitemap of preferred public pages and reference it in robots.txt.','Fetch the map and confirm that listed URLs resolve to the right pages.'],
 ['AEO','heading','Main heading','Add a persistent, descriptive H1 explaining the subject.','Verify the heading remains clear with animations paused.'],
 ['AEO','body','Readable main text','Serve the central explanation as text in the initial document.','Compare page source with the visible content after scripts run.'],
 ['AEO','structure','Section headings','Use H2 and H3 headings to separate the questions visitors need answered.','Read the headings as an outline and verify they make sense in order.'],
 ['AEO','answer','Question or summary','If helpful, add a direct answer under a descriptive question or a short introductory summary.','Read it in isolation and verify scope, dates and important limitations.'],
 ['AEO','snippet','Snippet eligibility','Review nosnippet and max-snippet directives against publishing intent.','Check the rendered head and HTTP headers for unintended restrictions.'],
 ['AEO','format','Scannable answers','Where useful, add steps, a comparison table or a definition list.','Check that the format fits the question and is accessible on a phone.'],
 ['GEO','schema','Structured data','Add relevant structured data based on visible facts. Avoid adding unrelated types.','Parse the final markup and validate any eligible rich result separately.'],
 ['GEO','entity','Identifiable publisher','Name the publisher or author and link to a supporting profile. Match structured data to visible identity.','Confirm the name and profile agree across the website and external references.'],
 ['GEO','sources','Supporting sources','For factual claims, cite the relevant primary source next to the claim.','Check the link and verify the claim, publication date and scope.'],
 ['GEO','date','Explicit dates','Show a meaningful publication, review or event date when time matters.','Confirm the visible date agrees with the underlying event or change.'],
 ['GEO','social','Sharing metadata','Add an Open Graph title and image with a public URL in the shared layout.','Refresh the social preview and verify that the image loads.'],
 ['GEO','bots','AI search access','Review crawler instructions against the publisher’s choices. Keep training policy separate.','Inspect the robots groups and, if available, confirm delivery in server logs.'],
 ['SLOP','text','AI-slop copy risk','Rewrite padded copy with specific facts, named examples and concrete numbers. Remove generic buzzwords.','Reread the page in isolation. It should survive with the adjectives and buzzwords taken out.'],
 ['SLOP','vocab','Slop vocabulary','Cut repeated marketing verbs and buzzwords. Keep only terms that carry a real, specific claim.','Search the page for each flagged word. Replace it with a plain description or remove it.'],
 ['SLOP','phrases','Cliché phrases','Replace formulaic openers, fillers and platitude closings with direct, specific statements.','Read the flagged phrases in context. Each should say something the page could not say otherwise.'],
 ['SLOP','invisible','Invisible characters','Remove zero-width, BOM and non-breaking space artifacts, usually pasted from a generator or CMS editor.','Reopen the source and search for the flagged characters. The visible page is unchanged after cleanup.'],
 ['SLOP','layout','Generic UI layout','Replace generic visual patterns with intentional ones. Keep motion subtle, glows rare and status labels honest.','Compare the flagged pattern against the surrounding design. Remove it or replace it with a specific alternative.'],
 ['SLOP','ui','Honest interface claims','State only claims you can verify, with the basis and date. Remove emoji-as-icons and self-assigned badges.','Open the interface. Each remaining claim has a visible source or link and the UI has no decorative emoji.']
]
export const rules=definitions.map(([group,key,title,fix,verify])=>({group,key,title,fix,verify}))
export function summarize(input,units,mode,limits=[],meta={}){
 const groups=input.groups||['SEO','AEO','GEO']
 const checks=[]
 for(const def of rules.filter(r=>groups.includes(r.group))){
  let seen=0;const misses=[],hits=[]
  for(const u of units){
   const v=u.results[def.key]
   if(!v)continue
   seen++
   const pair=[u.path,String(v[1]||'').slice(0,200)]
   if(v[0])hits.push(pair);else misses.push(pair)
  }
  if(seen)checks.push({...def,seen,misses,hits:hits.slice(0,3),priority:!misses.length?'Pass':['title','zoom','links','index','body','heading'].includes(def.key)?'High':'Review'})
 }
 const scores={}
 for(const group of groups){
  const cc=checks.filter(x=>x.group===group)
  const n=cc.reduce((s,x)=>s+x.seen,0)
  scores[group]=n?Math.round(100*(1-cc.reduce((s,x)=>s+x.misses.length,0)/n)):null
 }
 return {mode,input,checks,scores,limits,units:units.map(({results,...u})=>u),date:new Date().toISOString(),...meta}
}

export function liveReport(input,items,map,limits=[],meta={}){
 const good=items.filter(p=>p.results)
 if(!good.length)throw Error(items[0]?.error||'No readable public HTML found. Check the domain and crawler rules.')
 const titles=new Map(),byURL=new Map()
 for(const item of items){
  if(item.title){
   const k=item.title.toLowerCase()
   if(!titles.has(k))titles.set(k,[])
   titles.get(k).push(item.path)
  }
  if(item.results||[404,410].includes(item.status))byURL.set(item.href,item)
 }
 for(const item of items)if(item.redirect&&byURL.has(item.redirect))byURL.set(item.href,byURL.get(item.redirect))
 for(const page of good)page.linkedFrom=[]
 for(const p of good){
  if(good.length>1&&p.title){
   const peers=titles.get(p.title.toLowerCase())
   p.results.unique=[peers.length===1,peers.length===1?p.title:'Same title as '+(peers[0]===p.path?peers[1]:peers[0])]
  }
  const known=p.links.map(l=>byURL.get(l)).filter(Boolean)
  for(const destination of new Set(known)){
   if(destination.linkedFrom&&destination!==p&&destination.linkedFrom.length<4)destination.linkedFrom.push(p.path)
  }
  if(known.length){
   const bad=known.filter(r=>[404,410].includes(r.status))
   p.results.links=[!bad.length,bad.slice(0,5).map(r=>r.path+' ('+r.status+')').join(', ')||known.length+' checked destinations without a 404 or 410']
  }
  p.evaluated=Object.keys(p.results).filter(k=>p.results[k]&&input.groups.includes(rules.find(r=>r.key===k)?.group))
 }
 if(map)good[0].results.sitemap=map
 return summarize(input,good.map(({href,links,blocked,robots,...u})=>u),'live',limits,{...meta,attempted:items.length})
}
