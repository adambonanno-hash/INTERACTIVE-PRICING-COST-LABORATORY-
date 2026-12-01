# Mission 3 — Interactive Pricing & Cost Laboratory

Venture-specific pricing lab for LinguaLoop's proposed AI translation earbuds. It is a static, client-side React/Vite application. Financial inputs persist in local browser storage; there is no backend, account, or paid API.

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

The GitHub Pages site is published from `main` by `.github/workflows/deploy.yml`. Vite's base path is set to `/INTERACTIVE-PRICING-COST-LABORATORY-/`.

## Research and setup

- Workspace: the user's `price` folder (see local `MISSION_3_SETUP.txt` for the full path; that file is not published)
- Original website repository: https://github.com/adambonanno-hash/Creative-website
- Original website: https://adambonanno-hash.github.io/Creative-website/
- Mission 1 structured competitor data is bundled at `src/data/competitor_data.json`; the original spreadsheet and narrative report are kept locally under `research_inputs/` and excluded from the public repository.
- Mission 1 preliminary market range: $150–$250; representative median: $239; mean: $239.2475; selected one-time set offers span $89.99–$389. See dataset limitations for availability and partial-verification notes.

## Cost model caveat

The venture's actual supplier costs, demand, willingness to pay, tested product performance, launch geography, and sales channel were not provided. Most amounts are explicitly labeled illustrative or estimated planning values. Replace them with quotes and observed customer evidence. Stripe's published domestic online-card rate is used only as a sourced payment-fee formula example. BLS wage data is context, not a freelance quote. FCC requirements depend on the final device design and classification; the lab estimate is not a compliance determination or testing quote.

## Exports and privacy

Only a student-confirmed decision enables `Pricing_Decision_Report.docx` and `Pricing_Decision_Data.json`; both are generated from the same snapshot. Working cost and pricing inputs stay in local storage until the student exports them. The starter public dataset includes competitive research, not user-entered financials. Browser storage can be lost if cleared or when switching devices; use the backup export.

## Verification

`scripts/verify.cjs` is an optional end-to-end browser smoke script. It requires an installed Chrome and Playwright available through `NODE_PATH`. It checks editable assumptions, product/scenario controls, decision confirmation, JSON and DOCX downloads, persistence, and browser errors.

