# Roblox Fisch — Top 45 Rods Deep-Sea Field Index (v2.14.2 / Fischmas 3)

Interactive, zero-hallucination ranking & comparison web app for **45 verified fishing rods** in *Roblox Fisch* as of **December 2026 (Patch v2.14.2 — Fischmas 3)**.

## Key Features
- **6 Purpose-Driven Ranking Engines:** Instant re-ranking for **Overall Meta**, **Boss / Hunt / Progress-Locked**, **Farm C$ & Peppermints**, **AFK / Macro**, **Anti-Slop Aesthetics**, and **Santa's Wish Value (Fischmas 2026)** with explicit Blacklist warnings (`Masterline Rod`).
- **45/45 Verified Media:** Local PNG renders sourced from Official Fisch Wiki (`static.wikitide.net/fischwiki`) and 45 YouTube gameplay showcases verified via live oEmbed API (`200 OK`) with lazy-load embeds.
- **Side-by-Side Comparison (Up to 3 Rods):** Auto-highlights winning stats in emerald and runs an automated **2-Wish Synergy Analyzer** to balance Boss, C$, AFK, and Aesthetic coverage.
- **Dual Viewports & Multi-Condition Filters:** Switch between Visual Grid and sortable Compact Data Table; filter by Obtainability, Category, Tier, Wish Eligible Only, Anti-Slop Only, Macro-Friendly (`Control >= 0.15`), and Rod Mastery.
- **Methodology & Audit Log:** Full formula transparency, patch v2.14.2 verification stats, and community-estimate disclosures.

## Development & Validation
```bash
npm ci
npm run validate   # Verifies >=40 rods, schema integrity, local PNGs, and live YouTube oEmbed 200 OK
npx tsc --noEmit   # Strict TypeScript type-check
npm run build      # Builds production bundle for GitHub Pages (/fisch-rod-index-2026/)
```
