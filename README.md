# Inazuma Teams

Static browser game prototype for GitHub Pages.

Open `index.html` in a browser. Profiles, cards, packs, and progress are stored in that browser's local storage; this prototype does not yet have online accounts or shared multiplayer.

## Player data

The Raimon Season 1 roster uses official Victory Road level-50 values as reference data and portraits from the Inazugle character catalog, served through the Inazuma Eleven VR API. Visible card attributes are normalized to 1–99, and OVR is position-weighted on a 0–100 scale. Early Season 1 cards are intentionally modest to leave clear progression room. These are prototype game ratings, not official anime or game stats. Intelligence is omitted from the card UI.

Reference attributes are converted using `round((sourceStat - 80) × 0.55 + 50)`, clamped to 1–99. For reproducible OVR: GK weights Agility 30%, Physical 25%, Pressure 20%, Technique 10%, Control 10%, Power 5%; FW weights Power 30%, Control 20%, Technique 20%, Agility 15%, Physical 10%, Pressure 5%; MF weights Control 20%, Technique 20%, Agility 20%, Power 15%, Pressure 10%, Physical 15%; DF weights Pressure 25%, Physical 25%, Agility 15%, Technique 15%, Power 10%, Control 10%. The early-stage OVR is the rounded weighted mean. The current progression model adds +10 for Season 1 Finale, +20 for the Season 2 projection, and +30 for the Season 3 projection, capped at 100. Pack pulls use Early S1 for Bronze, Finale for Silver, and the S2 projection range for Gold. These stage boosts are a transparent balancing proposal, not official ratings.

- Official [Level-5 Inazugle Player Codex](https://zukan.inazuma.jp/en/)
- [Raimon (Inazuma Eleven) API roster](https://inazumaeleven-api.vercel.app/teams/raimon/IE)
- [Inazuma Eleven VR API documentation and source](https://github.com/Zpidero/InazumaEleven_API)
- Example [Mark Evans API player record](https://inazumaeleven-api.vercel.app/players/id/1?game=IE)

Coach, manager, and hissatsu/tactic ranks and effects are intentionally left for the owner to set.
## Editable player stats

[Download the editable Season 1 player stats workbook](RAIMON_PLAYER_STATS.xlsx). It covers all 46 unique Raimon, Royal Academy, and Kirkwood players. Adjust the yellow stat cells on the `Editable Card Stats` sheet and send the workbook back to update the game. The `Source Data` sheet keeps the API reference values and player record links.

## Season 1 opponent teams
## Editable player stats

[Download the editable Season 1 player stats workbook](RAIMON_PLAYER_STATS.xlsx). It covers all 46 unique Raimon, Royal Academy, and Kirkwood players. Adjust the yellow stat cells on the `Editable Card Stats` sheet and send the workbook back to update the game. The `Source Data` sheet keeps the API reference values and player record links.

## Season 1 opponent teams

Royal Academy and Kirkwood players are included in the Season 1 player pool with official Victory Road level-50 source stats converted by the same card-rating formula used for Raimon. Shared players such as Bobby and Jude remain a single card each. Coach/support cards include Ray Dark, Stephen Black, and Seth Nichols.

- [Royal Academy roster API](https://inazumaeleven-api.vercel.app/teams/royal%20academy/IE)
- [Kirkwood roster API](https://inazumaeleven-api.vercel.app/teams/kirkwood/IE)
