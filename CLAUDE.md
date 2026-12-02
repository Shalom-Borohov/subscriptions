# CLAUDE.md

## What this is

מנויים: a personal iPhone PWA that shows what the owner pays every month for subscriptions. Each subscription has a name, a price in ₪ or $, monthly or yearly, and optional details. Home shows the month's total, one bar cut into a piece per subscription, and one list ordered by next charge or by price. A subscription's page leads with its price and its price history; spending over time lists past months with what changed in each. Hebrew, RTL, always light, no tab bar. Everything lives in IndexedDB on the device, with a zip backup file (`data.json`).

## Commands

- `npm run dev`: Vite at `http://localhost:5173/subscriptions/`. The app uses a hash router. Through portless: `portless run vite`.
- `npm test`: the Vitest suite (it already passes `--maxWorkers=25%`; don't add it again). One file: `npx vitest run test/unit/cost.test.ts`.
- `npm run lint`: oxlint.
- `npm run build`: `tsc -b && vite build`. This is the type check.
- Run tests and browser jobs under `systemd-inhibit --what=handle-lid-switch:sleep:idle --mode=block`. With the lid closed the laptop suspends about every 30 s, and a test that spans a suspend fails its waits at random.

## Sources of truth

- `docs/specs/2026-11-30-subscriptions-design.md`: numbered decisions. Add new behaviour there as a new numbered decision.
- `PRODUCT.md`: product principles.
- `.impeccable/surfaces/src-app-tsx.md` and the chosen sketches in `.impeccable/mocks/decision/` (`look-bar.html`, `home-switch.html`, `add-short.html`, `sub-price.html`, `history-rows.html`, `icon-bar.html`): the visual system ("One bar"). Screens are checked at 375×647, the owner's iPhone SE as a Home Screen app.

## Architecture

Imports go downward only: `pages` → `components` → `data` → `copy` → `domain`. The app shell (`App.tsx`, `src/appUpdate/`, `src/recovery/`) sits above `pages`.

- `src/domain/`: pure functions, no React or Dexie; every money and date rule lives here. `types.ts` holds the valibot schemas: a `Subscription` carries its own `terms` (prices, each from a month) and `periods` (start and optional last month); `DollarRate` and `Salary` are per month. `month.ts` (month keys, the entry that applies in a month), `terms.ts` (price changes and removal), `periods.ts` (ended, running, end, restart, move start), `money.ts` (a `Spread` counts in twelfths of an agora, so yearly ÷ 12 stays whole; rounding happens once, when shown; `shareOfSalary`), `cost.ts` (a month's cost and total, the rate and the salary in a month), `shares.ts` (bar pieces and shades), `nextCharge.ts`, `homeList.ts` (home's entries and both orders), `history.ts` and `monthChanges.ts` (spending over time), `categories.ts`, `price.ts` (typed price, rate and salary text).
- `src/data/`: the Dexie database (`subscriptions`, `dollarRates`, and `salaries` since version 2), `subscriptionsRepo` (add, `updateSubscription(id, domainFunction)`, delete), `ratesRepo`, `salaryRepo`, `backup`, `rawStoredData` (reads the tables straight from IndexedDB when Dexie can't open). Writes parse with the schemas. `RecordsProvider` runs one live query per table; screens read `{ subscriptions, dollarRates, salaries }` with `useRecords()`. A new table gets a new `version(n)` and a line in `allTables`, `allRecords`, `rawStoredData` and the backup (optional there, so older backups restore).
- `src/copy/`: `common.ts` (`COMMON_COPY`), `formats.ts` (amounts, dates, month names), `bidi.ts`, `joinParts`.
- `src/components/`: UI shared by several screens: `Amount` (every amount; reads ≈ as "בערך"), `ShareBar` (grows a new piece in), `TermsFields` with `termsDraft`, `DetailsFields`, `MonthField`, `MonthOfYearField`, `ChoiceGroup` (the segmented switch), `NoteField`, `SheetModal`, `SheetHeader`, `BackHeader`, icons, and hooks.
- `src/pages/<feature>/` (`home` with the new-subscription sheet and the ended list, `subscription`, `history`, `settings`): one folder per screen with its own `copy.ts` and CSS. Features don't import from each other.
- `src/navigation/paths.ts`: `/` home, `/subscriptions/:subscriptionId`, `/history`, `/ended`, `/settings`. One `IonRouterOutlet`, no tabs.
- Styles: `src/theme.css` holds the tokens and base rules, `src/surfaces.css` the shared panels, rows, share dots and buttons, `src/forms.css` the fields; page CSS sits next to each page.
- `public/`: the icon files, drawn from the symbol in `icon-bar.html` (spec 88).

## Tests

- `test/unit` covers logic and data; `test/ui` renders screens with `renderAt(path)`. The test page is RTL, as the phone is.
- Storage isn't mocked: `fake-indexeddb` backs the real Dexie database. Call `resetDb` in `beforeEach`.
- `test/helpers/records.ts` builds subscriptions and terms; `sampleYear.ts` is the sketches' sample (seven running subscriptions, Apple TV+ ended in October, Netflix's rise in August, a 3.70 rate; today 2026-11-30); `seed.ts` (`seedRecords`) writes records straight to the database; `freezeDate` pins "today"; `overlays.ts` drives alerts, action sheets, modals and toasts; `bidi.ts` (`isolated`) matches names wrapped in direction isolates.
- jsdom has no layout, so check CSS and motion in a browser.
