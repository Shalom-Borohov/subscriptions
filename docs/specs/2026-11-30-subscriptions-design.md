# מנויים: design

A personal iPhone PWA that shows what the owner pays every month for subscriptions. The owner types each subscription by hand; the app shows a monthly total, which charge comes next and what past months cost. This file is the source of truth for product behaviour. New behaviour is added as a new numbered decision: "(added YYYY-MM-DD, extends/clarifies N)".

Items marked **(assumed)** were settled without asking the owner and can be struck by number. The owner approved the kickoff plan that lists them (`~/.claude-personal/plans/valiant-stargazing-karp-of-31a06e68-4238-4a3f-bd0a-886966c94e94.md`) on 2026-11-30 without striking any. Item 12 was added while writing this file and wasn't in that plan.

Screens and the look were decided in the design round of 2026-11-30 and 2026-12-01 and are items 37–67. Items 68–75 were settled while writing the build plan, and items 76–83 by its reviews.

## Decisions

### A subscription

1. **The app is called מנויים. Folder, repo and URL path are `subscriptions`.** The name was picked by the owner on 2026-11-30; the English name is assumed.
2. **A subscription has a name, a price, a cycle, a billing day, a start month, a category, "paid with" and a note.** Decided by the owner on 2026-11-30.
3. **Only the name and the price are required.** Monthly, ₪ and "started this month" are preset. Why: the first job is typing about ten existing subscriptions, and a required field the owner doesn't remember would stop it. (assumed)
4. **After saving a new subscription, the app offers to add another.** Why: the same first-run job. (assumed) Replaced by item 50 on 2026-12-01: the offer is the מנוי חדש button on home.
5. **The cycle is monthly or yearly.** No other cycles. Why: the owner asked for monthly, and yearly covers the plans that charge once a year. Decided by the owner on 2026-11-30.
6. **A price is a fixed amount.** A bill that differs every month (electricity) is out of scope. (assumed)
7. **The start is a month and year.** It may be a future month; the subscription then stays out of the total until that month. Why: history is kept per month (item 22). (assumed)
8. **A monthly subscription has an optional billing day, 1–31.** Day 29–31 falls on the last day of a shorter month. (assumed)
9. **A yearly subscription must have a renewal month, the start month by default, and has an optional billing day.** Why: without the month there is no next charge to show. (assumed)
10. **The category comes from a short ready list plus the owner's own.** A category the owner types stays in the list. The ready list: בידור, כושר, תוכנה, תקשורת, ביטוח. The category is optional. Decided by the owner on 2026-11-30; the five words are assumed.
11. **"Paid with" is typed text, and the app suggests the ones used before.** (assumed)

### Money

12. **A subscription is priced in ₪ or in $.** Totals are in ₪. A dollar price is converted with one rate the owner types in הגדרות. The first time the owner prices a subscription in $, the app asks for the rate. Why: services such as Claude and GitHub charge in dollars, and a typed ₪ amount would be wrong by the next month. Decided by the owner on 2026-11-30, replacing their first answer (₪ only). Asking for the rate on the first dollar price is assumed and was added while writing this file.
13. **A total that includes a dollar subscription shows ≈.** Why: the rate is the owner's estimate, so the sum is too. (assumed)
14. **Changing the dollar rate applies from this month on.** Earlier months keep the rate they had. Why: the same rule as a price change (item 24), so past months stay as they were. (assumed)
15. **Sums add the exact amounts and round once, for display.** Twelve months of a yearly subscription equal its yearly price. Why: ₪100 ÷ 12 doesn't divide evenly, and rounding each month would drift. (assumed)

### The total

16. **The headline total is what the active subscriptions cost per month now.** It is a monthly average: a yearly subscription counts at its price ÷ 12. Decided by the owner on 2026-11-30 (÷ 12); calling it an average is assumed.
17. **A yearly subscription shows both figures wherever it appears:** per year and per month. Why: the same subscription reads ₪600 in one place and ₪50 in another, and the owner has to see they are one thing. (assumed)

### What charges next

18. **"What charges next" orders subscriptions by their next charge date, today included.** Each shows the price that applies on that date. Decided by the owner on 2026-11-30 (the job); the order is assumed.
19. **A yearly subscription shows its full yearly price there.** Why: that is what the card will be charged on the day. (assumed)
20. **A subscription without a billing day sits at the end of the list, with a way to add the day.** Why: left out, the list would look complete when it isn't. (assumed)

### Spending over time

21. **The app shows what past months cost.** Decided by the owner on 2026-11-30.
22. **History is kept per month, not per day.** A past month's cost is the sum of the subscriptions active in it, at that month's price and that month's rate. (assumed)
23. **History is a spread cost, not cash paid.** A yearly subscription counts ÷ 12 in each month, also in its renewal month. Why: it matches the headline total, so the two never disagree. (assumed)

### Changing a price

24. **Changing a price asks from which month it applies, this month by default.** Earlier months keep the old price, and the subscription shows its price history. Why: a rise shouldn't rewrite what earlier months cost. Decided by the owner on 2026-11-30.
25. **The month may be any month from the subscription's first month onward, a future month included.** (assumed)
26. **Picking the subscription's first month replaces the price and leaves no history entry.** A wrong history entry can be removed. Why: fixing a typo shouldn't leave a price that never existed. Decided by the owner on 2026-11-30.
27. **Switching between monthly and yearly, or between ₪ and $, is recorded the same way, from a month.** Why: either one changes what a month costs. (assumed)

### Stopping

28. **A stopped subscription is ended, not deleted.** It leaves the headline total and the active list at once and moves to an "ended" list. Past months still count it. There is no pause. Decided by the owner on 2026-11-30.
29. **The end is a month and year: the last month the subscription counts.** A monthly one ends this month by default. A yearly one ends by default in the last month of the year already paid. Why: the year was paid in full, so its cost runs to the end of that year. (assumed)
30. **An ended subscription can be restarted.** Restarting asks for the month (this month by default) and the price (the last price by default). It opens a new period and keeps the earlier one; the months in between count nothing. Decided by the owner on 2026-11-30 (restart); the details are assumed.
31. **Delete exists for a subscription added by mistake.** Its confirmation says how many past months it will be removed from, and offers "end" as the main choice. Why: someone cancelling Netflix shouldn't shrink their past months by picking delete. (assumed)

### Settings and the rest

32. **הגדרות has the dollar rate, backup and restore, "דיווח על באג / הצעה" and the version with its build time.** Backup is a zip file exported by hand, as in תבשילים. No backup reminder in the first version. (assumed)
33. **"דיווח על באג / הצעה" works as in תבשילים:** a sheet with bug or idea and a text field, then GitHub's new-issue page opens prefilled with the text, the label, the version and device details, and none of the owner's data. Decided by the owner on 2026-11-30.
34. **No renewal or trial reminders in the first version.** The owner left that job out on 2026-11-30.
35. **Subscriptions show no service logos.** The design round decides what stands in their place. (assumed)
36. **Hebrew, RTL, always light, offline, data on the device only.** Same as the owner's other apps. (assumed)

### The look and the home screen

Added 2026-11-30 from the design round. The sketches are in `.impeccable/mocks/decision/` (`look-bar.html`, `home-switch.html`), and the colours and sizes are in the direction contract in `.impeccable/surfaces/`.

37. **The look is "One bar".** A light grey ground, white rounded panels and one orange accent. The month's total is the largest thing on the screen. Under it sits one bar cut into a piece per active subscription, each as wide as its share of the total, the largest first and darkest. Why: the bar shows where the month goes with no chart to read. Picked by the owner on 2026-11-30 over a dial, a counter and a wallet of cards.
38. **A subscription's mark is a dot in the shade of its piece of the bar.** It stands where a logo would (clarifies 35). Why: it ties the row to the bar with no artwork. Came with the picked look.
39. **Home is one screen: the total, the bar, one line with the number of subscriptions and the yearly figure, and one list of every active subscription.** There is no tab bar. Tapping a row opens that subscription's page. Picked by the owner on 2026-11-30 ("One list, two orders").
40. **A switch above the list orders it לפי תאריך or לפי מחיר.** By date is item 18's order. By price puts the most expensive per month first. Why: one list answers "what charges next" and "what costs most", and no subscription shows twice. Picked by the owner on 2026-11-30. The app opens on לפי תאריך the first time and then remembers the last order (assumed).
41. **A row shows the name, one line under it and one amount at its end.** Ordered by date, the line is the next charge date and the amount is what will be charged that day: a yearly subscription shows its yearly price there and its monthly figure in the line (items 17, 19). Ordered by price, the amount is the monthly figure, and a yearly subscription's line gives its yearly price. A dollar subscription shows `≈` and the ₪ amount at the end and its dollar price in the line. The by-date row came with the picked home; the by-price row is assumed.
42. **The line under the bar opens spending over time.** It reads like "7 מנויים · ≈ ₪5,887 בשנה". The yearly figure is the exact monthly total × 12, so it can differ by a few shekels from twelve times the rounded total. VoiceOver reads the line's own text and then where it leads, and reads `≈` as "בערך". Why: the yearly figure is already about time, so it is the natural way in, and home needs no extra button. Came with the picked home; the VoiceOver wording was fixed after the UX review on 2026-12-01.
43. **מנוי חדש is one orange button fixed at the bottom of home, and הגדרות is a gear at the top.** Why: adding is the one action home has, so it gets the accent. Came with the picked look.
44. **Ended subscriptions sit behind one quiet row under the list**, shown only when there are any, with their number. Why: they are out of the total (item 28), so they stay out of sight until asked for. (assumed)
45. **With no subscriptions yet, home shows one short line and the מנוי חדש button**, with no bar and no ₪0. Why: an empty bar and a zero say nothing, and the first job is adding. (assumed)

### Adding a subscription

Added 2026-12-01 from the design round. The sketch is `.impeccable/mocks/decision/add-short.html`.

46. **מנוי חדש opens a sheet that shows only the name, the price with a ₪ / $ switch, and a כל חודש / כל שנה switch.** שמירה is the orange button at the bottom and ביטול is at the top. Why: these are the required fields (item 3), so the common case is two fields and one tap. Picked by the owner on 2026-12-01 ("Two fields first") over a sentence to fill in and a full form.
47. **Everything else waits behind one row, עוד פרטים:** the start month, the billing day, the category, "paid with" and the note. The row names what is inside it, the start month first. Why: a subscription the owner has had for years would otherwise be saved as starting this month, and its history and "since" figure would be wrong. Picked with item 46; putting the start month there is assumed, and naming it first came from the UX review on 2026-12-01.
48. **Choosing כל שנה shows one more row under the switch, the renewal month, preset to the start month.** עוד פרטים stays closed. The price-change and restart sheets show the same row, preset to the subscription's renewal month when it already has one, and otherwise to the month the change starts in (corrected 2026-12-01 during the build: presetting a yearly subscription's renewal month to the change's month would quietly move its renewal). Why: the renewal month is required (item 9), and one preset row keeps the sheet at two fields. (assumed; changed after the reviews on 2026-12-01 from "opens עוד פרטים")
49. **The name field has the focus when the sheet opens, and שמירה is disabled until there is a name and a price above zero.** The return key on the name moves to the price, and שמירה stays above the keyboard. Why: the owner types ten of these in a row, and a button under the keyboard would cost a tap each time. (assumed; the keyboard part came from the UX review on 2026-12-01)
50. **After saving, the sheet closes and home shows a short message that names what was saved, with no button in it** (replaces the offer in 4). The next subscription is added with מנוי חדש at the bottom of home. Why: the owner sees the total and the bar change after each one, and the orange button is the same one tap, under the thumb; a button inside a message at the top is far away and gone in seconds. Decided by the owner on 2026-12-01, after the UX review.
51. **Changing a price uses the same sheet with one more row:** the price, the ₪ / $ switch, the cycle switch, and "from which month", preset to this month (items 24–27). It had no sketch of its own. (assumed)

### One subscription's page

Added 2026-12-01 from the design round. The sketch is `.impeccable/mocks/decision/sub-price.html`.

52. **The page leads with the price.** From the top: the name, one quiet line with the category and "paid with", the price large, the month's bar in grey with this subscription's piece in orange, and one line with its share of the month and its next charge. Why: the page is opened to check or change what the subscription costs, so that is what it shows first. Picked by the owner on 2026-12-01 ("Price first") over a page of detail rows and a timeline. The grey of the other pieces is a mid grey, about #c5c9cf, darker than in the sketch, so the whole bar stays visible on the grey ground; decided by the owner on 2026-12-01, after the UX review.
53. **Under it, a panel headed מחיר lists every price the subscription has had, newest first, each with the month it started in, and ends with a שינוי מחיר row** that opens the sheet of item 51. Picked with item 52.
54. **Tapping a price in the list offers to remove it, as long as the subscription has more than one** (item 26). The price before it then covers its months; removing the first one lets the next one cover them. Why: a rise recorded by mistake has to be removable too, and it is usually the current price. (assumed)
55. **One quiet line under the panel says what the subscription has cost since it started.** It is the sum of its months up to this one, counted as in item 22. Came with the picked sketch.
56. **סיום המנוי is one quiet button at the bottom of the page.** It asks for the last month (item 29) before it ends anything. Why: ending is rare and can't be the accent, but it is this page's second job, so it stays in sight. Picked with item 52.
57. **The ⋯ button at the top holds עריכת פרטים and מחיקה.** עריכת פרטים changes the name, the billing day, the start month, the category, "paid with" and the note. מחיקה follows item 31. Why: both are rare, and delete stays one step further away than end. (assumed)
58. **A note shows as one line under the price block, cut short, and in full in עריכת פרטים.** (assumed)
59. **A yearly subscription's page shows its yearly price large and its monthly figure beside it; a dollar one shows its dollar price large and `≈` the ₪ amount beside it** (items 13, 17). (assumed)
60. **An ended subscription's page shows the months it ran in place of the bar and the next charge, and its bottom button reads חידוש המנוי** (item 30). (assumed)

### The spending-over-time page

Added 2026-12-01 from the design round. The sketch is `.impeccable/mocks/decision/history-rows.html`.

61. **Spending over time is one list with a row per month, newest first.** Each row has the month's name, a bar and the month's cost. Why: the whole year is in view at once, and the numbers can be compared down one column. Picked by the owner on 2026-12-01 ("A bar per month") over stepping through one month at a time and a chart of columns.
62. **A month's bar is as long as its cost against the costliest month in the list.** This month's bar is the darkest. Came with the picked sketch.
63. **A quiet line under a month's name says what made it differ from the month before:** a subscription added, one that ended (shown on the first month without it), a price that went up or down and by how much, or a new dollar rate. A month with no change has no line. With more than one change, the line names the largest and counts the rest; a long name is cut short, the count never is. Why: it answers "why did it go up" in the row itself. Came with the picked sketch; the rule for several changes is assumed.
64. **The top of the page shows this year's cost so far and the average per month.** Came with the picked sketch.
65. **Earlier years follow in the same list, each under its year and its total, back to the first subscription's first month.** Months before that, and future months, are not listed. (assumed)
66. **A month row opens nothing in the first version.** Why: the line under the month's name carries the reason, and the declined layouts were the ones that opened a month. (assumed)

### The icon

Added 2026-12-01 from the design round. The sketch is `.impeccable/mocks/decision/icon-bar.html`.

67. **The app icon is the bar: one thick rounded bar in three pieces, white to peach, on an orange ground, slightly raised.** Why: it is the app's own mark, and it is solid shapes with soft depth. Picked by the owner on 2026-12-01 ("The bar") over a membership card, a calendar leaf and a renewal arrow.

### Settled while writing the build plan

Added 2026-12-01. None of these was asked; strike by number.

68. **How an amount is written.** A subscription's own price shows agorot only when it has them (₪54.90, ₪219). Totals, monthly figures of a yearly price and amounts converted from dollars show whole shekels (clarifies 15). Why: the big numbers stay short, and a price reads as it does on the bill. (assumed)
69. **The dollar rate is asked inside the new-subscription sheet:** choosing $ while no rate is set shows a rate field under the price, and שמירה waits for it (clarifies 12). Why: one sheet, no second question on top of it. (assumed)
70. **A subscription that starts in a future month is in home's list with "מתחיל ב…" under its name, and has no piece in the bar** (clarifies 7). Why: it isn't in the total yet, and hiding it would make it look unsaved. (assumed)
71. **A subscription ended with this month as its last month leaves home at once and still counts in this month's row on the spending-over-time page** (clarifies 23, 28, 29). Until its last month has passed, this month's row can be higher than home's total, and the row says why in its quiet line: "כולל Netflix, שהסתיים". Why: the owner approved both halves in the kickoff plan (its assumptions 20 and 21), and two different figures for the same month have to be explained where they show (PRODUCT.md, "A number the owner can trust"). The quiet line came from the UX review on 2026-12-01.
72. **A yearly subscription with no billing day is placed in "by date" order at the first day of its renewal month and shows the month alone** (clarifies 9, 20). (assumed)
73. **The category list is the ready five plus every category a subscription uses, ended ones included** (clarifies 10). A typed category that no subscription uses any more drops out. Why: no separate list to manage. (assumed)
74. **A new price for a month that already has one replaces it; prices set for later months stay** (clarifies 24–26). Why: this is what makes "pick the first month" a plain replacement. (assumed)
75. **The start month can be moved in עריכת פרטים only to a month before the subscription's second price** (clarifies 57). The first price always starts in the start month, so moving one moves the other. Why: otherwise a price would start before the subscription does. (assumed)

### Settled by the reviews of the build plan

Added 2026-12-01 from the plan review and the UX review. None of these was asked; strike by number.

76. **Money is counted in whole agorot.** A dollar price is converted to whole agorot at the month's rate. A month's total is summed exactly, with a yearly price as twelfths, and rounded once when shown (clarifies 15). Why: decimal fractions drift, and a total that sits on a half-shekel must not tip either way by accident.
77. **Home counts and lists a subscription that has no end.** One with an end, even an end in a later month, is in the ended list (clarifies 28, 29). Why: "ended" is what the owner did, not what the calendar says.
78. **Restarting in a month at or before the end month reopens the same period** instead of opening a second one (clarifies 30). Why: two periods can't share a month.
79. **A subscription with no billing day shows "בלי יום חיוב" under its name on home, and its page has a "הוספת יום חיוב" button where the next charge would be** (clarifies 20). The button opens עריכת פרטים at that field.
80. **With nothing active but something ended or still to start, home shows the short line of item 45 together with the ended row, any subscription that hasn't started yet and, when there are past months to show, the way into spending over time** (extends 45). Why: the past months must stay reachable after the last subscription ends. (The condition on past months was added on 2026-12-01 to match item 90.)
81. **A month field says which months it accepts in one line under it, and an emptied field goes back to its default** (clarifies 25, 30, 75). Why: a save button that is quietly disabled is a dead end.
82. **A price that can be removed shows a small mark at its end, and the question that follows says which price will cover its months** (clarifies 54). Why: a tap with no cue is hidden, and the owner should see what the months will cost afterwards.
83. **Ordered by price, subscriptions that cost the same are ordered by name** (clarifies 40).

### Settled during the build

Added 2026-12-01 while building version 0.1.0. None of these was asked; strike by number.

84. **שמירה sits directly under the fields in every sheet, not pinned to the sheet's bottom edge as in `add-short.html`** (clarifies 46, 49). Why: a button pinned to the bottom depends on how a Home Screen app resizes under the keyboard, and right under the fields it is in view with the keyboard up.
85. **A new piece of the bar grows in over 300ms on the ease-in-out curve, and the other pieces make room on the same curve; with reduce-motion they change at once.** Why: this is a resize in place, and `charles-ux-animation` gives resizes ease-in-out where the contract said ease-out.
86. **A month field that gets a month outside its range takes the nearest allowed month, and an emptied one goes back to its default** (clarifies 81). Why: the iPhone's month wheel may not enforce the range, and a refused save would be a dead end.
87. **Category and "paid with" are typed fields that suggest the earlier entries and the ready categories as you type; the billing day is picked from 1–31 or בלי** (clarifies 8, 10, 11). Why: one field each, no separate list to manage, and the day can't be typed wrong.
88. **The app icon files are drawn from the symbol in `icon-bar.html`:** `public/favicon.svg` with the rounded corners, and `apple-touch-icon.png` (180), `icon-192.png` and `icon-512.png` rendered square with `agent-browser` on 2026-12-01 (clarifies 67). Why: iOS rounds the corners itself, and every shipping raster has to say where it came from.
89. **On home, the line under the name of a monthly subscription is its next charge day in both orders; only a monthly one with no billing day reads "בלי יום חיוב". A yearly one with no billing day shows its renewal month** (clarifies 41, 72, 79). Why: the day is the most useful line in either order, and a yearly one without a day still has a month.
90. **Both empty states of home use one line, "אין מנויים פעילים"; with history to show, a quiet row "הוצאות לאורך זמן" leads there, and the order switch is hidden** (clarifies 45, 80). Why: one sentence covers both, and a switch over an empty list does nothing.
91. **The number in home's quiet line counts every subscription in the list, those that start later included** (clarifies 42). Why: it matches the rows the owner sees under it.
92. **The ended list puts the latest end first, then by name; each row shows its last price in soft ink and a grey dot, and "כל שנה" for a yearly one** (clarifies 44). Why: the one just ended is the one most likely looked for.
93. **On a subscription's page, a note is one cut-short line at the end of the top block; a yearly price in the price list shows "בשנה" without its monthly figure; one that starts later shows "מתחיל ב…" in place of its share and has no bar** (clarifies 17, 58, 70). Why: the page's top block already gives the monthly figure, and a share of a month it isn't in would be wrong.
94. **With no billing day, the "הוספת יום חיוב" button takes the place of the next-charge text on the page, yearly ones included; the delete question of an ended subscription offers no "end" choice; a missing id shows "המנוי הזה נמחק." and stays on the page, as in תבשילים** (clarifies 31, 72, 79).
95. **The first dollar rate given in the price-change or restart sheet is saved in the same write as the change** (clarifies 69). Why: a rate without its price, or a dollar price without a rate, must never be left behind by a failed save.
96. **In the new-subscription sheet the renewal month follows the start month only until the owner picks a renewal month by hand; after that, changing the start month leaves it alone** (clarifies 9, 48). Why: a month the owner chose must not be overwritten by a later edit of another field. (cleanup review, 2026-12-01)
97. **A share of the month is shown as a whole percent, on home's bar label and on a subscription's page alike, and a share above zero never shows as 0%** (clarifies 93). Why: one rule for both screens, and "0%" for a subscription that does cost something reads as free. (cleanup review, 2026-12-01)
98. **"Starts in" reads "מתחיל ב־<month>" with the maqaf on home and on a subscription's page alike** (clarifies 93). Why: one spelling for one phrase. (cleanup review, 2026-12-01)

### Settled by the code review

Added 2026-12-01 from the review of version 0.1.0. None of these was asked; strike by number.

99. **A new dollar rate is named under a month only when it changes what that month costs, counting only the dollar subscriptions that run in both that month and the month before** (clarifies 63). The first rate, which earlier months already use, and the same rate saved again add no line. Why: a line that says "the rate changed" next to an unchanged cost, or that counts a subscription that just ended, explains nothing.
100. **Restarting at the same price still takes the renewal month picked in the sheet** (clarifies 30, 48). Why: the owner picked it on the screen, and a restart may well move the yearly renewal.
101. **Saving the same amount, currency and cycle as the price already in force in that month adds no price entry; a renewal month picked with it is still saved** (clarifies 24, 74). Why: a re-saved price would show twice in the price list and as "הוזל ב־₪0" on spending over time.
102. **A yearly subscription with no billing day stays due for its whole renewal month** (clarifies 72). Why: without a day, any day of that month may be the charge, so the row must not jump to next year in the middle of it.
103. **Ordered by date, a yearly row's monthly figure comes from the price that applies on the charge date, the same price as its amount** (clarifies 17, 18, 41). Why: one row showing a new yearly price beside the old monthly figure would contradict itself.
104. **In the price-change and restart sheets, too, a renewal month picked by hand stays when the from-month changes** (extends 96). Why: the same rule as the new-subscription sheet.
105. **A price or rate field that holds text the app can't read says so in one line under it once the owner leaves the field, naming the form with an example ("מחיר במספרים, למשל 54.90", "שער במספרים, למשל 3.7"); the line goes as soon as the text can be read. A pasted ₪ or $ sign and spaces are accepted** (clarifies 49, 69, 81). Why: a disabled שמירה with no reason is a dead end, and a price pasted from a bill often carries its sign.
106. **Letters typed while the new-subscription sheet rises become the start of the name. The name field doesn't autocorrect, capitalise, spell-check or autofill, and the other typed fields don't autofill. In הגדרות the return key on the new rate saves it** (clarifies 49). Why: brand names are not dictionary words, and the first letters must not be lost to the sheet's animation.
107. **When nothing runs, home's list is named "מנויים", not "מנויים פעילים"** (clarifies 90). Why: VoiceOver would otherwise read "active subscriptions" right after "אין מנויים פעילים".
108. **After saving a new subscription, the message appears once the sheet has finished closing, at the bottom above מנוי חדש; the bar starts growing the new piece only after the sheet's close time** (clarifies 50, 85). Why: the owner's eyes are on the button they will tap next, and a message or a growing bar behind a closing sheet is missed.
109. **The ₪ / $, cycle and order switches follow the radio-group keyboard pattern: only the chosen choice is a tab stop, and the arrow keys move and choose, left going to the next choice in the right-to-left page.** Why: they are announced as radio groups, so they must behave like one.
110. **With reduce-motion on, page and sheet transitions are off. Pill and round buttons shrink to 96% while pressed, and with reduce-motion they fade instead** (clarifies 85). Why: the press needs feedback, and reduce-motion asks for no movement.
111. **A backup that reads correctly but can't be written says "הפעולה לא הצליחה", not that the file is invalid** (clarifies 32). Why: the file is fine, and telling the owner otherwise sends them looking for another one.
112. **A name holds up to 80 characters, a category and "paid with" up to 40 and a note up to 1000; the fields stop there and a backup with longer text is refused** (clarifies 2). Why: a pasted page of text in a name breaks every row, and a backup file is outside input.
113. **Ending a yearly subscription in its renewal month treats that month's renewal as already paid, also before its billing day** (clarifies 29). Why: history is kept per month (item 22), and the renewal month is the first month of the new paid year.
114. **With no dollar rate yet, הגדרות shows only a note and has no rate field; the first rate is typed in the sheet of the first dollar subscription** (clarifies 12, 69). Why: a rate with nothing to convert has no use, and item 69 already asks for it where it's needed.
115. **A change between ₪ and $, or between monthly and yearly, reads "<name> שינה מחיר" under its month, with no up, down or amount** (clarifies 63). Why: a shekel price and a dollar price, or a month and a year, can't be subtracted into one honest figure.
116. **An ended subscription's page still offers שינוי מחיר and removing a price** (clarifies 60). Why: a typo in a past price has to stay fixable after the subscription ends.

### Adding a subscription that already ended

Added 2026-12-02 for issue #5: "a subscription I started a year ago and ended a few months ago, I want it to count".

117. **Inside עוד פרטים, right under the start month, a פעיל / הסתיים switch, preset to פעיל; הסתיים shows one more field, החודש האחרון. The עוד פרטים row reads "התחלה וסיום, יום חיוב, קטגוריה, אמצעי תשלום, הערה"** (added 2026-12-02, extends 47). "חודש התחלה וסיום, …" was cut short at 375px, and dropping "חודש" keeps the start named first. Closing עוד פרטים keeps הסתיים, as it keeps every other detail, and the message of item 120 says where the subscription went. The subscription is saved with that last month, as if it had been ended on its page (items 28, 29), so it goes straight to the ended list and counts in its past months. Why: the owner wanted to add an old subscription in one go, and the first-run sheet stays two fields (item 46). Decided by the owner on 2026-12-02.
118. **החודש האחרון is preset to last month for a monthly subscription, and for a yearly one to the month before its latest renewal up to this month, or before its first renewal when none has come since it started; never before the start month. The preset follows the start month, the cycle and the renewal month until the owner picks a last month; emptying the field brings back the preset (item 86) and counts as a pick** (added 2026-12-02, clarifies 29, 86, 96, 113). Why: the job is a subscription that already ended, and a yearly one ran to the end of the year it paid for (item 29). (assumed; from the UX review)
119. **The start month and the last month keep each other in order, whichever was picked last wins: a later start month pulls the last month up to it, and an earlier last month pulls the start month (and a renewal month not picked by hand, item 96) back to it. So החודש האחרון has no range line** (added 2026-12-02, clarifies 81, 86). Why: picking the last month before moving the start back is a natural order, and a month quietly replaced by the range would be a dead end. (assumed; from the UX review)
120. **After saving one that already ended, home's message reads "<name> נוסף למנויים שהסתיימו", and no piece grows in the bar** (added 2026-12-02, extends 50, 108). Why: the list and the bar don't change, so the message says where it went. Decided by the owner on 2026-12-02.

### Salary

Added 2026-12-01 for issue #7 ("תוסיף גם משכורת שאראה בבירור כמה אני מוציא מתוך כמה שנכנס"), decided with the owner in plan mode.

121. **The owner can save a net monthly salary in whole ₪ in הגדרות. It applies from the month it is saved; earlier months keep theirs, and months before the first salary have none. A saved salary can't be removed in this version; the owner changes it by saving a new one** (extends 14). Why: the past stays true (principle 4), and spending over time can show it later without rewriting a month; removing it was left out of issue #7's plan.
122. **With a salary this month and a running subscription, home's top block ends with "N% מהמשכורת" after the count line. N is home's headline total (16), not this month's row on spending over time (71), ÷ that salary as a whole percent by the rules of 97, with ≈ when the total has one. VoiceOver reads it as "המנויים הם N% מהמשכורת, הגדרות", naming where it leads as the line of 42 does. With no salary, home is unchanged** (extends 39, 42). Why: the owner asked to see what they spend out of what comes in; the bar stays a split of the subscriptions, the history link stays right under the bar, and the salary amount stays off a screen glanced at in public.
123. **The salary line opens הגדרות. The salary tile is the first one there and always shows its field, labelled "משכורת לחודש" until a salary is saved and "משכורת חדשה" after. The field takes whole shekels from ₪1 to ₪1,000,000 on the digits keypad, accepting thousands commas, a ₪ sign, spaces and zero agorot ("14,000.00"), and refusing a $ sign. Text it can't read or an amount out of range gets the line of 105, and the field rules of 106 apply** (extends 32, 105). Why: unlike the rate, nothing else asks for the salary, so its field can't wait for a first use; a pasted payslip amount should go in as it is, and a dollar figure saved as shekels would make the share wrong without a sign of it. (code and spec review, 2026-12-02)
124. **The backup holds the salaries, and a backup made before them restores with no salary; the backup's version stays 1. A backup whose salary isn't whole shekels between ₪1 and ₪1,000,000 is refused** (extends 32, 112). Why: an older backup must still restore, an older app reading a new backup only skips the salary, and a backup file is outside input.

