# Sleeper Import Plan

Sleeper is the source for the post-ESPN era seasons. The API is public, read-only, and does not require an auth token.

## What Sleeper Needs

The preview script needs a Sleeper league ID:

```bash
SLEEPER_LEAGUE_ID=123456789
```

You can usually find it in a Sleeper league URL. Put it in `.env.local` or pass it directly with `--league-id`.

## Current Checkpoint

The 2015–2025 archive contains 1,079 games. The separate 2026 regular-season snapshot adds 84 games. Each published build is a snapshot. The public site never requests Sleeper data from a visitor’s browser.

## Refresh the regular season and bracket

Run from the main branch with Node 22+ and project dependencies installed. Use the league ID for that season. The Node importer also accepts SLEEPER_LEAGUE_ID from the process environment.

```sh
node scripts/import-sleeper.mjs --league-id 1376230629863063552
node scripts/import-sleeper.mjs --league-id 1376230629863063552 --from-cache --apply
npm test
npm run build
```

1. Match each roster to an existing manager using scripts/sleeper_manager_map.json. Team names can reference another manager. Use permanent IDs for ownership.
2. The first command reads the league, users, rosters, winners bracket, weekly matchups and player directory. It saves the raw input under ignored reference/sleeper/raw. The last scored week must include the entire regular season. A weekly NFL roster lookup uses [nflverse](https://github.com/nflverse/nflverse-data/releases/tag/weekly_rosters) and supplements missing weeks with Sleeper player stats.
3. Review the checks for roster pairing, starter sums, point overrides and every manager’s wins, losses, ties, PF and PA. The second command repeats validation offline and replaces the same year’s normalized data. It regenerates careerFunStats.json and game-week jersey numbers. Review any new signature players and colors before shipping.
4. Keep raw owner and roster snapshots local. Commit the derived files and tests. Mirror the shared source into the Sites checkout, preserving its anchor links, Worker and asset reader. Copy reference/lineups/sleeper-2026.json to public/lineup-data/lineups-2026.json and the matching nfl-teams-2026.json into the same folder. Build and publish via Sites, then mirror the source commit to chatgpt-sites.

Repeat after each round to refresh participants and winners. Only regular-season games feed stats until finalization. Playoff qualification includes the two byes. The title path and placement games are read from Sleeper’s bracket. They never create a scored game.

## Finalization

When Sleeper marks a league complete, use the completed-season workflow below. Verify the final matchups and placements, include the postseason lineups, and retire that season’s regular-only snapshot in the same update before combining the datasets. The app guard rejects duplicate years. For another season, add its owner mappings and normalized lineup paths, then update the coverage tests.

The current manager mapping lives in `scripts/sleeper_manager_map.json`. The only mapping that should be double-checked by a human is `pattergoat -> Billy Kim`, because that one was inferred from the Sleeper username/team context rather than an obvious full name.

## Preview Command

Preview the current league and prior seasons linked through Sleeper's `previous_league_id` chain:

```bash
python3 scripts/preview_sleeper_import.py
```

Preview specific seasons:

```bash
python3 scripts/preview_sleeper_import.py --season 2025 --season 2026
```

Save local raw responses for later mapping:

```bash
python3 scripts/preview_sleeper_import.py --season 2025 --season 2026 --save-raw
```

Raw Sleeper JSON archives are written to `reference/sleeper/raw` and ignored by Git.

Regenerate the committed app-shaped data after saving raw snapshots or updating the manager map:

```bash
python3 scripts/generate_historical_data.py
```

## What The Preview Checks

The preview reports:

- league name, season, status, and previous league ID
- roster count and user count
- playoff week and playoff team count when Sleeper returns them
- roster positions
- completed weekly matchup counts
- playoff bracket row counts
- sample roster/owner/team-name rows

## Mapping Plan

Sleeper data should map into the same normalized app shape:

```text
Sleeper league + users + rosters + weekly matchups + brackets
  -> managers
  -> season teams
  -> weeks
  -> matchups
  -> scores
  -> final standings
  -> generated LeagueData
```

The first review step is mapping Sleeper `owner_id` / `roster_id` values back to the app's existing manager IDs.

The second review step is playoff placement. Sleeper provides winners and losers bracket rows, but we should validate final standings against the league page before merging them into the app.

The Python archive generator imports completed leagues. The separate Node importer handles the verified regular season during playoffs.

## Safety Notes

Sleeper needs no cookie and no token for this read-only API. The league ID is not a secret, but raw archives still stay local by default.
