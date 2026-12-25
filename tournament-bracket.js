// Render the knockout tree from the outside rounds toward the champion.
function renderConnectedTournamentBracket(t) {
  const first = t.rounds?.[0]?.matches || [];
  if (!first.length) return '';
  const entrants = first.flatMap(match => match.teams);
  const half = entrants.length / 2;
  const depth = Math.log2(half);
  if (!Number.isInteger(depth) || depth < 1) return '';
  const nodes = [], paths = [], labels = [];
  const xAt = (side, level) => side === 'left' ? 8 + level * (28 / depth) : 92 - level * (28 / depth);
  const yAt = (index, count) => 100 * (index + .5) / count;
  const teamAt = (side, level, index) => {
    if (!level) return entrants[(side === 'left' ? 0 : half) + index];
    const previous = t.rounds[level - 1]?.matches || [];
    const sideCount = half / (2 ** level);
    return previous[(side === 'left' ? 0 : sideCount) + index]?.winner || null;
  };
  for (const side of ['left', 'right']) {
    for (let level = 0; level <= depth; level++) {
      const count = half / (2 ** level), x = xAt(side, level);
      labels.push(`<span style="left:${x}%">${level === 0 ? 'Opening' : level === depth ? 'Finalists' : `Round ${level + 1}`}</span>`);
      for (let i = 0; i < count; i++) {
        const y = yAt(i, count), team = teamAt(side, level, i);
        const own = team === t.userTeamName;
        nodes.push(`<div class="tree-team ${team ? 'is-known' : 'is-pending'} ${own ? 'is-club' : ''} ${level ? 'is-advanced' : ''}" style="left:${x}%;top:${y}%" title="${escapeHtml(team || 'Awaiting winner')}"><span class="tree-team-mark">${own ? '★' : team ? '⚡' : '·'}</span><span>${escapeHtml(team || 'Awaiting winner')}</span></div>`);
        if (level < depth && i % 2 === 0) {
          const nextX = xAt(side, level + 1), nextY = yAt(i / 2, count / 2);
          const mid = (x + nextX) / 2;
          paths.push(`<path d="M ${x} ${y} H ${mid} V ${nextY} H ${nextX} M ${x} ${yAt(i + 1, count)} H ${mid} V ${nextY}"/>`);
        } else if (level === depth) {
          const mid = side === 'left' ? 46 : 54;
          paths.push(`<path d="M ${x} ${y} H ${mid} V 50 H 50"/>`);
        }
      }
    }
  }
  return `<section class="knockout-display ${t.teams.length >= 16 ? 'large-tree' : ''}" aria-label="Tournament bracket"><div class="knockout-heading"><div><small>ELIMINATION STAGE</small><strong>${t.teams.length} team bracket</strong></div><span>Follow the winners to the final</span><button type="button" class="tree-exit" data-go="home">Club overview</button></div><div class="knockout-scroll"><div class="knockout-board" style="--tree-height:${Math.max(300, half * 72)}px;--tree-width:${Math.max(760, depth * 190 + 570)}px;--node-width:${Math.min(15, 29 / (depth + 1))}%"><div class="tree-labels">${labels.join('')}</div><div class="tree-stage"><svg class="tree-connectors" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths.join('')}</svg>${nodes.join('')}<div class="tree-trophy"><b aria-hidden="true">🏆</b><small>${t.champion ? escapeHtml(t.champion) : 'Champion'}</small></div></div></div></div>${t.rounds.some(r => r.matches.some(m => m.thirdPlace)) ? `<div class="tree-third">${t.rounds.flatMap(r => r.matches).filter(m => m.thirdPlace).map(m => `Third place · ${escapeHtml(m.teams.join(' vs '))} · ${escapeHtml(m.score || 'VS')}`).join('')}</div>` : ''}</section>`;
}
