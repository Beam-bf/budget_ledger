# Budget Ledger · companion copy

[Open the primary project](https://github.com/Beam-bf/Budget-Ledger) for the portfolio version. This repository retains the same sample application.

A React ledger for comparing spending against category budgets. Add an income or expense, review the running balance and use the Recharts chart to see how spending compares with your limits. The app opens with seven sample entries and keeps edits in memory until refresh.

## Try it locally

```sh
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). Record a $22.50 transport expense, check the change in balance, then remove it using the row's delete button.

## Verification

Run `npm test -- --watchAll=false --runInBand` to check adding, removing and rejecting an invalid expense. Run `npm run build` for the production bundle.

The [ledger component](src/BudgetLedger.jsx) handles transaction ordering, running balances and category totals. The [interaction tests](src/App.test.js) exercise the form and table independently of chart layout.
