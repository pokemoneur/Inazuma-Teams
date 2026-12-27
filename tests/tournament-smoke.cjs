const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const element = () => ({
  dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  style: { setProperty() {} }, addEventListener() {}, setAttribute() {},
  querySelector() { return null; }, querySelectorAll() { return []; }, appendChild() {}, remove() {},
  innerHTML: '', textContent: ''
});
const elements = {};
const document = {
  documentElement: element(), body: element(),
  getElementById(id) { return elements[id] ??= element(); },
  querySelector() { return null; }, querySelectorAll() { return []; },
  addEventListener() {}, createElement: element
};
const context = {
  document, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  location: { origin: 'http://localhost', pathname: '/' },
  console: { info() {}, log() {}, error() {} }, fetch: () => new Promise(() => {}),
  setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {},
  URL, Element: class {}, MutationObserver: class { observe() {} }
};
context.window = context;
context.globalThis = context;
vm.createContext(context);
for (const file of ['world-rosters.js', 'app.js']) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
function evaluate(code) { return vm.runInContext(code, context); }
assert.equal(evaluate("Object.keys(WORLD_TEAM_IDS).length"), 8);
assert.equal(evaluate("Object.keys(WORLD_TEAM_IDS).every(n=>opponentStartingXI(n).length===11&&opponentStartingXI(n).filter(p=>p.pos==='GK').length===1)"), true);
assert.equal(evaluate("SOLO_RIVALS.every(n=>Object.keys(TOURNAMENT_DIFFICULTY_BONUS).every(d=>{const m=rivalMoves(n,d);return m.length===3&&new Set(m.map(x=>x.id)).size===3&&m.every(isGroupMove)}))"), true);
assert.equal(evaluate("DEFAULT_TEAM().moves.length"), 3);
assert.equal(evaluate("PLAYERS.every(p=>!!cardMarkup({uid:'test-player',ref:p.id,type:'player'}))&&STAFF.every(p=>!!cardMarkup({uid:'test-staff',ref:p.id,type:'staff'}))&&MOVES.every(p=>!!cardMarkup({uid:'test-move',ref:p.id,type:'move'}))"),true,'Every card type must render');
assert.equal(evaluate("(()=>{const saved=state.cards;try{state.cards=[{uid:'p',ref:PLAYERS[0].id,type:'player'},{uid:'s',ref:STAFF[0].id,type:'staff'},{uid:'m',ref:MOVES.find(isGroupMove).id,type:'move'}];renderCollection();return true}finally{state.cards=saved}})()"),true,'Mixed collection must render');
assert.equal(evaluate("SOLO_RIVALS.every(n=>singlePlayerLineup(n).length===11&&singlePlayerLineup(n).filter(p=>p.assignedPos==='GK').length===1)"),true);
assert.equal(evaluate("singlePlayerFormation('Inazuma Japan (FFI Opening)')"),'4-4-2');
assert.equal(evaluate("Object.keys(WORLD_TEAM_IDS).every(n=>{const xi=opponentStartingXI(n),f=previewFormation(xi),slots=previewFormationSlots(xi,f);return slots.filter(Boolean).length===11&&new Set(slots.filter(Boolean).map(p=>p.id)).size===11&&slots[slots.length-1]?.pos==='GK'})"),true);
assert.equal(evaluate("(matchFormationMarkup(opponentStartingXI(Object.keys(WORLD_TEAM_IDS)[0])).match(/class=\"preview-player\"/g)||[]).length"),11);
assert.equal(evaluate("moveClass(MOVES.find(m=>m.id==='mugen-no-kabe'))"), 'keeper');
assert.equal(evaluate("moveClass(MOVES.find(m=>m.id==='triple-defense'))"), 'keeper');
assert.equal(evaluate("moveClass(MOVES.find(m=>m.id==='twin-boost'))"), 'shoot');
assert.equal(evaluate("(()=>{const g=MOVES.find(m=>m.id==='mugen-no-kabe');const ps=[{id:'gk',pos:'GK'},{id:'df1',pos:'DF'},{id:'df2',pos:'DF'}];return activeHissatsu(ps,[g],'keeper',ps[0])?.id===g.id})()"), true);
assert.equal(evaluate("TOURNAMENT_DIFFICULTY_BONUS.legendary"), 16);
assert.equal(evaluate("rivalMoves('Fire Dragon','legendary').some(m=>m.id==='chaos-break')"), true);
assert.equal(evaluate("JSON.stringify(rivalMoves('Desert Lion','easy').map(m=>m.id))!==JSON.stringify(rivalMoves('Desert Lion','legendary').map(m=>m.id))"), true);
evaluate("tournamentPoolSelection='season3';renderTournaments()");
assert.match(elements['view-root'].innerHTML, /Legendary/);
assert.match(elements['view-root'].innerHTML, /Fire Dragon/);
evaluate("makeMatchEvents(DEFAULT_TEAM(),opponentStartingXI('Raimon (Season 1 Finale)'),'Fire Dragon',opponentStartingXI('Fire Dragon'),64,96)");
evaluate("tournamentFixture({teams:['Desert Lion','Fire Dragon']},{userTeamName:'Club',difficulty:'legendary'})");
console.log('Tournament smoke tests passed.');

assert.equal(evaluate("PLAYERS.filter(p=>p.worldRosterVariant).every(p=>cardDef(p.id)===p&&!!signatureMove(p))"), true);
assert.equal(evaluate("PLAYERS.filter(p=>p.worldRosterVariant).every(p=>rarityWeightedPlayer('gold',PLAYERS.filter(q=>q.id!==p.id).map(q=>q.id))===p)"), true);
console.log('Tournament cards are available in pack draws.');

const artIds = evaluate("Object.keys(PLAYER_CARD_ART_FILES).filter(id=>id.startsWith('world-inazumajapanffiopening-'))");
assert.equal(artIds.length, 15);
for (const id of artIds) {
  assert.equal(evaluate("!!ROSTER_MAP[" + JSON.stringify(id) + "]"), true);
  assert.equal(fs.existsSync(evaluate("PLAYER_CARD_ART_FILES[" + JSON.stringify(id) + "]")), true);
}
console.log('Inazuma Japan opening artwork verified.');

const rareCards = [
  ['captain-xavier-meteor-v2', 87, 'Meteor Blade V2'],
  ['captain-nathan-wind-god', 86, "Wind God's Dance"],
  ['go-xavier-meteor-v3', 95, 'Meteor Blade V3'],
  ['go-jude-emperor-penguin-2', 93, 'Emperor Penguin No. 2'],
  ['go-jack-the-wall', 90, 'The Wall']
];
for (const [id, rating, move] of rareCards) {
  const expression = 'ROSTER_MAP[' + JSON.stringify(id) + ']';
  assert.equal(evaluate('getRating(' + expression + ')'), rating);
  assert.equal(evaluate('signatureMove(' + expression + ').name'), move);
  assert.equal(evaluate(expression + '.limitedEdition'), true);
  assert.equal(evaluate('Object.values(normalizedStats(' + expression + ')).every(Number.isFinite)'), true);
  assert.equal(fs.existsSync(evaluate('PLAYER_CARD_ART_FILES[' + JSON.stringify(id) + ']')), true);
}
console.log('Five separate rare cards verified.');

const openingMoves = {
  thorstoutberg:'Super Sumo Stomp', darrenlachance:'Infinity Hands G3',
  todironside:'Phantom Dribble', nathanswift:'Flurry Dash',
  judesharp:'Illusion Ball', jordangreenway:'Astro Break',
  scottbanyan:'Whirlwind Force (Senpuujin)', hurleykane:'Tsunami Boost',
  jackwallside:'The Wall', austinhobbes:'Tiger Drive',
  axelblaze:'Bakinetsu Storm', markevans:'Fist of Justice G3',
  xavierfoster:'Meteor Blade'
};
for (const [slug, move] of Object.entries(openingMoves)) {
  const id = 'world-inazumajapanffiopening-' + slug;
  assert.equal(evaluate('signatureMove(ROSTER_MAP[' + JSON.stringify(id) + ']).name'), move);
}
assert.notEqual(evaluate("PLAYER_CARD_ART_FILES['captain-xavier-meteor-v2']"),
  evaluate("PLAYER_CARD_ART_FILES['world-inazumajapanffiopening-xavierfoster']"));
console.log('Opening moves and separate Xavier artwork verified.');

assert.equal(evaluate("ROSTER_MAP['mark-megaton-holo'].pos"),'DF');
assert.equal(evaluate("signatureMove(ROSTER_MAP['mark-megaton-holo']).name"),'Megaton Head');
const scoring = evaluate(`(()=>{
 const oldRandom=Math.random;let seed=123456,solo=0,group=0,saves=0,groupSaves=0;
 Math.random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 state.cards.push({uid:'test-group-shot',ref:'twin-boost',type:'move'});
 try{
  const home=['mark','jack','nathan','axel','kevin','jude'].map(id=>ROSTER_MAP[id]);
  const away=['mark','jack','nathan','axel','kevin','jude'].map(id=>ROSTER_MAP[id]);
  const groupName=MOVES.find(m=>m.id==='twin-boost').name;
  for(let i=0;i<60;i++){
   const events=makeMatchEvents({name:'Test',moves:['test-group-shot']},home,'Test Rival',away,75,75);
   for(const e of events.filter(e=>e.copy==='hissatsuSave')){
    if(!e.args.a||!e.args.shot||!e.args.keeper||!e.args.saveMove)throw Error('Incomplete hissatsu save log');
    saves++;if(e.args.shot===groupName)groupSaves++;
   }
   for(const e of events.filter(e=>e.goal&&e.side==='home')){
    if(e.args.move===groupName)group++;
    else if(e.args.move==='Fire Tornado'||e.args.move==='Dragon Crash'||e.args.move==='Illusion Ball')solo++;
   }
  }
  return {solo,group,saves,groupSaves};
 }finally{Math.random=oldRandom;state.cards=state.cards.filter(c=>c.uid!=='test-group-shot')}
})()`);
assert.ok(scoring.saves>0&&scoring.groupSaves>0,'Solo and group hissatsu saves must be logged');
assert.ok(scoring.solo>0,'Individual hissatsu must score');
assert.ok(scoring.group>0,'Group hissatsu must score');
console.log('Individual and group scoring verified.',scoring);

(async()=>{
 const memory=new Map();
 context.localStorage.getItem=k=>memory.get(k)??null;
 context.localStorage.setItem=(k,v)=>memory.set(k,String(v));
 context.localStorage.removeItem=k=>memory.delete(k);
 await evaluate(`(async()=>{await loadAccountSave({id:'daily-test',email:'daily@example.invalid'});})()`);
 assert.equal(evaluate('state.lastDaily===dateKey()'),true);
 assert.equal(evaluate('state.streakDay'),1);
 const first=evaluate('state.coins');
 assert.equal(JSON.parse(memory.get('inazumaUltimateSave:daily-test')).coins,first);
 await evaluate(`(async()=>{activeUser=null;dailyRewardsAccountReady=false;await loadAccountSave({id:'daily-test',email:'daily@example.invalid'});})()`);
 assert.equal(evaluate('state.coins'),first,'Same-day login must not duplicate reward');
 await evaluate(`(async()=>{
  const saved=JSON.parse(localStorage.getItem(activeSaveKey)),yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
  saved.lastDaily=dateKey(yesterday);saved.streakDay=5;localStorage.setItem(activeSaveKey,JSON.stringify(saved));
  activeUser=null;dailyRewardsAccountReady=false;await loadAccountSave({id:'daily-test',email:'daily@example.invalid'});
 })()`);
 assert.equal(evaluate('state.streakDay'),6);
 assert.equal(evaluate("state.ownedPacks.filter(p=>p.source==='daily'&&p.type==='bronze').length"),1);
 assert.equal(evaluate('claimDaily({persist:false})'),false);
 console.log('Daily rewards verified for first login, repeat login and next-day pack.');
})().catch(error=>{console.error(error);process.exitCode=1});

assert.equal(evaluate("USER_HOLO_CARDS.every(c=>ROSTER_MAP[c.id].limitedEdition)"),true);
for(const tier of ['bronze','silver','gold']){
 const weights=evaluate(`[60,70,80,90,95,100].map(r=>playerDrawWeight({id:'test-'+r,total:650,showRating:r},${JSON.stringify(tier)}))`);
 assert.ok(weights.every((w,i)=>i===0||w<weights[i-1]),'Higher OVR must be rarer');
 assert.equal(evaluate(`playerDrawWeight({id:'test-special',total:650,showRating:90,special:'Shining Ruby'},${JSON.stringify(tier)}) / playerDrawWeight({id:'test-normal',total:650,showRating:90},${JSON.stringify(tier)})`),0.04);
}
assert.equal(evaluate(`(()=>{
 const previous=state.recentPlayerPulls;
 try{
  for(const tier of ['bronze','silver','gold'])for(let i=0;i<30;i++){
   const cards=generatePackCards(tier).filter(c=>c.type==='player'),ratings=cards.map(c=>c.rating);
   if(new Set(cards.map(c=>c.ref)).size!==3)return false;
   if(tier==='gold'&&ratings.filter(r=>r>=80).length<2)return false;
   if(tier==='silver'&&!ratings.some(r=>r>=70&&r<=79))return false;
   if(tier==='bronze'&&!ratings.some(r=>r>=40&&r<=69))return false;
  }
  return true;
 }finally{state.recentPlayerPulls=previous}
})()`),true);
console.log('Pack guarantees and progressive special-card rarity verified.');

assert.equal(evaluate("planOpponentHalftimeSubstitutions(Array.from({length:11},(_,i)=>({id:'s'+i,name:'Starter '+i,pos:'DF',showRating:70,total:650})),[],()=>0).length"),0);
assert.equal(evaluate(`(()=>{
 const starters=['GK','DF','DF','DF','DF','MF','MF','MF','FW','FW','FW'].map((pos,i)=>({id:'starter-'+i,name:'Starter '+i,pos,showRating:65,total:650}));
 const bench=['GK','DF','MF','FW'].map((pos,i)=>({id:'reserve-'+i,name:'Reserve '+i,pos,showRating:85,total:650}));
 const plan=planOpponentHalftimeSubstitutions(starters,bench,()=>0);
 return plan.length===3&&new Set(plan.map(p=>p.slot)).size===3&&new Set(plan.map(p=>p.incoming.id)).size===3&&plan.every(p=>pitchPositionBand(p.outgoing)===pitchPositionBand(p.incoming));
})()`),true);
assert.equal(evaluate(`(()=>{
 const old=Math.random;Math.random=()=>0;
 try{
  const rival='Inazuma Japan (FFI Opening)',xi=opponentStartingXI(rival),events=makeMatchEvents({name:'Test',moves:[]},xi,rival,xi,75,75);
  const subs=events.filter(e=>e.type==='substitution');
  return subs.length>0&&subs.length<=3&&subs.every(e=>e.at===60000&&e.side==='away'&&e.substitution&&e.args.a!==e.args.b)&&events.findIndex(e=>e.type==='halftime')<events.findIndex(e=>e.type==='substitution');
 }finally{Math.random=old}
})()`),true);
console.log('Position-aware opposing halftime substitutions verified.');

assert.equal(evaluate("matchesCardSearch({ref:'axel',type:'player'},'Axel FW')"),true);
assert.equal(evaluate("matchesCardSearch({ref:'axel',type:'player'},'Fire Tornado')"),true);
assert.equal(evaluate("matchesCardSearch({ref:'axel',type:'player'},'Darren')"),false);
console.log('Collection and squad search matching verified.');
