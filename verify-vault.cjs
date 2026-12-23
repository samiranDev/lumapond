const assert=require('node:assert/strict')
const pass=require('./pass.js')
const {vaultCatalog,vaultStatus,vaultEquip,saveClear,clearedLevels,wornBadge,wardrobeFor}=require('./vault.js')
const pals=['Pip','Rosie','Splash'].map(name=>({name}))
const items=vaultCatalog({names:Array.from('abcdef')},{pals},pass,pass.powers,['','',''])
const get=id=>items.find(i=>i.id===id)
const s={coins:300,gems:15,receipt:0,ticket:true,rescues:{10:{claimed:true}}}
const economy=require('./rewards.js')
economy.migrate(s)
const use=(id,enable=true)=>vaultEquip(s,get(id),enable)
const on=id=>vaultStatus(get(id),s).on
function blocked(item){
 const old=JSON.stringify(s)
 for(const enable of [true,false])assert.equal(vaultEquip(s,item,enable),false)
 assert.equal(JSON.stringify(s),old)
}
assert.equal(new Set(items.map(i=>i.id)).size,45)
for(const item of items)if(!vaultStatus(item,s).owned)blocked(item)
assert.equal(clearedLevels(s),1)
assert(on('badge0'))
assert(use('badge0',false)&&!wornBadge(s))
assert(saveClear(s,10,0)&&saveClear(s,10,3)&&!saveClear(s,10,1))
assert.equal(clearedLevels(s),1)
for(let n=1;n<=20;n++){
 saveClear(s,n,2)
 for(const badge of items.filter(item=>item.type==='badge')){
  assert.equal(vaultStatus(badge,s).owned,clearedLevels(s)>=badge.goal)
 }
}
for(let i=0;i<6;i++)assert(use('badge'+i)&&on('badge'+i))
assert(!on('badge0')&&on('badge5'))
for(const item of items.filter(i=>i.type==='wear'||i.type==='suite')){
 blocked(item)
 const [unit,n]=economy.prices[item.id]
 s[unit]+=n
 assert(economy.buy(s,item.id))
 assert(!economy.buy(s,item.id))
 assert(use(item.id)&&on(item.id))
}
assert(on('hero')&&on('goggles')&&on('pendant')&&!on('captain')&&!on('shades')&&!on('bow'))
assert(on('suite2')&&!on('suite1')&&!on('suite0'))
assert(on('profile0'))
assert(use('profile3')&&on('profile3')&&!on('profile0'))
assert(!use('profile3',false))
s.daily={days:6,hat:false,friend:false,royal:false,marble:-1,bonus:[3,0,1],last:42}
s.shop={owned:['Pip','Splash'],active:'Pip',last:11}
s.lotusPass=pass.make()
s.lotusPass.gold=true;s.lotusPass.points=750
for(const item of items.filter(i=>i.reward)){
 blocked(item)
 assert(pass.grant(s,item.reward))
}
assert(on('Pip')&&use('Splash')&&on('Splash')&&!on('Pip'))
blocked(get('Rosie'))
assert(use('Splash',false)&&s.shop.active===null)
assert(!on('jewel')&&on('set'))
assert(use('jewel')&&on('jewel')&&!on('set'))
assert(use('set')&&on('set'))
assert(use('suite0')&&on('suite0')&&!on('set'))
assert(use('suite0',false)&&on('set'))
assert(use('suite1'))
const claimed=s.lotusPass.claimed.slice()
for(let n=0;n<6;n++){
 const id='orb'+n
 s.daily.days=7*(n+1)-1
 blocked(get(id))
 s.daily.days++
 assert(use(id)&&on(id)&&!on('set'))
 assert.equal(s.daily.marble,n)
}
assert(use('hat')&&on('hat')&&!on('crown'))
assert(use('royal')&&on('royal')&&!on('hat'))
assert(use('crown')&&on('crown')&&!on('royal'))
assert(use('crown',false)&&on('royal'))
assert.deepEqual(wardrobeFor(s),{costume:'mantle',headwear:'royal',wings:true,eyewear:'goggles'})
assert(!on('hero')&&!on('pendant')&&on('goggles'))
assert(use('royal',false)&&on('hero')&&on('pendant'))
assert(use('royal')&&use('wizard')&&!on('royal')&&on('pendant'))
assert(use('royal')&&use('scarf')&&!on('royal')&&on('wizard'))
// Every try-on uses the same layered outfit as Equip, without changing a save.
for(const costume of ['wizard','captain','hero']){
 for(const eyewear of ['shades','hearts','goggles']){
  for(const neck of ['bow','scarf','pendant']){
   const state=JSON.parse(JSON.stringify(s))
   state.wardrobe={costume,eyewear,neck}
   for(const id of ['hat','crown','royal','wings',costume,eyewear,neck]){
    const before=JSON.stringify(state)
    const preview=wardrobeFor(state,get(id))
    assert.equal(JSON.stringify(state),before)
    vaultEquip(state,get(id),true)
    assert.deepEqual(wardrobeFor(state),preview)
    assert(vaultStatus(get(id),state).on)
   }
   assert.deepEqual(wardrobeFor(state),{costume,eyewear,neck,wings:true})
  }
 }
}
assert(use('friend')&&on('friend'))
assert(!vaultStatus(get('friend'),s,true).on)
for(const item of items.filter(i=>i.type==='shot'))blocked(item)
assert.deepEqual(s.daily.bonus,[3,0,1])
assert.deepEqual(s.lotusPass.claimed,claimed)
assert.deepEqual([s.coins,s.gems,s.receipt,s.ticket,s.rescues[10].claimed,s.shop.last,s.daily.last],[300,15,0,true,true,11,42])
assert.deepEqual(s.shop.owned,['Pip','Splash'])
console.log('Inventory checks passed for 45 items, badge progress, outfits, sets, unlocks and existing balances.')
