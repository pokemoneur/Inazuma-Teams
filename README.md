# Inazuma Teams

A static browser game inspired by Ultimate Team. The app runs in the browser; this prototype stores cards, packs, teams, and language preference in local storage. It does not have online accounts or shared multiplayer yet.

## Teams and player ratings

The Season 1 player pool includes Raimon, Royal Academy, Kirkwood, Occult Junior High, and Zeus Junior High. Occult has 16 player cards, including substitutes. Zeus has its 11 Season 1 players. Ray Dark is a shared coach card for Royal Academy and Zeus; Hekyll Jyde coaches Occult. Bobby Shearer and Jude Sharp are each represented by one player card despite their team affiliations.

Player reference attributes and portraits come from the official [Level-5 Inazugle Player Codex](https://zukan.inazuma.jp/en/), accessible through the community [Inazuma Eleven VR API](https://github.com/Zpidero/InazumaEleven_API). The web app links to each included team's roster API. Source values are Victory Road level-50 attributes, not anime match ratings. The app converts each attribute with `round((sourceStat - 80) × 0.55 + 50)`, clamped to 1–99, then calculates a position-weighted overall on a 0–100 scale. Early Season 1 is deliberately modest to leave room for later seasons. Finale and later-season values are progression projections, not official ratings. Intelligence remains in the source data but is not displayed on cards.

- [Raimon roster](https://inazumaeleven-api.vercel.app/teams/raimon/IE)
- [Royal Academy roster](https://inazumaeleven-api.vercel.app/teams/royal%20academy/IE)
- [Kirkwood roster](https://inazumaeleven-api.vercel.app/teams/kirkwood/IE)
- [Occult Junior High roster](https://inazumaeleven-api.vercel.app/teams/occult/IE)
- [Zeus Junior High roster](https://inazumaeleven-api.vercel.app/teams/zeus/IE)
- Example [Mark Evans player record](https://inazumaeleven-api.vercel.app/players/id/1?game=IE)

## Editable player stats

[Download the Season 1 player stats workbook](INAZUMA_TEAMS_S1_PLAYER_STATS.xlsx). It covers all 73 player cards across the five teams. Edit the yellow 0–100 player-stat cells on `Editable Card Stats`; the `Source Data` sheet contains the source attributes, player record IDs, links, and portrait URLs.

Manager, coach, and hissatsu/tactic ranks and effects are intentionally left for the owner to set.

## Languages

The interface offers English, French, Spanish, German, Italian, and Japanese. Character names and franchise technique names remain in their original form.
