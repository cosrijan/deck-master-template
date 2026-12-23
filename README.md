# Deck, Patio & Pergola Builder — Static Multi-Page Template

Mobile-first (`390x844`) React + Vite + TypeScript + Tailwind CSS template with static SSR pre-rendering across all 5 routes, ready for Cloudflare Pages.

## Local Development & Build

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check, build client + SSR bundle, and pre-render all 5 routes into dist/
npm run preview  # Preview the built static site locally
```

## Cloudflare Pages Deployment

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node version:** `18` or `20`

All 5 routes (`/`, `/services`, `/portfolio`, `/estimator`, `/contact`) are pre-rendered as static HTML files in `dist/`.

## Dynamic URL Query-Parameter Contract

Append any combination of these parameters to personalize a live demo preview:

- `company` (or alias `name`): Business name (max 55 chars; legal suffixes stripped automatically for the navbar wordmark)
- `city`: Local service area (max 45 chars)
- `phone`: Visible phone number and clickable `tel:` link (max 25 chars)
- `accent`: 6-character hex code with or without `#` (falls back to `#8A3E12` if relative luminance is `> 0.78` or `< 0.02`)
- `preview=1`: Disables animation delays and hides floating/sticky popups for crisp `390x844` headless screenshots

Example:

```text
/?company=Summit%20Deck%20%26%20Patio%20LLC&city=Denver%2C%20CO&phone=(303)%20555-0188&accent=234E3D&preview=1
```
