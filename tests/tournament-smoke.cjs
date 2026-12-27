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
