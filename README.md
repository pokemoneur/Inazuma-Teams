# Inazuma Teams

Static browser game prototype for GitHub Pages.

Open `index.html` in a browser. Profiles, cards, packs, and progress are stored in that browser's local storage; this prototype does not yet have online accounts or shared multiplayer.

## Player data

The Raimon Season 1 roster uses official Victory Road level-50 values and portraits from the Inazugle character catalog, served through the Inazuma Eleven VR API. Card OVR is an estimate calculated from six displayed stats using position weights, then scaled to the rarity tiers. It is not an official stat. Intelligence is omitted from the game card UI.

For a reproducible estimate: GK weights Agility 30%, Physical 25%, Pressure 20%, Technique 10%, Control 10%, Power 5%; FW weights Power 30%, Control 20%, Technique 20%, Agility 15%, Physical 10%, Pressure 5%; MF weights Control 20%, Technique 20%, Agility 20%, Power 15%, Pressure 10%, Physical 15%; DF weights Pressure 25%, Physical 25%, Agility 15%, Technique 15%, Power 10%, Control 10%. The weighted mean is multiplied by 0.8 and rounded. These are prototype game-design weights, not official Victory Road formulas.

- Official [Level-5 Inazugle Player Codex](https://zukan.inazuma.jp/en/)
- [Raimon (Inazuma Eleven) API roster](https://inazumaeleven-api.vercel.app/teams/raimon/IE)
- [Inazuma Eleven VR API documentation and source](https://github.com/Zpidero/InazumaEleven_API)
- Example [Mark Evans API player record](https://inazumaeleven-api.vercel.app/players/id/1?game=IE)

Coach, manager, and hissatsu/tactic ranks and effects are intentionally left for the owner to set.

## Editable player stats

[Download the editable Raimon Season 1 player stats workbook](RAIMON_PLAYER_STATS.xlsx). Adjust the yellow stat cells on the `Editable Card Stats` sheet and send the workbook back to update the game. The `Source Data` sheet keeps the API reference values and player record links.
