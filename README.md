# Inazuma Teams

A static browser game inspired by Ultimate Team. The app runs in the browser; cards, packs, teams, and language preference are cached in local storage. When configured, Supabase provides individual accounts and syncs each account's game save across devices. Shared multiplayer is not implemented yet.

## Teams and player ratings

The Season 1 player pool includes Raimon, Royal Academy, Kirkwood, Occult Junior High, Zeus Junior High, Wild Jr. High, Farm Jr. High, Shuriken Jr. High, Brainwashing Jr. High, Otaku Jr. High, and the Legendary Inazuma Eleven. Wild has 17 player cards and Farm has 16 after their coaches are moved to support cards. Shuriken and Brainwashing each have 16 player cards, with Neil Turner’s duplicate API entry removed. Otaku has 17 player cards, and the original legendary team has 16 player cards represented by the Raimon Veterans API roster. Their coaches Harry Savage, Turtle Newfield, Sammy Igajima, Newton Thomas, Manny Artic, and David Evans are separate support cards. Occult has 16 player cards, including substitutes; Zeus has 11. Ray Dark is shared by Royal Academy and Zeus, while Hekyll Jyde coaches Occult. Bobby Shearer and Jude Sharp are each represented by one player card despite their team affiliations.

Player reference attributes and portraits come from the official [Level-5 Inazugle Player Codex](https://zukan.inazuma.jp/en/), accessible through the community [Inazuma Eleven VR API](https://github.com/Zpidero/InazumaEleven_API). The web app links to each included team's roster API. Source values are Victory Road level-50 game attributes, not anime match ratings. Card OVRs are show-informed game ratings on a 40–100 scale. Raimon players, Jude, and Bobby have separate Early and Finale cards. Every other player has one Season 1 card. The displayed attributes start from normalized database values and are calibrated to these show-informed OVRs. These are design estimates, not official publisher ratings. Intelligence remains in the source data but is not displayed on cards.

- [Raimon roster](https://inazumaeleven-api.vercel.app/teams/raimon/IE)
- [Royal Academy roster](https://inazumaeleven-api.vercel.app/teams/royal%20academy/IE)
- [Kirkwood roster](https://inazumaeleven-api.vercel.app/teams/kirkwood/IE)
- [Occult Junior High roster](https://inazumaeleven-api.vercel.app/teams/occult/IE)
- [Zeus Junior High roster](https://inazumaeleven-api.vercel.app/teams/zeus/IE)
- [Wild Jr. High roster](https://inazumaeleven-api.vercel.app/teams/wild/IE)
- [Farm Jr. High roster](https://inazumaeleven-api.vercel.app/teams/farm/IE)
- [Shuriken Jr. High roster](https://inazumaeleven-api.vercel.app/teams/shuriken/IE)
- [Brainwashing Jr. High roster](https://inazumaeleven-api.vercel.app/teams/brainwashing/IE)
- [Otaku Jr. High roster](https://inazumaeleven-api.vercel.app/teams/otaku/IE)
- [Legendary Inazuma Eleven roster (Raimon Veterans API)](https://inazumaeleven-api.vercel.app/teams/raimon%20veterans/IE)
- Example [Mark Evans player record](https://inazumaeleven-api.vercel.app/players/id/1?game=IE)

## Editable player stats

[Download the Season 1 player stats workbook](INAZUMA_TEAMS_S1_PLAYER_STATS.xlsx). It covers all 171 player cards across the eleven teams. Edit the yellow player-stat and finale-rating cells on `Editable Card Stats`; the `Source Data` sheet contains the original attributes, player record IDs, links, and portrait URLs. Finale-rating cells are blank for players who have no separate finale card.

[Download the Season 1 hissatsu and tactics power workbook](INAZUMA_TEAMS_HISSATSU_TACTICS_VR_POWER.xlsx). It includes Victory Road base power and editable simulation power for techniques learned by Season 1 player cards, plus the Season 1 anime tactic Ghost Lock. Technique power fields without a published numeric Victory Road value are left blank. Ghost Lock’s Victory Road power is unpublished in the API, so its simulation power is blank; the API’s separate power and cost reference values are included for context.

Manager and coach ranks, tactic power where Victory Road does not publish a value, and simulation balancing are left for the owner to set.

### Edit all player cards in Notepad (Windows)

The editable [all-player ratings sheet](Inazuma_Teams_All_Player_Ratings.tsv) includes every current player card, each with a unique Player ID, team, season, six stats, and OVR columns. It is tab-separated so Notepad can edit it without importing a CSV. The optional local helper watches the saved file and serves the game on your computer. It does not need an Excel add-in, does not upload the file to a third-party service, and does not store a password or Supabase key.

1. Install Node.js if it is not already installed.
2. Open `Inazuma_Teams_All_Player_Ratings.tsv` in Notepad. Edit the six stats and OVR values, keeping the first row and tab-separated columns in place.
3. In PowerShell, run this from the repository folder:

   ```powershell
   powershell -ExecutionPolicy Bypass -File ".\Start-Ratings-Sync.ps1"
   ```

4. Open `http://127.0.0.1:8765`, sign into the game using the account allowed to edit shared ratings, and leave the helper window open.
5. Save the TSV from Notepad. The local game checks for edits every four seconds, publishes the changed ratings to the shared ratings table, and other signed-in accounts refresh those ratings automatically.

The normal hosted website cannot read files on your computer; use the local address above while the helper is running. The hosted site also supports one-time **Settings → Ratings import** for the shared ratings editor.

[Download the Season 1 hissatsu and tactics power workbook](INAZUMA_TEAMS_HISSATSU_TACTICS_VR_POWER.xlsx). It lists the Victory Road base power and editable simulation power for 248 hissatsu techniques associated by the API with the current Season 1 player pool. The tactics sheet starts with Ghost Lock; its Victory Road power is not published, so the simulation power is blank and the API's separate reference values are shown for context.

## Languages

The interface offers English, French, Spanish, German, Italian, and Japanese. Character names and franchise technique names remain in their original form.

## Single-player match simulation

Quick Match lets you select a Season 1 opponent and see both the full school roster and your starting XI before kickoff. The difficulty and team strength are design estimates informed by the anime's tournament portrayal, with Zeus set as the final and hardest challenge. The live simulation runs for one real minute per half; a live battle box shows the score, clock, field animation, and varied play-by-play. A win awards 50 credits, a draw 25, and a loss 0. The in-progress match is saved locally, so its clock keeps advancing if the player leaves the match view or reloads.

Technique cards show Victory Road power and an app-specific tier based on that power. Victory Road base power and cost are drawn from the [Inazuma Eleven VR API](https://github.com/Zpidero/InazumaEleven_API), which documents its Victory Road move-power source and provides technique data endpoints. Powers without a verified Victory Road entry (including anime-only tactics) remain unlisted rather than receiving an invented value. The tier names are this app's design mapping, not official game rarity labels. The API's [technique list](https://inazuma-eleven.fandom.com/wiki/List_of_hissatsu_techniques_in_Inazuma_Eleven_Eiyuutachi_no_Victory_Road) is a useful cross-check.


The single-player opponent list also includes Raimon (Season 1 Finale), using the 16-player Season 1 game roster and a designated starting XI. Paul Peabody (Tamano Gorou) is included in the collectible player pool with official Victory Road Codex Level 50 attributes and portrait; his OVR of 55 is an app rating estimate, not an official stat. Shadow Cimmerian is excluded from this Season 1 anime roster because his anime debut is in Season 2.

SP Fixers and Gemini Storm are now available as Season 2 opponents and collectible players. SP Fixers has its 16-player roster, with the anime starting XI selected for matches; Gemini Storm has its 11-player anime roster. OVR values are show-informed app estimates, while positions, elements, level-50 attributes, and portraits use the [official Player Codex](https://zukan.inazuma.jp/en/). Gemini Storm is rated as the stronger matchup, with Janus highest in the team. Season 2 hissatsu names are available to opponent simulations, with power left unrated until verified.

Hakuren and Epsilon have also been added as Season 2 opponents and player cards. Hakuren's named team roster and coach reference are cross-checked against the [Inazuma Eleven Wiki team page](https://inazuma-eleven.fandom.com/wiki/Hakuren); Epsilon's roster is cross-checked against its [team page](https://inazuma-eleven.fandom.com/wiki/Epsilon). Their displayed ratings are anime-performance estimates rather than published game stats: Hakuren is led by Shawn Froste (83), while Epsilon is led by Dvalin/Desarm (85). The app requests official Victory Road Codex portraits for these cards when available, and uses the initials fallback if no matching portrait is returned.

## Tournaments, leagues, and accounts

Single-player tournaments support 4- and 8-team knockouts, selected entrants or a randomized draw, and Easy/Medium/Difficult settings. Sixteen- and 32-team sizes remain locked until enough teams are included in a selected pool. Football Frontier Season 1 is playable; Aliea Academy Season 2 and Season 3 custom events remain locked until their full team sets are in the game. Online tournaments, Leagues, and the separate Teams mode are currently locked.

A dedicated sign-in/sign-up gate appears before the game and requires an authenticated Supabase session to access club pages. It supports email/password registration, confirmation links, sign-in, and sign-out when configured. Create a dedicated Supabase project, enable email sign-up and **Confirm email**, and set the Site URL plus allowed redirect URL to the deployed app address. Run [`supabase/schema.sql`](supabase/schema.sql) in that project's SQL Editor to create account-owned game saves, then run [`supabase/shared_player_ratings.sql`](supabase/shared_player_ratings.sql) to create the game-wide player rating table and access policies. Add the rating editor account's sign-in email to `shared_rating_editors` using the seed statement at the end of that SQL file. All authenticated accounts can read the shared ratings; only the designated editor can publish changes. Coins, packs, squads, and match progress remain account-specific. Then put the project's URL and public anon/publishable key in `auth-config.js`. Never put a `service_role` or secret key there. Supabase's hosted test mailer may be restricted; use a custom SMTP provider to send to arbitrary addresses. See the [Supabase sign-up reference](https://supabase.com/docs/reference/javascript/auth-signup), [email confirmation guidance](https://supabase.com/docs/guides/auth/auth-email-templates), and [redirect URL setup](https://supabase.com/docs/guides/auth/redirect-urls). Until configured, the form stays disabled and sends no credentials.
