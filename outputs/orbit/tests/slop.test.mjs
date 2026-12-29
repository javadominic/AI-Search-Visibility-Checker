import{test} from 'node:test'
import assert from 'node:assert'
import{analyzeText,siteSlop,scanLayout} from '../skill/scripts/slop.mjs'

const GENERIC="In today's fast-paced world, it's more important than ever to leverage cutting-edge solutions to stay ahead. Whether you're a seasoned professional or just embarking on your journey, understanding the fundamentals is pivotal to success.\n\nFurthermore, by utilizing best practices and innovative strategies, you can streamline your workflow and elevate your results. This holistic approach encompasses a myriad of multifaceted opportunities.\n\nMoreover, experts agree that harnessing the power of robust, scalable systems is a game-changer. It goes without saying that a comprehensive understanding of the landscape is crucial for navigating the ever-evolving realm of modern business."
const WELLNESS="Remember that self-care isn't selfish — it's necessary. Take time to breathe, practice gratitude, and honor your journey. You are exactly where you need to be. Embrace your authentic self and set healthy boundaries.\n\nEverything happens for a reason, and true growth comes from within. The universe has a plan for your healing. Give yourself grace as you navigate this transformative experience.\n\nWhat matters most is finding balance in your life. Follow your passion and remember — life is short. The key is to find balance between ambition and self-compassion."
const NOT_SLOP="On March 15, 2024, Facebook removed 65,000 AI-generated posts after they accumulated 400 million impressions in 3 months. The pages behind them, mostly based in India and Vietnam, earned an estimated $2,500 a month each from ad revenue, according to a Stanford Internet Observatory report published on June 2, 2024."
const HUMAN="I grew up in a small town where the main road had one stoplight. When I was twelve, a storm took out the power for three days and my father, who kept everything in hand-drawn ledgers, spent the whole thing reading by kerosene lamp. I remember the smell of the pages and the way the flame shook when a gust came through the broken window. We talked mostly about nothing — the price of tomatoes, the neighbor's dog, whether the rain would hold. Years later I think about that week constantly, and I think about how little it cost, and how much of what I actually value started there, in a dark house, with no plan at all."
const REPEAT_LLM="The AI model was very impressive. The AI model was very consistent. The AI model was very reliable. In addition, the AI model was very accurate. Moreover, the AI model was very efficient. Furthermore, the AI model was very scalable. Additionally, the AI model was very robust. The team reported the results on May 5, 2024."
const FRENCH="C'est important de noter que dans le monde moderne, il est essentiel de s'appuyer sur des solutions innovantes. Il convient de mentionner que les experts s'entendent pour dire que les pratiques exemplaires sont primordiales aujourd'hui dans cette industrie."

test('reference samples reproduce the expected verdicts',()=>{
 const g=analyzeText(GENERIC),w=analyzeText(WELLNESS),c=analyzeText(NOT_SLOP)
 assert.equal(g.level,'high')
 assert.equal(w.level,'medium')
 assert.equal(c.level,'clean')
 assert.ok(g.score>=60)
 assert.ok(c.score<=15)
})
test('a long genuine human essay stays clean',()=>{
 const r=analyzeText(HUMAN)
 assert.ok(r.score<=20,'score was '+r.score+' · '+r.dimensions.map(d=>d.name+':'+d.score).join(' '))
})
test('repetitive LLM text scores medium-or-worse',()=>{
 assert.ok(analyzeText(REPEAT_LLM).score>=35)
})
test('language gate: French text is partial, not English-scored',()=>{
 const r=analyzeText(FRENCH)
 assert.equal(r.partial,true)
 assert.equal(r.lang,'non-english')
})
test('invisible characters are reported and penalized',()=>{
 const r=analyzeText("In today's fast-paced world\u200b it's more important\u200b than ever to leverage cutting-edge solutions.")
 assert.ok(r.invisible.some(x=>x.label==='Zero-width space'))
 assert.equal(r.bonusDetail.invisible,10) // 2 critical chars → under the "5+" threshold
})
test('short input is not scored',()=>{
 const r=analyzeText('This is a short sentence.')
 assert.equal(r.short,true)
 assert.equal(r.score,0)
})
test('siteSlop aggregates pages, worst-first',()=>{
 const pages=[
  {path:'/home',slop:{...analyzeText(GENERIC)},layout:scanLayout('<html><body><div class="card">a</div><div class="card">b</div><div class="card">c</div><style>background:linear-gradient(to right, #7c3aed, #ec4899)</style></body></html>')},
  {path:'/about',slop:{...analyzeText(NOT_SLOP)},layout:[]}
 ]
 const s=siteSlop(pages)
 assert.equal(s.pages,2)
 assert.equal(s.worst[0].path,'/home')
 assert.ok(s.topWords.length>0||s.topPhrases.length>0)
})
test('scanLayout catches generic UI signals',()=>{
 const html='<div class="text-transparent bg-clip-text" style="box-shadow: 0 0 60px #a855f7"><span>Trusted by 10,000+ teams</span></div><img src="/x.png"/>'
 const out=scanLayout(html)
 const ids=out.map(o=>o.id)
 assert.ok(ids.includes('gradient-text'))
 assert.ok(ids.includes('glow-shadow'))
 assert.ok(ids.includes('unverified-claim'))
 assert.ok(ids.includes('img-no-alt'))
})
test('clean HTML produces no high findings',()=>{
 const out=scanLayout('<div class="card" style="box-shadow: 0 1px 2px rgba(0,0,0,.08)"><img src="/a.png" alt="Photo"/></div>')
 assert.equal(out.filter(o=>o.sev==='high').length,0)
})
