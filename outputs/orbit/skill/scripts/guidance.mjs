// Page roles are editorial hints. No ranking or traffic is inferred.
const types=[
 ['policy',/\b(privacy|legal|terms|cookie|refund policy)\b/],
 ['pricing',/\b(pricing|prices|plans|fees|tuition)\b/],
 ['process',/\b(how (it|this|we) works?|our process|getting started|onboarding)\b/],
 ['about',/\b(about|our team|our story|who we are)\b/],
 ['contact',/\b(contact|locations|reach us)\b/],
 ['story',/\b(case studies|case study|success stories|portfolio)\b/],
 ['article',/\b(blog|blogs|post|posts|article|articles|insights|guide|guides|news|tutorial)\b/],
 ['event',/\b(events?|conference|meetup|webinar)\b/],
 ['help',/\b(help|faqs?|support|docs|documentation)\b/],
 ['offer',/\b(product|products|class|classes|training|programs?|workshops?|solutions?|courses?|services?|shop|store)\b/]
]
function plain(s){try{return decodeURIComponent(s)}catch{return s}}
const normal=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
export function pageType(u){
 if(u.path==='/')return 'home'
 for(const text of [plain(u.path),u.content?.heading,u.title]){
  const found=types.find(([,re])=>re.test(normal(text)))
  if(found)return found[0]
 }
 return 'general'
}
function topicOf(u){
 const fromPath=plain(u.path).split('/').filter(Boolean).at(-1)?.replace(/[-_]+/g,' ')
 const title=u.title?.split(/\s+[|–—]\s+/)[0]
 const label=[u.content?.heading,title,fromPath].find(t=>t&&t.length>2&&!/^(home|welcome|index|untitled)$/i.test(t))
 return label?.slice(0,90)||'this page'
}
function formatTip(type){
 switch(type){
  case 'process':return 'Turn the workflow into numbered steps. For each step, name who acts, what they do and what the visitor receives. Use an ordered list.'
  case 'pricing':return 'Compare plans in a table with column headers for price, billing period, included usage and limits. Use the actual terms.'
  case 'about':return 'Keep the story in prose. If you introduce several people, group their names, roles and profile links in a list. Skip the change for a single narrative.'
  case 'policy':return 'For a long policy, link a short contents list to the relevant sections. Keep the approved wording intact.'
  case 'event':return 'Turn the schedule into a list of sessions with a start time, time zone and speaker for each confirmed session.'
  case 'offer':return 'List what the customer receives and what they must provide. Use a comparison table only when there are genuinely different options.'
  default:return 'When the answer has a sequence, use an ordered list. For a choice between options, use a table with named columns. Keep a short, single answer in prose.'
 }
}
function dateTip(type){
 switch(type){
  case 'policy':return 'Show the approved effective date near the policy heading. Wrap it in a time element with a matching datetime value.'
  case 'event':return 'Show the confirmed start time and time zone in a time element. Match the event schedule and any Event markup. Keep the article publication date separate.'
  case 'article':case 'story':return 'Put the original publication date by the byline in a time element. Add a separate update date only after a substantive revision.'
  case 'pricing':return 'If rates have a stated effective date, put it next to the rates and mark it up with time. Leave undated offers alone.'
  default:return 'Leave evergreen pages undated when timing is irrelevant. If a change affects a reader’s decision, show its real date in a time element with a matching datetime value.'
 }
}
export function repair(check,path,source=false){
 const type=pageType({path})
 const suggestions={
  title:['Give the route one title based on the page subject. Remove the repeated brand from the page or the shared layout.','View source and inspect the browser tab. Both show one descriptive title with the brand at most once.'],
  unique:['Replace the shared fallback with the specific service, article or event name for each route. Keep the brand in one template.','Run the same crawl. Each distinct page has its own title and equivalent URLs point to the preferred version.'],
  description:['Write one sentence naming the audience, what the page answers and the next step. Set it as the route’s meta description.','Check the initial HTML and rendered head. Each has one nonempty description that fits the visible page.'],
  canonical:['Check the HTTP Link header first. Choose the intended public version and declare its absolute URL consistently in the page head or response header.','Open the destination. It returns HTTP 200 and shows equivalent content. The header and HTML give no conflicting URLs.'],
  lang:['Set the root html element’s lang value from the actual language of each route. Use a language tag such as en for English.','Inspect the root element on each language variant and check that its language tag matches the visible copy.'],
  zoom:['Use width=device-width and initial-scale=1 in the viewport. Remove user-scalable=no and restrictive maximum-scale values.','Zoom to 200% on a phone. Text stays readable and the main action is still reachable.'],
  index:['Confirm whether this URL belongs in search. Remove unintended noindex rules from the page template and hosting headers. Keep private pages excluded.','Check the final HTTP response and robots meta tags. Public pages permit indexing and intentional exclusions remain in place.'],
  links:['Open the broken destination shown in the evidence. Correct the referring link or restore its intended page. Fix shared navigation once at the template.','Follow each corrected link from its original page. The destination returns 200 and answers the visitor’s request. Recheck the shared links.'],
  alt:['Describe what each informative image contributes in context. Set alt="" on decorative images. For linked images, describe the action or destination.','Inspect each flagged image with a screen reader or accessibility tree. Meaningful images have useful names and decorative images are skipped.'],
  sitemap:['Publish the preferred public URLs in an XML sitemap. Reference its absolute address in robots.txt. Check that the site does not serve a homepage fallback at that address.','Fetch the sitemap and any child maps. Each returns readable XML. Spot-check that listed URLs return 200 and are intended for search.'],
  heading:['Give the main subject a clear visible H1. Move unrelated banner headings to an appropriate level and keep the primary heading stable during animations.','Check the initial HTML and rendered page. A single descriptive main heading identifies the page even with motion disabled.'],
  body:['Render the heading, core answer and useful links in server HTML or a static page. Load interactive controls after this content.','Disable JavaScript and reload. The visitor can still read the main answer and follow the key links.'],
  structure:['Split the explanation at real topic changes. Use descriptive H2 headings and reserve H3 for questions within those sections.','Read the heading outline alone. It describes the page in order and each subsection belongs to its parent.'],
  answer:['Put a direct answer under the page heading. State who it applies to, what they can do and any important limit before the detail.','Read the opening paragraph in isolation. Its subject, answer and conditions are clear and agree with the rest of the page.'],
  snippet:['Review preview restrictions in the template and response headers. Remove nosnippet or max-snippet:0 only where a public preview is intended.','Check the final headers and HTML. Preview permissions match the publisher’s intent, including any deliberately excluded passages.'],
  format:[formatTip(type),'Check the reading order on a phone. List items are announced as a list, or each table value has a clear header. A single prose answer can stay as it is.'],
  date:[dateTip(type),'Compare the visible date, datetime attribute and any structured date with the original record. If no date is relevant, document that decision and leave the page unchanged.'],
  schema:['Repair invalid JSON first. Where markup is useful, choose a type that describes visible content and populate it with verified details from the page.','Parse the JSON-LD, compare each fact with the visible copy and validate the applicable type. Remove unsupported claims.'],
  entity:['Name the responsible organization or author near the content. Link to a real profile or About page and use the same name in relevant structured data.','Follow the profile link and compare the name on the page, profile and markup. All three identify the same publisher.'],
  sources:['For each factual claim that needs support, link to the original study, documentation or data beside the claim. Skip decorative citations.','Open the cited source and verify the claim, time period and population against it. Remove or qualify any unsupported statement.'],
  social:['Set a page-specific Open Graph title and an absolute, public image URL in the head. Use a shared fallback for pages without their own image.','Fetch the image without signing in. It returns an image with HTTP 200. Refresh the link preview and check the title and crop.'],
  bots:['Check the affected user-agent groups against the publisher’s policy. Change only unintended restrictions on public paths and keep training preferences separate.','Read the served robots.txt and test the intended URL against each relevant agent’s rules. Check server logs for delivery where available.'],
  text:['Rewrite the page around one specific claim. Open with a concrete number, example, or named result instead of a generic opener. Cut the filler that adds no information.','Reread the page with the adjectives and buzzwords removed. The core message should still stand on its own.'],
  vocab:['Replace each flagged word with the plain term it is standing in for. Remove it entirely where it carries no specific claim.','Search the page for the flagged words. None remain except where the term is a proper noun or an unavoidable label.'],
  phrases:['Replace each formulaic phrase with a direct statement of the specific thing it was gesturing at. Remove any that only pad the copy.','Read each flagged phrase in context. It should say something this page could not say otherwise.'],
  invisible:['Remove the zero-width, BOM and non-breaking-space artifacts. Re-paste the copy from the source of record rather than a rendered page.','Reopen the source and search for the flagged characters. The visible page is unchanged after cleanup.'],
  layout:['Remove the generic visual pattern or replace it with one that is specific to this product. Keep motion subtle, glows rare and status labels honest.','Compare the changed section against the surrounding design. The pattern no longer reads as a default template.'],
  ui:['Keep only claims you can verify. Give each one a visible basis and date, and remove the decorative emoji-as-icons and self-assigned badges.','Open the interface. Each remaining claim has a visible source or link, and no decorative emoji remain.']
 }
 const [fix,verify]=suggestions[check.key]||[check.fix,check.verify]
 return {fix:source?'Check the deployed page first. '+fix:fix,verify}
}

// Each brief is a set of questions for the editor. Never invent prices, dates or claims.
const outlines={
 home:['Introduce the offer','Who is this for?', 'Name the people you serve and the problem that brought them here.',
  'What can I do here?', 'Show the main choices with one sentence about each outcome and a descriptive link to its page.',
  'What does a real result look like?', 'Show one documented example and explain how the outcome was measured.'],
 offer:['Help someone choose','Who is this for?', 'Explain the problem this solves, who benefits and when another option would fit better.',
  'What’s included?', 'Give a concrete example of the deliverable, requirements and what is outside the scope.',
  'What does it cost and how do I start?', 'Explain the price or quote factors, typical steps and what happens after the first inquiry.'],
 pricing:['Make costs easy to compare','Which plan fits my needs?', 'Show one real use case per option and the usage limit that changes the choice.',
  'What is the full cost?', 'Work through a realistic bill with currency, billing period, add-ons and taxes where applicable.',
  'What changes when I switch or cancel?', 'Describe the actual renewal and cancellation terms and link to the current policy.'],
 process:['Explain the next steps','What do I need before I start?', 'List required inputs and show an example of a complete submission.',
  'What happens at each step?', 'Walk through a real example from the first action to the result. Give the owner and output of each step.',
  'What happens if something goes wrong?', 'Document a common delay, the recovery step and where to get help.'],
 about:['Show who is responsible','Who is behind the work?', 'Introduce the people doing the work, their roles and the audience they serve.',
  'How do we approach a project?', 'Explain a real decision your team made, the trade-off and the resulting change.',
  'Where can I see the work?', 'Link to a named project or published work that readers can check.'],
 policy:['Keep the policy understandable','Who does this cover?', 'Add a plain-language scope summary consistent with the approved policy.',
  'Which terms apply?', 'Link to the relevant sections and show a genuine effective date if available.',
  'How can I ask a question?', 'Provide the correct contact route and keep the full policy accessible.'],
 event:['Help visitors attend','When and where is it?', 'State the confirmed date, time zone, venue or online access and current registration status.',
  'What will I learn?', 'List confirmed sessions, speakers and the outcome of each session.',
  'How do I take part?', 'Give registration steps, accessibility information and what to bring. Afterward, link to available materials.'],
 article:['Answer the central question','What is the short answer?', 'Open with the conclusion, when it applies and the main exception.',
  'How does this work in practice?', 'Show a worked example using actual inputs, the method and the outcome.',
  'What supports this conclusion?', 'Link to primary evidence and explain what it cannot establish. Name the author and review date where relevant.'],
 help:['Solve a specific problem','What does the problem look like?', 'Give the exact symptom and a way to distinguish it from related problems.',
  'How do I fix it?', 'List tested steps in order and the expected result after the key action.',
  'How do I know it worked?', 'Show a success check, a fallback and the support route if it fails.'],
 story:['Document an outcome','What was the starting point?', 'Describe the original constraint and baseline with permission.',
  'What changed?', 'Describe the intervention, timeline and the decision that mattered most.',
  'What was the result?', 'Report the measured change and time window, and explain any limitations.'],
 contact:['Make the next action clear','Who should I contact?', 'Map common requests to the right team or channel.',
  'What should I send?', 'List only the information required to handle the request.',
  'When can I expect a reply?', 'Give actual availability, time zone and a fallback contact where appropriate.'],
 general:['Make the page useful','What does this cover?', 'Answer the main visitor question and set out who the answer applies to.',
  'What is a practical example?', 'Show an actual scenario with inputs, steps and a verifiable result.',
  'What should I do next?', 'Link to the next relevant guide or action and explain when to use it.']
}
const exclusions=new Set(['the','for','are','with','from','your','our','and','you','what','how','why','this','that','can','all','more','about','use','work','does','have','will','who','when','need','where','page','here','www','com','home','services','best','get','into','their'])
const terms=text=>new Set(normal(text).split(' ').filter(t=>t.length>2&&!exclusions.has(t)))
const intersection=(a,b)=>[...a].filter(t=>b.has(t))
const asText=u=>[plain(u.path),u.title,u.content?.heading,...(u.content?.sections||[])].filter(Boolean).join(' ')
const priorities=['index','body','links','title','unique','heading','canonical','zoom','description','structure','answer','format','sources','entity','date']
const util=new Set(['policy','contact','about'])
export function planIndex(site){
 const failures=new Map()
 for(const c of site.checks){
  for(const [path] of c.misses){
   if(!failures.has(path))failures.set(path,new Set())
   failures.get(path).add(c.key)
  }
 }
 const query=terms(site.input.keyword)
 const pages=site.units.map(u=>{
  const failed=failures.get(u.path)||new Set()
  const type=pageType(u)
  const matching=intersection(query,terms(asText(u)))
  const score=(util.has(type)?-50:0)+(u.path==='/'?5:0)+(type==='offer'?4:0)+
   priorities.slice(0,6).filter(k=>failed.has(k)).length*3+matching.length*10
  return {u,type,failed,matching,score}
 })
 if(site.input.scope!=='keyword')pages.sort((a,b)=>b.score-a.score)
 return pages
}
function comparisonIdea(item,peers,keyword){
 const own=terms(asText(item.u))
 const options=[]
 for(const peer of peers){
  for(const page of peer.units){
   const sameKind=item.type===pageType(page)
   const shared=intersection(terms(asText(page)),own)
   if(!keyword&&(!sameKind||(!shared.length&&['general','article','offer','story','event'].includes(item.type))))continue
   if(keyword&&!shared.length&&page!==peer.units[0])continue
   const sections=page.content?.sections||[]
   const candidate=sections.find(s=>{
    const topic=terms(s)
    return topic.size>=2&&[...topic].filter(t=>!own.has(t)).length>=2&&
     !/cookie|newsletter|navigation|subscribe|follow us|contact us|copyright/i.test(s)
   })
   if(candidate)options.push({title:candidate,domain:new URL(peer.input.target).hostname,path:page.path,score:shared.length+(sameKind?4:0)})
  }
 }
 return options.sort((a,b)=>b.score-a.score)[0]
}
export function contentPlan(item,index,site,peers=[]){
 const {u,type,failed}=item
 const topic=topicOf(u)
 const outline=outlines[type]
 const query=site.input.keyword||''
 const sections=u.content?.sections||[]
 const subject=terms(asText(u))
 const hasContent=u.content?.chars!==0&&!failed.has('body')
 const prompts=[1,3,5].map(i=>{
  const aim=terms(outline[i]+' '+outline[i+1])
  const similar=sections.find(s=>intersection(aim,terms(s)).length>=2||normal(s)===normal(outline[i]))
  return {heading:outline[i],detail:outline[i+1],similar}
 })
 const blocker=priorities.slice(0,7).find(k=>failed.has(k))
 const issue=blocker&&site.checks.find(c=>c.key===blocker)
 const next=issue?repair(issue,u.path):null
 const context=query?'Search phrase “'+query+'”. ':''
 const observed=u.content?u.content.chars+' characters of main text and '+sections.length+(sections.length===10?'+':'')+(sections.length===1?' section heading':' section headings')+' recorded.':'Based on the saved URL, title and checks. Re-audit for a fresh outline.'
 const refs=u.linkedFrom||[]
 let related,weight=0
 for(const o of index){
  if(o===item||util.has(o.type)||o.failed.has('index'))continue
  const common=intersection(subject,terms(asText(o.u))).length
  const score=common+(o.type==='home'?0.5:0)+(common&&o.type==='offer'?0.5:0)
  if(score>weight){related=o.u;weight=score}
 }
 const linking=failed.has('index')?'Confirm this URL belongs in search before adding internal links. For an intentional exclusion, keep the existing access policy.':related?(refs.includes(related.path)?'Review the link from '+related.path+' to '+u.path+'. Make its text describe the destination.':
  'Check '+related.path+' for a useful place to link to '+u.path+'. Use a descriptive label about “'+topic+'” only if it helps that reader.'):
  'Link this page from a relevant public guide or navigation page. Check that a visitor can reach it without a site search.'
 const first=next?{title:issue.title,text:next.fix,verify:next.verify,key:issue.key}:
  {title:outline[0],text:!hasContent?'Verify the main text is present in the first HTML response before planning new sections.':
   (u.content?.lead===false?'Add a brief introduction. ':'Review the opening. ')+outline[2],verify:'Ask a reader to explain the purpose of the page and their next step using only the opening.'}
 return {path:u.path,topic,context:context+observed,first,prompts,linking,example:comparisonIdea(item,peers,query),
  caution:failed.has('index')?'Check the indexing decision first. If this exclusion is deliberate, skip search promotion.':
    util.has(type)?'Prioritize accurate information and an easy next step here. Keep search-focused copy on the relevant offering or guide.':
    query&&!item.matching.length?'The phrase has no clear word overlap with the captured outline. Confirm that the page answers the same question before editing.':'',
  ongoing: type==='event'?'After the event, update the status, remove obsolete registration links and publish any available recap.':
   type==='policy'?'Review whenever the underlying policy changes. Keep effective dates and archived versions accurate.':
   'Each month, choose one recurring customer question. Update the most relevant section with a verified example. Create a separate guide only for a distinct task.'}
}

// A literal wording check, independent of search volume or rank data.
export function focusReview(u,phrase){
 const query=normal(phrase)
 if(!query)return null
 const fields=[['title',u.title],['H1',u.content?.heading],['section headings',u.content?.sections?.join(' / ')]]
 const contains=value=>(' '+normal(value)+' ').includes(' '+query+' ')
 const found=fields.filter(([key,v])=>key==='section headings'?u.content?.sections?.some(contains):contains(v)).map(([key])=>key)
 const scope=u.content?'the title and recorded headings':'the saved title'
 const evidence=found.length?'Exact wording appears in the '+found.join(' and ')+'.':'No exact wording found in '+scope+'.'
 const action=found.length?'Read the first paragraph. Give a direct answer to the searcher’s question and support it with a worked example.':
  'Check whether this page answers the same question. If so, use natural wording in the title or main heading. If the intent differs, choose another page.'
 return {evidence,action}
}
