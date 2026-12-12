# Inazuma Teams

Static browser game prototype for GitHub Pages.

Open `index.html` in a browser. Profiles, cards, packs, and progress are stored in that browser's local storage; this prototype does not yet have online accounts or shared multiplayer.

## Player data

The Raimon Season 1 roster uses official Victory Road level-50 values and portraits from the Inazugle character catalog, served through the Inazuma Eleven VR API. Card OVR is an estimate calculated from six displayed stats using position weights, then scaled to the rarity tiers. It is not an official stat. Intelligence is omitted from the game card UI.

- Official [Level-5 Inazugle Player Codex](https://zukan.inazuma.jp/en/)
- [Raimon (Inazuma Eleven) API roster](https://inazumaeleven-api.vercel.app/teams/raimon/IE)
- [Inazuma Eleven VR API documentation and source](https://github.com/Zpidero/InazumaEleven_API)
- Example [Mark Evans API player record](https://inazumaeleven-api.vercel.app/players/id/1?game=IE)

Coach, manager, and hissatsu/tactic ranks and effects are intentionally left for the owner to set.
