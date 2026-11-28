# ShopLedger

## Stack

- Node.js with CommonJS, Express 4, and body-parser 1.
- Express serves plain HTML, CSS, and browser JavaScript from `public/` and mounts the routers under `/api`.
- The app persists products, orders, customers, settlements, and audit entries in `data/db.json`.

## Module map

- `routes/customers.js` lists Khata customers and recent settlements and records repayments.
- `routes/orders.js` lists, retrieves, places, and cancels orders.
- `routes/products.js` serves the product catalog and active coupons.
- `routes/reports.js` serves dashboard and GST reconciliation reports, checkout previews, and admin export.
- `lib/coupons.js` normalizes coupon codes, validates eligibility, and calculates discounts.
- `lib/dates.js` formats order dates, normalizes date strings, and derives fiscal years.
- `lib/inventory.js` looks up products, checks sellable stock, and handles stock changes and summaries.
- `lib/invoice.js` recomputes invoice figures and renders printable HTML.
- `lib/ledger.js` handles Khata balances, order debits and reversals, and settlements.
- `lib/orders.js` adds, finds, filters, and cancels orders.
- `lib/pricing.js` computes checkout totals, allocates discounts across lines, and calculates line GST.
- `lib/reports.js` aggregates dashboard figures and compares saved orders with invoice calculations.
- `lib/store.js` reads and writes the JSON database and appends audit entries.
- `lib/tax.js` resolves item GST rates and splits GST into CGST and SGST.

## Commands

- Start the app from the repo root with `node server.js`.
- Run tests from the repo root with `node --test`. The current `npm test` script is a placeholder.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module or modules covered by the ticket.
3. Tests must never read or write `data/db.json`. Use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

The printable invoice total and GST breakdown differ from what the customer was billed. Checkout saves the billed totals, and the invoice recomputes its figures.
Allowed implementation files are `lib/invoice.js` and, only if needed, `lib/tax.js`.
