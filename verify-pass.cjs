// Run with Node. All saves and dates in this check are synthetic.
const assert=require('node:assert/strict')
const pass=require('./pass.js')
const realNow=Date.now
let day=0
Date.now=()=>new Date(2026,2,1+day,13).getTime()
const defaults=()=>({bonus:[0,0,0]})
const item=id=>pass.items.find(r=>r.id===id)
try{
 const p=pass.make()
 const wallet={coins:208,gems:9,shop:{pal:1},daily:{hat:true,bonus:[1,3,5]},lotusPass:p}
 const grant=id=>pass.grant(wallet,item(id),defaults)
 assert.deepEqual(pass.pending(p).map(r=>r.id),['f0'])
 assert(!grant('g0')&&!grant('f1'))
 assert(grant('f0')&&!grant('f0'))
 assert.deepEqual(wallet.daily.bonus,[2,3,5])
 assert.equal(pass.clear(p,1,3),35)
 assert.equal(pass.tier(p),2)
 assert(grant('f1')&&!grant('f1'))
 assert.equal(wallet.coins,308)
 assert.equal(pass.clear(p,10,1),60)
 assert.equal(pass.clear(p,10,1),10)
 assert.equal(pass.clear(p,20,3),65)
 assert.equal(pass.clear(p,20,3),115)
 assert.equal(pass.clear(p,20,3),15)
 assert.deepEqual(p.weekly,[5,0,0,0])
 day=7
 assert.equal(pass.clear(p,2,3),35)
 assert.equal(pass.clear(p,2,3),115)
 day=14
 assert.equal(pass.clear(p,10,1),130)
 assert.equal(pass.clear(p,10,1),10)
 day=21
 for(let k=0;k<8;k++)pass.clear(p,1,1)
 assert.deepEqual(p.weekly,[5,2,1,8])
 assert.equal(p.points,750)
 assert.equal(pass.clear(p,1,3),0)
 assert(!grant('g50'))
 p.gold=true
 assert(grant('g1')&&!grant('g1'))
 assert.deepEqual(p.active,['crown'])
 day=29
 assert(pass.open(p))
 day=30
 assert(!pass.open(p))
 for(const r of pass.pending(p))assert(grant(r.id))
 assert.equal(new Set(p.claimed).size,102)
 assert.equal(pass.pending(p).length,0)
 assert.equal(p.active.length,8)
 assert.equal(wallet.gems,9)
 assert(!pass.items.some(r=>r.kind==='gems'))
 assert.deepEqual(wallet.shop,{pal:1})
 assert(wallet.daily.hat)
 const legacy={coins:0,gems:0,lotusPass:pass.make()}
 day+=30
 assert.equal(pass.clear(legacy.lotusPass,1,3),0)
 assert(pass.grant(legacy,item('f0'),defaults))
 assert.deepEqual(legacy.daily.bonus,[1,0,0])
 assert(!pass.grant(legacy,item('f1'),defaults))
 console.log('Pass checks passed for daily and weekly points, rescues, 102 one-time rewards, wallet preservation and expiry.')
}finally{Date.now=realNow}
