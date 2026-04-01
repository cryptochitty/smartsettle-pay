# SmartSettle Pay — MiniPay Edition

AI-powered autonomous bill negotiation on Celo, optimized for Opera Mini's MiniPay wallet.

## Features

- 🤖 **AI Negotiation** — Agent negotiates discounts with billing providers
- 💳 **MiniPay Native** — Auto-connects to Opera Mini's injected wallet
- ⛓️ **On-chain Receipts** — Every payment stored immutably on Celo
- 🎫 **Talent Protocol** — Builder Score integration unlocks bonus discounts
- 🔒 **Non-custodial** — You hold your keys, always

## Contracts (Celo Mainnet)

| Contract | Address |
|---|---|
| SmartSettle | `0xed226558b3223DdEE404BCf9F99C7f50683C8263` |
| cUSD | `0x765DE816845861e75A25fCA122bb6898B8B1282a` |

ERC-8004 Agent NFT: Token ID #3234 on Agentscan

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local
# Fill in TALENT_API_KEY (from https://app.talentprotocol.com)

# 3. Run locally
npm run dev

# 4. Open in browser / MiniPay test mode
# Settings → Developer → Test Page → paste your ngrok URL
```

## Project Structure

```
smartsettle-pay/
├── pages/
│   ├── _app.jsx          # Global fonts + meta
│   ├── index.jsx         # Redirects to /minipay
│   ├── minipay.jsx       # Main entry (Talent Protocol meta tag here)
│   ├── terms.jsx         # Required for MiniPay listing
│   ├── privacy.jsx       # Required for MiniPay listing
│   └── api/
│       └── talent.js     # Server-side Talent Protocol proxy
├── components/
│   ├── SmartSettlePay.jsx # Main app component
│   ├── TalentGate.jsx     # Builder Score display
│   ├── StepBar.jsx        # Progress indicator
│   └── Toast.jsx          # Notifications
├── lib/
│   ├── constants.js       # Chain config, ABIs, helpers
│   ├── wallet.js          # MiniPay connection + cUSD utils
│   └── negotiation.js     # AI negotiation (backend + local fallback)
└── styles/
    └── globals.css        # CSS variables + animations
```

## MiniPay Listing Checklist

- [x] Auto-connects wallet (no connect button shown in MiniPay)
- [x] HTTPS (Vercel handles this)
- [x] Mobile-optimized (360px+ viewport)
- [x] Celo Mainnet support
- [x] Error handling on all wallet ops
- [x] Terms of Service page (`/terms`)
- [x] Privacy Policy page (`/privacy`)
- [x] Contract verified on Celoscan
- [x] Talent Protocol meta tag in `<head>`
- [ ] 512×512 icon in `/public/icon.png`
- [ ] PageSpeed score 90+ (run after deploy)

## Deploy to Vercel

```bash
vercel --prod
```

Add `TALENT_API_KEY` in Vercel dashboard → Settings → Environment Variables.

## MiniPay Submission

Submit at: https://docs.google.com/forms/d/e/1FAIpQLSdLy4HNe7ZMYeh951CboDHdhAfapPh5rJDI3SYGAvob63goSw/viewform

Category: **finance**
App URL: `https://smartsettle-seven.vercel.app/minipay`
