# Splitr

Split group expenses and see who pays whom.

**Live demo:** https://splitr-theta-umber.vercel.app/

## Features
- Add people and shared expenses
- Choose who paid and who shares each cost
- Settlement suggestions that keep payments low
- Data saved in your browser
- Light and dark themes

## Built with
Next.js, React, TypeScript, Tailwind CSS, Vitest

## Run locally
    npm install
    npm run dev

Run tests with `npm test`.

## Decisions
- Money is stored in cents to avoid rounding errors.
- Leftover cents are shared out, so totals always match.
- Settlement matches debtors with creditors. It is simple, but does not
  always give the fewest possible payments.

## Limitations
- One group at a time
- No syncing between devices