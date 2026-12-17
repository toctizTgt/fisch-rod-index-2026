# Fisch Rod Index (v2.14.2)

A small web app for ranking and comparing 45 fishing rods in Roblox Fisch (Fischmas 3 / v2.14.2).

## Features

- Rank rods by use case: overall, boss/progress-locked, farming C$/Peppermints, AFK/macro, visuals, and Santa's Wish value (with warnings for non-wishable rods like Masterline Rod).
- Compare up to 3 rods side by side, plus a simple 2-wish pairing check.
- Switch between card grid and sortable table views, with filters for obtainability, tier, wish eligibility, macro-friendly control (`>= 0.15`), and rod mastery.
- Local rod renders from the Fisch Wiki and lazy-loaded YouTube gameplay clips.

## Development

```bash
npm ci
npm run validate   # Checks rod data, local PNGs, and YouTube oEmbed links
npx tsc --noEmit
npm run build
```
