---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/pages"]
---

## Scope

The whole app and its screens: home (the total, the bar and the list), the new-subscription sheet, one subscription's page, the price-change sheet, spending over time, the ended list, הגדרות. Mode: Operate. Platform: iOS Home Screen web app, Ionic iOS mode, Hebrew RTL, always light, designed at 375×647 first (iPhone SE). Build path: code-led; the chosen look is `.impeccable/mocks/decision/look-bar.html`.

## Audience and job

The owner, who pays for about ten subscriptions and can't say what they add up to. Opening the app: read one number, what the month costs. Then: see which subscription takes the most, and which charge comes next. A few times a year: add one, change a price, end one. Now and then: look back at what earlier months cost and why they changed.

## Direction contract

THESIS: The month is one number and one bar: the total is the largest thing on the screen, and the bar under it is cut into a piece per subscription, so the owner sees what the month is made of before reading a row. Refuses the category default of a grid of service logos with a pie chart on a second tab.

OWN-WORLD: Cool grey ground #f2f3f5; white panels #ffffff at 18px radius with one soft shadow (0 1px 2px and 0 8px 24px, ink at 5%); ink #17191c, soft ink #5f656d, hairline #e4e6ea; one orange in five strengths for the bar and the dots, darkest to lightest #b5390a, #d9541a, #ec7f3f, #f4a878, #f9cfb2, and #c2410c with white text on the main button only. Heebo throughout: 800 for the total, 700 for titles and amounts, 500 for names, 400 for quiet lines; amounts in even-width digits. The bar is 16px tall with 3px gaps, 8px outer corners and 3px inner ones. No logos, charts with axes, gradients, patterns or ornaments; navigation and controls stay standard iOS.

STORY: The owner opens the app and reads what the month costs, sees in the bar which subscription takes the biggest piece, glances down the list at what charges next, and now and then adds one and watches the bar make room for it.

FIRST VIEWPORT: On home, a 20px status strip on the ground; a 44px row with מנויים at 20px weight 700 and a gear; the total at 60px weight 800 with בחודש beside it at 17px in soft ink; the bar; a 44px quiet line with the number of subscriptions and the yearly figure, ending in a chevron; a 36px two-part switch, לפי תאריך / לפי מחיר; one white panel of 56px rows, each a 10px dot in its bar shade, the name at 16px, a 13px quiet line under it and the amount at the row's end; and a 50px orange מנוי חדש pill fixed 16px from the bottom.

Signature interaction: saving a new subscription slides its piece into the bar while the other pieces make room and the total changes to the new figure. Motion: the pieces move in about 300ms with an ease-out curve, and swap with no motion under reduce-motion; pages push and sheets rise the standard iOS way.

Raises carried from the declined hand: one giant element per screen, and it is the total; size carries importance, so the total has no label above it; amounts sit in a fixed column with even-width digits; colour is flat, with no gradients or grain; the destructive action stands alone, apart from ending; ended subscriptions print in grey and stay in the app.

FORM: One bar (the storage bar in iPhone settings that shows what fills the phone), position 1 on the ordered list; the owner's rule ranks the page best first, so the roll's assigned index was not used. seed:82bf2a1f4f6d034e

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment

Adding the tenth subscription and seeing, in one bar, that the gym is nearly half of the month.

## Chosen sketches

Picked by the owner on impeccable's decision page on 2026-11-30 and 2026-12-01. All are in `.impeccable/mocks/decision/`.

- The look: `look-bar.html`
- Home: `home-switch.html`
- New subscription: `add-short.html`
- One subscription's page: `sub-price.html`
- Spending over time: `history-rows.html`
- App icon: `icon-bar.html`

## Unresolved

- Only the two darkest oranges reach 3:1 against the ground; #ec7f3f, #f4a878 and #f9cfb2 don't, and five steps that all did would be five browns. The picked shades stay. The bar repeats what the list says in text: every share is in the bar's accessible name and every amount is in a row, and the 3px gaps separate the pieces without relying on shade. The build checks on the phone that the lightest piece is plain to see against the ground, and darkens #f9cfb2 alone if it isn't.
- On a subscription's page the other pieces of the bar are a mid grey, about #c5c9cf, not the #e4e6ea of `sub-price.html`; the owner chose the darker grey on 2026-12-01 (spec 52).
- After a save, home shows a message with no button; `add-short.html` shows no message at all (spec 50).
- The scale has five strengths and a home can hold more subscriptions than that; the sketches give the three smallest pieces the same shade. How the shades are handed out past five is the build's to settle (spec 37, 38).
- A piece narrower than a few pixels (a ₪5 subscription beside a ₪219 one) needs a smallest width (spec 37).
- An amount with `≈` doesn't line up with a plain one in the same column (spec 13, 41).
- The price-change sheet, עריכת פרטים, the ended list, an ended subscription's page, the restart and end steps, the delete confirmation, הגדרות, the first-dollar-rate question and the empty home have no sketch; they inherit this system (spec 44, 45, 51, 54, 57, 60).
- The home sketch shows the list ordered by date only; the by-price row is described in spec 41.
- The sketches were drawn 390 wide and 647 tall; the build is checked at 375×647.
- The spending-over-time sketch shows one year; earlier years follow under their own year heading (spec 65).
- The update bar has no tab bar to sit above, so its place and how the floating button makes room for it are the build's to settle, as in תבשילים.
