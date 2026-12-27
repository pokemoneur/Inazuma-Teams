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
