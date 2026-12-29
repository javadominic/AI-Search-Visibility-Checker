// Slop analysis: local, deterministic, no model, no network.
// Five weighted dimensions (20 each) + bonuses, scored 0-100.
// Signals only — never an authorship claim. Curated for website, marketing and ad copy.
// Keep all tuning in this one file: lists, curves and gates are data, not logic.

// ---- vocabulary tiers ------------------------------------------------------
// t1: strong tells in web copy (weight 3) · t2: medium (weight 2) · t3: light (weight 1)
export const TIER1=new Set([
'delve','leverage','elevate','empower','harness','unleash','unlock','reimagine','redefine',
'game-changer','groundbreaking','revolutionize','paradigm','synergy','tapestry','myriad','plethora',
'testament','cornerstone','pivotal','robust','comprehensive','cutting-edge','seamless','holistic',
'catalyze','spearhead','catapult','supercharge','streamline','unveil','embark','multifaceted',
'best-in-class','world-class','industry-leading','state-of-the-art','future-proof','mission-critical',
'mantra','deep dive','thought leader','thought leadership','mindset shift','disruptive',
'transformative','the power of','unlock your','tap into the power','seamlessly','next-level',
'next-gen','award-winning','cutting edge','endlessly','mantra'
])
export const TIER2=new Set([
'innovative','innovation','foster','cultivate','navigate','bolster','amplify','illuminate','captivate',
'proven','end-to-end','full-stack','best practices','turnkey','enterprise-grade','frictionless',
'effortless','revolutionizing','redefining','next-generation','seamless experience','seamless integration',
'award winning','top-notch','drive meaningful','meaningful results','drive results','move the needle',
'low-hanging fruit','to the next level','scalable','trusted','industry leader','end-to-end solution',
'plug and play','unlock the power','unlock your potential','unleash the power','streamline your',
'elevate your','empower your','foster a culture','revolutionize','reimagined','transforming'
])
export const TIER3=new Set([
'crucial','vital','essential','significant','remarkable','exceptional','notable','noteworthy','invaluable',
'powerful','key driver','critical','premier','foremost','compelling','exemplary','meticulous','versatile',
'commendable','impeccable','unparalleled','furthermore','moreover','additionally','consequently',
'nevertheless','subsequently','accordingly','nonetheless','ultimately','arguably','indeed','essentially',
'paramount','substantial','pragmatic','distinctive','foundational','instrumental','proactive','insightful',
'strategic','sustainable','inclusive','authentic','inherent'
])
const TIER_WEIGHT=[0,3,2,1]
function tierOf(w){
 const s=w.toLowerCase().replace(/['’]/g,"'")
 if(TIER1.has(s))return 1
 if(TIER2.has(s))return 2
 if(TIER3.has(s))return 3
 return 0
}

// ---- cliché phrases: [phrase, category, soft] --------------------------------
// soft: common in everyday writing too; counted, but not flagged as a strong tell.
export const PHRASES=[
['in today\'s fast-paced world','opener',0],['in the fast-paced world','opener',0],['in an ever-evolving','opener',0],
['ever-evolving landscape','opener',0],['in the digital age','opener',0],['in today\'s digital age','opener',0],
['in the modern world','opener',0],['in today\'s world','opener',0],['in a world where','opener',0],
['in the rapidly evolving','opener',0],['in the dynamic world','opener',0],['welcome to our','opener',0],
['picture this','opener',0],['ever wondered','opener',0],['are you tired of','opener',0],
['are you ready to','opener',0],['let\'s dive into','opener',0],['dive deep','opener',0],
['the ultimate guide','opener',0],['the complete guide','opener',0],['a comprehensive guide','opener',0],
['more important than ever','filler',0],['it\'s worth noting','filler',0],['it is worth noting','filler',0],
['it\'s important to note','filler',0],['it is important to note','filler',0],['it should be noted','filler',0],
['it goes without saying','filler',0],['without further ado','filler',0],['needless to say','filler',0],
['at the end of the day','filler',1],['when it comes to','filler',1],['in this article','filler',1],
['in this blog','filler',1],['in this section','filler',1],['in this post','filler',1],
['let\'s take a look','filler',0],['let\'s take a closer look','filler',0],['let\'s explore','filler',0],
['let\'s delve','filler',0],['as we can see','filler',1],['it\'s not just about','filler',0],
['here\'s the thing','filler',0],['here\'s the deal','filler',0],['here\'s why','filler',1],
['but here\'s the catch','filler',0],['and the best part','filler',0],['the result?','filler',0],
['the outcome?','filler',0],['the answer?','filler',0],['it is safe to say','filler',0],
['it\'s important to remember','filler',0],
['studies show','authority',1],['studies have shown','authority',1],['research shows','authority',1],
['research suggests','authority',1],['research indicates','authority',1],['experts agree','authority',0],
['experts say','authority',1],['according to experts','authority',1],['it is well known','authority',1],
['it is widely known','authority',1],['it is generally accepted','authority',1],
['it cannot be overstated','authority',0],['it is undeniable','authority',0],
['the data speaks for itself','authority',0],['the evidence is clear','authority',1],
['evidence shows','authority',1],['backed by science','authority',0],['proven to be','authority',0],
['industry leaders recognize','authority',0],
['drive meaningful','buzz',0],['meaningful results','buzz',0],['deliver measurable','buzz',0],
['move the needle','buzz',0],['low-hanging fruit','buzz',0],['next level','buzz',1],
['unlock the power','buzz',0],['unlock your','buzz',0],['unleash the power','buzz',0],
['tap into the power','buzz',0],['elevate your','buzz',0],['supercharge your','buzz',0],
['streamline your','buzz',0],['empower your','buzz',0],['foster a culture','buzz',0],
['holistic approach','buzz',0],['multifaceted approach','buzz',0],['best practice','buzz',1],
['world-class solutions','buzz',0],['industry-leading solutions','buzz',0],
['cutting-edge technology','buzz',0],['cutting-edge solutions','buzz',0],['paradigm shift','buzz',0],
['seamless experience','buzz',0],['seamless integration','buzz',0],['turnkey solution','buzz',0],
['end-to-end solution','buzz',0],['end-to-end solutions','buzz',0],
['the possibilities are endless','platitude',0],['endless possibilities','platitude',0],
['only time will tell','platitude',0],['the future is bright','platitude',0],
['the sky\'s the limit','platitude',0],['a brighter future','platitude',0],
['making the world a better','platitude',0],['stands as a testament','platitude',0],
['continues to evolve','platitude',0],['shaping the future','platitude',0],
['pave the way','platitude',0],['the future holds','platitude',0],['push the boundaries','platitude',0],
['set the standard','platitude',0],['the key to success','platitude',0],['follow your passion','platitude',0],
['what matters most','platitude',1],['honor your journey','platitude',0],['give yourself grace','platitude',0],
['embrace your','platitude',0],
['is defined as','definition',1],['is defined','definition',0],['is a type of','definition',1],
['refers to the','definition',1],['refers to a','definition',1],['plays a crucial role','definition',0],
['plays a key role','definition',0],['plays an important role','definition',0],
['is characterized by','definition',1],['can be broadly','definition',1],['in simple terms','definition',1],
['in layman\'s terms','definition',0],['a branch of','definition',0],['the process of','definition',1],
['great question','chat',0],['excellent question','chat',0],['that\'s an excellent','chat',0],
['i hope this helps','chat',0],['feel free to reach','chat',0],['based on the information provided','chat',0],
['based on your requirements','chat',0],['based on your needs','chat',0],['certainly,','chat',1],
['furthermore,','connector',1],['moreover,','connector',1],['in addition,','connector',1],
['on the other hand,','connector',1],['in contrast,','connector',1],['by the same token','connector',1],
['with that in mind','connector',1],['having said that','connector',1],['that being said','connector',1],
['in terms of','connector',1],
['trusted by','claim',0],['loved by','claim',0],['chosen by','claim',0],['relied on by','claim',0],
['top-rated','claim',0],['market leader','claim',0],['world leader','claim',0],
['millions of','claim',0],['thousands of','claim',1],['over a million','claim',0],
['triple your','claim',0],['double your','claim',0],['boost your','claim',1],
['skyrocket','claim',0],['number one','claim',1],['best in the industry','claim',0],['#1 rated','claim',0]
]
const PHRASE_LOWER=PHRASES.map(([p])=>p.toLowerCase())
const PHRASE_RE=PHRASE_LOWER.map(p=>new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'))

// ---- universal signal data -------------------------------------------------
export const INTENS=new Set(['very','really','truly','highly','incredibly','remarkably','extremely',
'absolutely','deeply','profoundly','exceptionally','particularly','significantly','substantially','fundamentally'])
export const TRANS=new Set(['however','furthermore','additionally','moreover','consequently','nevertheless',
'subsequently','accordingly','nonetheless','thus','therefore','notably','importantly','similarly',
'essentially','ultimately','arguably','indeed','alternatively','interestingly','meanwhile'])
const VAGUE=['this field','this industry','this space','this domain','this area','the world','our world',
'the digital world','the digital landscape','ever-evolving','fast-paced world','the modern world',
'in the industry','our industry','the landscape','the sector']
const PLAT_END=['the possibilities are endless','endless possibilities','only time will tell','the future is bright',
'the sky\'s the limit','a brighter future','making the world a better','stands as a testament','continues to evolve',
'shaping the future','shape the future','it remains to be seen','pave the way','the future holds','push the boundaries']
// severity: critical (paste artifact), warning (typing artifact), info (stylistic)
export const INVISIBLE=[
[0x200b,'Zero-width space','critical'],[0x200c,'Zero-width non-joiner','critical'],[0x200d,'Zero-width joiner','critical'],
[0xfeff,'Byte-order mark','critical'],[0x2060,'Word joiner','critical'],[0x00ad,'Soft hyphen','critical'],
[0x200e,'Left-to-right mark','critical'],[0x200f,'Right-to-left mark','critical'],
[0x00a0,'Non-breaking space','warning'],[0x202f,'Narrow no-break space','warning'],[0x2009,'Thin space','warning'],
[0x2014,'Em dash','info'],[0x2019,'Curly apostrophe','info'],[0x201c,'Curly double quote','info'],[0x2026,'Ellipsis','info']
]
// stop-words for the language gate
const STOP_EN=new Set(['the','of','and','to','in','is','it','that','for','was','on','with','as','are','be','this',
'have','or','by','not','but','from','at','an','they','we','you','he','she','his','her','their','our','my','your',
'its','which','will','can','would','has','had','were','been','there','what','when','who','how','if','so','do',
'no','than','about','into','these','those','them','us','me','him','i','a','am','also','more','most','very','just',
'then','while','each','such','only','own','same','new','may','many','much','some','any','all','both'])
const STOP_ES=new Set(['de','la','que','en','y','a','el','los','las','un','una','por','con','para','como','pero',
'su','se','del','al','lo','este','esta','muy','también','hay','está','sus','entre','cuando','sobre','ser','tiene','todo'])
const STOP_FR=new Set(['de','la','le','les','des','est','et','une','qui','dans','pour','pas','sur','avec','ce','il',
'elle','nous','vous','au','aux','du','je','ne','mais','ou','sont','cette','ces','être','comme','tout','leur','ont','si'])
const STOP_DE=new Set(['der','das','und','ist','nicht','ich','sie','für','auf','den','dem','ein','eine','einer',
'einem','einen','auch','sich','von','zu','wir','es','dass','wie','oder','aber','wird','sind','bei','nach','noch'])
const STOP_TR=new Set(['ve','bu','için','ile','daha','çok','olarak','gibi','ama','değil','kadar','sonra','olan','bir','di'])

// ---- helpers -----------------------------------------------------------------
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function mean(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:0}
function std(a){if(a.length<2)return 0;const m=mean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)}
function cv(a){const m=mean(a);return m>0?std(a)/m:0}
const CURVE=[0,8,12,15,17,18,19,20]
function curveScore(d){if(d>=CURVE.length-1)return CURVE[CURVE.length-1];const a=Math.floor(d);return Math.round(CURVE[a]+(CURVE[a+1]-CURVE[a])*(d-a))}

// Language gate: stop-word share per language. English-tuned lists only run in English;
// TTR / structure / substance / invisible signals are universal.
export function detectLang(words){
 if(!words.length)return{lang:'unknown',evidence:null}
 const w=words.map(x=>x.toLowerCase())
 const share=set=>set.size?w.filter(x=>set.has(x)).length/w.length:0
 const en=share(STOP_EN)
 const others={es:share(STOP_ES),fr:share(STOP_FR),de:share(STOP_DE),tr:share(STOP_TR)}
 const top=Object.entries(others).sort((a,b)=>b[1]-a[1])[0]
 const nonLatin=w.filter(x=>/[^\u0000-\u024F]/.test(x)).length/w.length
 if(nonLatin>0.3)return{lang:'non-english',evidence:'non-latin script'}
 if(top[1]>en*1.35&&top[1]>=0.12)return{lang:'non-english',evidence:'non-english stop-word profile'}
 if(en<0.06)return{lang:'non-english',evidence:'low english stop-word share'}
 return{lang:'english',evidence:null}
}

function dims(vocab,cliche,structure,diversity,substance){
 return[{name:'Vocabulary',score:vocab,max:20,details:[]},
  {name:'Phrases',score:cliche,max:20,details:[]},
  {name:'Structure',score:structure,max:20,details:[]},
  {name:'Diversity',score:diversity,max:20,details:[]},
  {name:'Substance',score:substance,max:20,details:[]}]
}

// ---- main entry --------------------------------------------------------------
export function analyzeText(text,opts={}){
 const raw=String(text||'')
 const clean=raw.replace(/\s+/g,' ')
 const words=clean.toLowerCase().replace(/[^\p{L}\p{M}\w'\-]/gu,' ').split(/\s+/).filter(Boolean)
 const wc=words.length
 const findings=[]
 const push=(dim,why,extra)=>findings.push({dim,why,...(extra||{})})

 // Invisible characters (any language)
 const invisible=[]
 let invisibleCritical=0
 for(const [cp,label,severity] of INVISIBLE){
  const ch=String.fromCodePoint(cp)
  const count=raw.split(ch).length-1
  if(count){
   invisible.push({codepoint:'U+'+cp.toString(16).toUpperCase().padStart(4,'0'),label,count,severity})
   if(severity==='critical')invisibleCritical+=count
  }
 }

 const empty=()=>({score:0,level:'clean',lang:wc?detectLang(words).lang:'unknown',partial:false,short:true,
  dimensions:dims(0,0,0,0,0),findings,invisible,wordCounts:[],phraseList:[],stats:null,bonus:0,bonusDetail:{},words:wc,
  notes:wc?['Text is too short to score reliably.']:['Provide at least a few sentences.']})
 if(!wc||raw.trim().length<40)return empty()

 const lang=detectLang(words)
 const english=lang.lang==='english'
 const lower=clean.toLowerCase()
 let vocab=0,cliche=0,structure=0,diversity=0,substance=0
 const wordCounts=[],phraseList=[],dimNotes={Vocabulary:[],Phrases:[],Structure:[],Diversity:[],Substance:[]}

 // 1 · Slop vocabulary (English-tuned)
 if(english){
  const counts=new Map()
  for(const w of words){
   const t=tierOf(w)
   if(t)counts.set(w.toLowerCase().replace(/['’]/g,"'"),(counts.get(w.toLowerCase().replace(/['’]/g,"'"))||0)+1)
  }
  let weighted=0
  for(const [w,c] of counts)weighted+=TIER_WEIGHT[tierOf(w)]*c
  vocab=clamp(Math.round(weighted/Math.max(1,wc)*200),0,20)
  const ranked=[...counts.entries()].map(([w,c])=>({word:w,count:c,tier:tierOf(w)}))
   .filter(x=>x.tier).sort((a,b)=>TIER_WEIGHT[b.tier]*b.count-TIER_WEIGHT[a.tier]*a.count).slice(0,12)
  wordCounts.push(...ranked)
  const strong=ranked.filter(x=>x.tier===1)
  if(strong.length)dimNotes.Vocabulary.push(strong.slice(0,4).map(x=>'"'+x.word+'"'+(x.count>1?' ×'+x.count:'')).join(', ')+' — strong tells in generated web copy.')
  const med=ranked.filter(x=>x.tier===2&&x.count>1)
  if(med.length)dimNotes.Vocabulary.push(med.slice(0,4).map(x=>'"'+x.word+'" ×'+x.count).join(', ')+' — padded marketing tone.')
 }

 // 2 · Cliché phrases (English-tuned, non-overlapping positional match)
 if(english){
  const hits=[]
  PHRASE_RE.forEach((re,i)=>{
   re.lastIndex=0
   let m
   while((m=re.exec(lower))!==null)hits.push({phrase:PHRASE_LOWER[i],category:PHRASES[i][1],soft:PHRASES[i][2],pos:m.index,len:m[0].length})
  })
  hits.sort((a,b)=>b.len-a.len)
  const kept=[],spans=[]
  for(const h of hits){
   if(spans.some(([s,e])=>h.pos<e&&h.pos+h.len>s))continue
   kept.push(h);spans.push([h.pos,h.pos+h.len])
  }
  kept.sort((a,b)=>a.pos-b.pos)
  const density=kept.length/Math.max(1,wc/300)
  cliche=curveScore(density)
  phraseList.push(...kept.slice(0,20).map(h=>({phrase:h.phrase,category:h.category})))
  const byCat=new Map()
  for(const h of kept)if(!h.soft)byCat.set(h.category,(byCat.get(h.category)||0)+1)
  const topCats=[...byCat.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3)
  for(const [cat,n] of topCats)if(n>1)dimNotes.Phrases.push(n+' '+cat+' clichés')
  if(kept.length)dimNotes.Phrases.unshift(kept.length+' cliché phrase'+(kept.length>1?'s':'')+' found')
 }

 // 3 · Structure (universal)
 {
  const sents=clean.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(s=>s.length>5)
  if(sents.length>=3){
   const c=cv(sents.map(s=>s.split(/\s+/).length))
   if(c<0.15){structure+=6;dimNotes.Structure.push('Sentence lengths are suspiciously uniform')}
   else if(c<0.25){structure+=4;dimNotes.Structure.push('Limited sentence-length variation')}
   else if(c<0.35)structure+=2
  }
  const openerShare=list=>{
   const o=list.map(s=>s.toLowerCase().match(/^(?:["‘\(] )*(\w+)/)?.[1]?.replace(/[^a-z]/g,'')||'').filter(Boolean)
   return o.length>=2?o.filter(x=>TRANS.has(x)).length/o.length:0
  }
  const u=Math.max(openerShare(sents),openerShare(clean.split(/\n\s*\n/).map(p=>p.trim()).filter(p=>p.length>10)))
  if(u>=0.5){structure+=6;dimNotes.Structure.push('Most sentences or paragraphs open with transition words (however, furthermore, …)')}
  else if(u>=0.3){structure+=4;dimNotes.Structure.push('Many open with transition words')}
  else if(sents.filter(s=>TRANS.has(s.toLowerCase().split(/\s+/)[0]?.replace(/[^a-z]/g,''))).length>=3){structure+=2;dimNotes.Structure.push('Several transition-word openers')}
  const dp=wc?(clean.match(/\u2014/g)||[]).length/wc*100:0
  if(dp>2){structure+=3;dimNotes.Structure.push('Excessive em-dash usage')}
  else if(dp>1)structure+=2
  const lines=clean.split('\n').filter(l=>l.trim()).length
  const bullets=(clean.match(/^(?:[-*\u2022]|\d+[.)])\s/gm)||[]).length
  if(lines>3&&bullets/lines>0.5){structure+=3;dimNotes.Structure.push('Heavily list-driven text')}
  else if(lines>3&&bullets/lines>0.3)structure+=2
  structure=clamp(structure,0,20)
 }

 // 4 · Vocabulary diversity (universal): TTR + rolling 3-gram repetition + intensifier load
 {
  const ttr=new Set(words.map(w=>w.toLowerCase())).size/wc
  if(wc>=35){
   if(ttr<0.4){diversity+=10;dimNotes.Diversity.push('Very low vocabulary diversity (TTR '+ttr.toFixed(2)+')')}
   else if(ttr<0.5){diversity+=7;dimNotes.Diversity.push('Below-average diversity (TTR '+ttr.toFixed(2)+')')}
   else if(ttr<0.6){diversity+=4;dimNotes.Diversity.push('Repetitive vocabulary (TTR '+ttr.toFixed(2)+')')}
   else if(ttr<0.65)diversity+=2
   else if(ttr>0.88&&wc>=50){diversity+=3;dimNotes.Diversity.push('Unusually high vocabulary turnover — typical of generated text')}
  }
  const seen=new Map()
  const gram=i=>words.slice(i,i+3).map(w=>w.toLowerCase().replace(/\p{M}/gu,'')).join(' ')
  let hit3=0,sum3=0
  for(let i=0;i<Math.max(1,words.length-2);i++){
   const key=gram(i)
   if(!/^[a-z]+\s[a-z]+\s[a-z]+$/.test(key)){if(i>=3)sum3+=hit3;continue}
   const c=(seen.get(key)||0)+1
   seen.set(key,c)
   if(c===3)hit3++
   const left=gram(i-3)
   if(i>=3&&seen.get(left)===3&&left!==key)hit3--
   if(i>=2)sum3+=hit3
  }
  const repRate=sum3/Math.max(1,words.length-2)
  if(repRate>=0.03){diversity+=5;dimNotes.Diversity.push('Multiple repeated 3-word patterns')}
  else if(repRate>=0.015)diversity+=3
  const ip=words.filter(w=>INTENS.has(w.toLowerCase())).length/wc*100
  if(ip>3){diversity+=5;dimNotes.Diversity.push('Heavy use of intensifiers')}
  else if(ip>1.5)diversity+=3
  diversity=clamp(diversity,0,20)
 }

 // 5 · Content substance (universal, English-weighted)
 {
  const notes=[]
  const hasNum=/\b\d[\d,.]*%?\b/.test(clean)
  const hasDate=/\b(january|february|march|april|may|june|july|august|september|october|november|december|\d{4})\b/i.test(clean)
  const hasName=/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)+\b/.test(clean)
  const hasUrl=/https?:\/\/\S+/.test(clean)
  const r=(hasNum?1:0)+(hasDate?1:0)+(hasName?1:0)+(hasUrl?1:0)
  if(r===0){substance+=8;notes.push('No specific numbers, dates, names or links')}
  else if(r===1){substance+=5;notes.push('Only one kind of concrete detail')}
  else if(r===2)substance+=2
  let vague=0
  for(const v of VAGUE)if(lower.includes(v))vague++
  if(vague>=3){substance+=7;notes.push('Relies on vague, interchangeable subject references')}
  else if(vague>=2){substance+=5;notes.push('Several vague subject references')}
  else if(vague===1)substance+=2
  const tail=lower.slice(-250)
  for(const p of PLAT_END)if(tail.includes(p)){substance+=5;notes.push('Platitude ending: "'+p+'"');break}
  substance=clamp(substance,0,20)
  if(notes.length)dimNotes.Substance.push(...notes)
 }

 // Bonuses (kept as a breakdown so the audit trail is transparent)
 const bonusDetail={}
 if(vocab>=18&&phraseList.length>=2)bonusDetail.combo=12
 else if(vocab>=18&&phraseList.length>=1)bonusDetail.combo=7
 else if(vocab>=14&&phraseList.length>=2)bonusDetail.combo=6
 if(invisibleCritical>=5)bonusDetail.invisible=15
 else if(invisibleCritical>=1)bonusDetail.invisible=10

 // B-lite statistics: a flat, machine-even rhythm layered on a lexicon hit is an independent tell.
 let stats=null
 if(wc>=100){
  const sents=clean.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean)
  const cvSent=cv(sents.map(s=>s.split(/\s+/).length).filter(n=>n>0))
  const bigrams=new Map()
  for(let i=0;i<words.length-1;i++){
   const k=words[i].toLowerCase()+'|'+words[i+1].toLowerCase()
   bigrams.set(k,(bigrams.get(k)||0)+1)
  }
  let entropy=0
  const total=words.length-1
  if(total>1)for(const c of bigrams.values()){const p=c/total;entropy-=p*Math.log2(p)}
  stats={cv:+cvSent.toFixed(3),entropy:+entropy.toFixed(2),words:wc}
  if(cvSent<0.18&&entropy<2.4&&vocab>=14){
   bonusDetail.rhythm=4
   dimNotes.Diversity.push('Flat, machine-even rhythm: uniform sentence length and uniform word pairing')
  }
 }

 // Assemble
 const dimensions=dims(vocab,cliche,structure,diversity,substance)
 for(const d of dimensions)d.details=dimNotes[d.name]
 const bonus=Object.values(bonusDetail).reduce((a,b)=>a+b,0)
 const score=Math.min(100,vocab+cliche+structure+diversity+substance+bonus)
 const level=score<=15?'clean':score<=35?'low':score<=60?'medium':'high'

 // findings (flat, display-ready)
 for(const [dim,notes] of Object.entries(dimNotes))for(const n of notes)findings.push({dim,why:n})
 if(invisible.length){
  const critical=invisible.filter(x=>x.severity==='critical')
  if(critical.length)findings.push({dim:'Invisible',why:critical.map(x=>x.label).join(', ')+' detected — usually a paste or generator artifact'})
 }
 const notes=english?[]:['Cross-language text: universal signals only (structure, diversity, substance, invisible characters). Word and phrase lists are English-tuned.']
 return{score,level,lang:lang.lang,partial:!english,short:false,dimensions,findings,invisible,
  wordCounts,phraseList,stats,bonus,bonusDetail,words:wc,notes}
}

// ---- site aggregation --------------------------------------------------------
export function siteSlop(pages){
 const all=pages.filter(p=>p.slop&&!p.slop.short)
 if(!all.length)return null
 const meanScore=Math.round(all.reduce((s,p)=>s+p.slop.score,0)/all.length)
 const level=meanScore<=15?'clean':meanScore<=35?'low':meanScore<=60?'medium':'high'
 const byPhrase=new Map(),byCat=new Map()
 let invisiblePages=0
 for(const p of all){
  for(const h of p.slop.phraseList||[])byPhrase.set(h.phrase,(byPhrase.get(h.phrase)||0)+1)
  for(const h of p.slop.phraseList||[])byCat.set(h.category,(byCat.get(h.category)||0)+1)
  if((p.slop.invisible||[]).some(x=>x.severity==='critical'))invisiblePages++
 }
 const wordAgg=new Map()
 for(const p of all)for(const w of p.slop.wordCounts||[])wordAgg.set(w.word,{tier:w.tier,count:(wordAgg.get(w.word)?.count||0)+w.count})
 const layout=[]
 for(const p of all)for(const l of p.layout||[])layout.push({...l,path:p.path})
 return{
  score:meanScore,level,pages:all.length,invisiblePages,
  worst:[...all].sort((a,b)=>b.slop.score-a.slop.score).slice(0,3).map(p=>({path:p.path,score:p.slop.score,level:p.slop.level})),
  topWords:[...wordAgg.entries()].filter(([,v])=>v.tier<=2).sort((a,b)=>b[1].count-a[1].count).slice(0,8).map(([w,v])=>({word:w,count:v.count,tier:v.tier})),
  topPhrases:[...byPhrase.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([phrase,count])=>({phrase,count})),
  categories:[...byCat.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([category,count])=>({category,count})),
  layout:layout.filter(l=>l.sev!=='low').slice(0,8)
 }
}

// ---- layout / UI genericity (regex on raw HTML) ------------------------------
// Rule families adapt the frontend-ui-skill slop scanner (same owner, same intent).
export const LAYOUT_RULES=[
 {id:'hue-gradient',sev:'high',area:'colour',re:/\b(?:from|via|to)-(?:purple|violet|fuchsia|pink|indigo|blue|cyan|teal|rose)-\d{2,3}\b[^;]*\b(?:from|via|to)-(?:purple|violet|fuchsia|pink|indigo|blue|cyan|teal|rose|orange|amber)-\d{2,3}\b/,msg:'Hue-to-hue gradient'},
 {id:'gradient-text',sev:'high',area:'colour',re:/\bbg-clip-text\b|background-clip\s*:\s*text/i,msg:'Gradient text'},
 {id:'colored-shadow',sev:'high',area:'colour',re:/\bshadow-(?:purple|violet|fuchsia|pink|indigo|blue|cyan|teal|rose|orange|amber|emerald|green|red|sky)-\d{2,3}\b/i,msg:'Coloured glow or shadow'},
 {id:'glow-shadow',sev:'medium',area:'colour',re:/box-shadow\s*:[^;]*0\s+0\s+\d{2,}px[^;]*(?:rgba?\(|#)/i,msg:'Large zero-offset shadow reads as a glow'},
 {id:'backdrop-blur',sev:'medium',area:'colour',re:/\bbackdrop-blur|\bbackdrop-filter\s*:/i,msg:'Glass / backdrop blur on a surface'},
 {id:'blob-bg',sev:'medium',area:'visuals',re:/\bblur-(?:2xl|3xl|\[\d{2,3}px\])\b[^;}]*\bbg-(?:purple|violet|fuchsia|pink|indigo|blue|cyan)-\d{2,3}/i,msg:'Blurred colour blob behind content'},
 {id:'neon-border',sev:'medium',area:'colour',re:/\bborder-(?:purple|violet|fuchsia|pink|cyan|rose|teal|indigo)-\d{2,3}\/\d+\b/i,msg:'Translucent coloured border'},
 {id:'rounded-full',sev:'low',area:'surfaces',re:/\brounded-full\b/gi,msg:'Everything a pill'},
 {id:'emoji-icon',sev:'high',area:'icons',re:/(?:title|alt|label)="[^"]*\p{Extended_Pictographic}/u,msg:'Emoji used as an icon or label'},
 {id:'sparkle-ai',sev:'medium',area:'icons',re:/sparkles?\b[^<>]{0,80}(ai|artificial|intelligen)/i,msg:'Sparkle icon paired with an "AI" label'},
 {id:'exclamation-ui',sev:'medium',area:'copy',re:/>[^<>]{10,120}!{1,}<\/(?:h\d|span|div|button|a)>/g,msg:'Exclamation in interface text'},
 {id:'hype-copy',sev:'high',area:'copy',re:/(?:supercharge|seamless|unlock|revolutionize|game[- ]chang|effortless|magic|next[- ]gen)\b/i,msg:'Hype word in copy'},
 {id:'unverified-claim',sev:'high',area:'copy',re:/(?:trusted by|loved by|chosen by|relied on by)\s[\w$#,.\s+]{0,20}(?:teams|companies|businesses|users|brands|pros|agencies|people)\b|(?:#1|no\.1|number one)\b\s*(?:rated|choice|tool|platform)?|(?:millions|thousands) of (?:users|customers|teams|downloads|professionals)\b/i,msg:'Unverified social proof or ranking claim'},
 {id:'three-cards',sev:'medium',area:'layout',re:/class="[^"]*(?:card|feature|pillar|benefit)[^"]*"[^>]*>(?:(?!<\/div>).){0,300}(?:(?:class="[^"]*(?:card|feature|pillar|benefit)[^"]*"[^>]*>(?:(?!<\/div>).){0,300}){2})/i,msg:'Row of three equal cards'},
 {id:'uppercase-tracking',sev:'low',area:'type',re:/letter-spacing\s*:\s*[0-5]\.?[0-9]*em/i,msg:'Uppercase with wide tracking'},
 {id:'transition-all',sev:'low',area:'motion',re:/transition\s*:\s*all\b/i,msg:'Uncontrolled transition-all'},
 {id:'bounce-motion',sev:'medium',area:'motion',re:/\bbounce(d)?\b|\btransition\s*:\s*[^;]*cubic-bezier\(\s*[1-9]/i,msg:'Bouncy preset motion'},
 {id:'outline-none',sev:'medium',area:'quality',re:/outline\s*:\s*none/i,msg:'Focus outline removed without replacement'},
 {id:'img-no-alt',sev:'medium',area:'quality',re:/<img(?![^>]*\balt=)[^>]*>/gi,msg:'Image without alt attribute'},
 {id:'snake-label',sev:'medium',area:'costume',re:/(?:PROTOCOL|CORE|MODULE|PHASE|SECTION|TOOL|SYSTEM)_\d|_[A-Z]{4,}/i,msg:'SNAKE_CASE label in the UI'},
 {id:'status-badge',sev:'low',area:'costume',re:/>\s*(?:VERIFIED|ACTIVE|AUTHENTICATED|CERTIFIED|CLICK_TO_INSPECT)\s*</i,msg:'Self-assigned status badge'}
]
export function scanLayout(html){
 const out=[]
 for(const rule of LAYOUT_RULES){
  const global=rule.re.flags.includes('g')?rule.re:new RegExp(rule.re.source,rule.re.flags.replace(/g/g,'')+'g')
  let m,count=0
  const cap=rule.id==='img-no-alt'||rule.id==='exclamation-ui'?200:25
  while((m=global.exec(html))!==null&&count++<cap){}
  if(count)out.push({id:rule.id,sev:rule.sev,area:rule.area,msg:rule.msg,count})
 }
 return out
}
