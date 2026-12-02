# Product

<!-- impeccable:product-schema 1 -->

## Platform

ios

## Stack

React + TypeScript + Vite, Ionic React forced to iOS mode, Dexie (IndexedDB), valibot, `vite-plugin-pwa`, `fflate` for a zip backup. The same stack as the owner's תבשילים app, approved by the owner with the kickoff plan on 2026-11-30. Hosted on GitHub Pages; no server.

## Users

One person, the owner. Nobody else looks at the app. They open it to see what their subscriptions cost per month, which charge comes next, and what past months cost. They add a subscription when they sign up for one, change it when its price changes, and end it when they cancel.

## Product Purpose

Show the owner what they pay every month for subscriptions (Spotify, Netflix, the gym), in one place. Success means that opening the app answers "how much per month?" at once, and that the number stays true: yearly subscriptions are spread over the year, price changes keep past months right, and a cancelled subscription leaves the total without leaving the history.

## Positioning

A private list the owner keeps by hand. It doesn't connect to a bank, a card or an email inbox, and it doesn't detect subscriptions. What it holds is what the owner typed, so the total covers exactly the subscriptions the owner decided to count. No account, no sharing.

## Operating Context

- A quick look: the owner opens the app to read the monthly total and see the next charges.
- First run: the owner enters their existing subscriptions one after another, about ten of them.
- Now and then: a price goes up, a subscription is cancelled or restarted, the dollar rate is updated.
- Looking back: the owner checks what an earlier month cost.
- Installed as an iPhone Home Screen web app; works offline. The owner's תבשילים record names an iPhone SE (375×647 as a Home Screen app).

## Capabilities and Constraints

- A subscription has a name, a price in ₪ or $, a monthly or yearly cycle, a billing day, a start month, a category, "paid with" and a note. Only the name and the price are required.
- Totals are in ₪. A dollar price is converted with one rate the owner types in settings, and a total that includes one shows ≈.
- An optional monthly salary, typed in settings; home then shows what share of it the subscriptions take, without the salary itself.
- The headline total is a monthly average of the active subscriptions: a yearly one counts at its price ÷ 12, and shows both figures wherever it appears.
- "What charges next" orders subscriptions by their next charge date and shows a yearly one at its full price.
- History is per month: a past month costs the sum of what was active in it at that month's price and that month's rate.
- A price change applies from a month the owner picks, and earlier months keep the old price.
- A stopped subscription is ended, not deleted: it leaves the total, stays in the past months and can be restarted. Delete exists for a mistake.
- Prices are fixed amounts. Bills that differ every month are out of scope.
- Out of the first version: renewal and trial reminders, pausing, a live exchange rate, cycles other than monthly and yearly, a backup reminder, service logos.
- Hebrew UI, full RTL. Service names are often in English and amounts are numbers, so screens mix RTL and LTR text.
- Data lives on the device only, with a zip backup exported by hand.
- הגדרות has "דיווח על באג / הצעה": a sheet for the text, then a prefilled GitHub issue with none of the owner's data.
- Behaviour is decided in `docs/specs/2026-11-30-subscriptions-design.md`.

## Brand Commitments

- Name: מנויים. Folder and repo: `subscriptions`.
- Must feel at home as an iPhone app.
- Owner's standing taste: rounded corners and panels, calm screens with little text at once, one accent, no decorative patterns or ornamental bands.
- Always light.

## Evidence on Hand

- Single-user tool: no testimonials, customers or metrics exist, and none should be invented.
- The subscriptions are the owner's own, typed at runtime. Design mockups use invented sample subscriptions and prices, and no service logos.

## Product Principles

1. The number first: opening the app shows what the subscriptions cost per month before anything else.
2. A number the owner can trust: every total says what it is (per month, per year, approximate), and the same subscription never shows two figures without both being named.
3. Never blocked: a subscription is saved with a name and a price; everything else can wait or be skipped.
4. The past stays true: changing a price, ending a subscription or updating the rate never rewrites months that already passed, unless the owner says it was a mistake.
5. End, don't erase: cancelling is the main path and keeps the history; deleting is for a mistake and says what it removes.

## Accessibility & Inclusion

Touch targets of at least 44pt, usable one-handed. Follows the system text size where Ionic allows. Amounts are read as text with their currency, and an approximate or yearly figure is marked in words or a sign, never by colour alone.
