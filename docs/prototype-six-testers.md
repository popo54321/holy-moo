# One main tradition, shorter pages: how it came about

A try-out of 28 and 29 December 2026, now the live app. Po, 29 December: "Holy moo approve. Fix now". How each part works stands in `docs/handover/`; this file keeps where it came from, what was measured, and what is still open.

## Where it came from

- Po, 28 December: "Is it possible to make Holy Moo look more friendly and easier to use? I want you to build a prototype for me to try and test first."
- One real user told Po that choosing too many arts at once is confusing.
- Six AI testers, each playing a different Thai woman (Nok, Mei, Ploy, Anong, Somsri and a sixth), used the app of `f18ccde` for several made-up days. They are not real users, so the one real comment counts for more.

Po's rule from an earlier redesign held here: same look, every feature kept, only the layout gets simpler.

## What changed

- **One main tradition answers first** on every page. The others stand under the answer in "What the others say". No limit on how many can be chosen.
- **Home and Today are one page** with two tabs. `#home` and `#today` both work.
- **The day's own colour** on the front. Birth-day colours are one fold down.
- **First screen:** pick one main tradition. Ticking several is a link away. Wednesday births are asked about day or night.
- **Good days** starts with "What are you planning?", has who, when and which hours in the open, shows days to avoid, and remembers the search.
- **A new page, `#ask`:** one question answered from the parts the app already has.
- **List pages** start with a search and a short list. More is in five groups with a search.
- **Ask AI:** one button at the foot of each page, with nothing personal ticked.

Page heights, in phone screens (390 × 844, Thai, three traditions, everything folded): Home 6.1 to 3.0, Readings 6.9 to 1.7, Places to pray 33.2 to 2.7, Dreams 31.2 to 2.7, Signs 18.5 to 2.8, Festivals 14.5 to 3.0, Learn 13.7 to 2.4, Lucky home 11.2 to 2.7. Year ahead, Calendar, Compatibility and Settings are a little longer, as advice came into the open.

## Po's notes after trying it on a phone, 29 December

Po liked the rest. Two parts changed, and one was added:

- **Home's wedding tile** opened the whole of Good days, which covers far more than weddings. It became a wide button, "Find a good day for anything", and nothing in Good days was cut.
- **`#ask` looked too small.** It now opens on seven questions, each with today's outlook and its smaller questions, 26 in all, with a search over them.
- **The hours of the day** are open on Home, above the good hours.

## Found while building it into the live app

Tests that asked two pages the same thing found places where they disagreed. All are put right:

- `#ask` counted only daytime hours and Good days the whole day, so they could name different best days.
- `#ask` and Compatibility could give two people different verdicts.
- Life at a glance opened another art's answer than the one its bars came from.
- With Western or Korean as the main tradition, months and subjects could come from an art the page didn't name.
- A main tradition brought in by a people file counted only after the app was opened again.

## Still open, for Po

1. **Red days:** with Thai chosen, 174 to 212 days of 2027 are red. For one tester 126 of 182 are red only because the books say to avoid ceremonies. Mark those "no ceremonies" instead?
2. **"Very good" from one tradition alone:** traditions with nothing to say are left out of the sum (Po, 16 December). Ask for two?
3. **Advice by stage of life** (a shop owner, somebody retired): the testers' idea. Po asked what it means and hasn't chosen.

## Faults the testers found, still to fix

- Today: the headline's day starts at midnight, and "leaving home" at 06:00 (`src/arts/thai/goodDays.ts`, `src/pages/today/SetOut.tsx`).
- With arts combined, the Thai headline can sit over the combined rows (`src/pages/today/daily.ts`).
- "Trust Burmese most" turns its own "good" into "very good" (`src/core/agree/engine.ts`: a settled split uses the cut for averages).
- The colour table's warning misses shades shared by two colours (`src/arts/thai/lucky.ts`).

## Not checked

A real phone, real users, and an astrologer.
