# The prototype: one main tradition, shorter pages

28 December 2026. **A try-out, not part of the live app. Don't merge the branch `prototype-six-testers` until Po has tried it and said yes.** Everything new stands behind `isNew()` (`src/proto/proto.ts`), which is only ever true in a build made with `VITE_PROTO=1`. An ordinary build is today's app.

## Where it came from

- Po, 28 December: "Is it possible to make Holy Moo look more friendly and easier to use? I want you to build a prototype for me to try and test first."
- One real user told Po that choosing too many arts at once is confusing.
- Six AI testers, each playing a different Thai woman, used the app of `f18ccde` for several made-up days. They are not real users.

Po's rule from an earlier redesign holds here: same look, every feature kept, only the layout gets simpler.

## What it changes

- **One main tradition answers first** on every page (`src/proto/main.ts`). The others stand under the answer in "What the others say" (`Others.tsx`). No limit on how many can be chosen.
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

- **Home's wedding tile** opened the whole of Good days, which covers far more than weddings. It is now a wide button, "Find a good day for anything" (`src/proto/day/AllGoodDays.tsx`), and nothing in Good days was cut. Weddings are there and among the questions on `#ask`.
- **`#ask` looked too small.** It now opens on seven questions, each with today's outlook from the main tradition and its smaller questions, 26 in all, with a search over them (`src/proto/ask/QuestionCards.tsx`, `questions.ts`).
- **The hours of the day** are open on Home again, as in today's app, above the good hours (`MyDay.tsx`). The first prototype had them in "More about today".
- **The computer version from a phone:** the Computer button on the prototype's bar shows the page as it looks on a 1280-pixel screen (`src/proto/PcView.tsx`). It is only for trying the prototype.

## Waiting for Po

1. One main tradition on the first screen, in place of the tick list Po chose on 25 December.
2. Red days: with Thai chosen, 174 to 212 days of 2027 are red. For one tester 126 of 182 are red only because the books say to avoid ceremonies. Mark those "no ceremonies" instead?
3. "Very good" from one tradition alone: traditions with nothing to say are left out of the sum (Po, 16 December). Ask for two?

Neither 2 nor 3 is changed here.

## Faults found in today's app, still to fix

- Today: the headline's day starts at midnight, and "leaving home" at 06:00 (`arts/thai/goodDays.ts`, `pages/today/SetOut.tsx`).
- With arts combined, the Thai headline can sit over the combined rows (`pages/today/daily.ts`).
- "Trust Burmese most" turns its own "good" into "very good" (`core/agree/engine.ts`: a settled split uses the cut for averages).
- A month is described as "an ordinary day" (`core/agree/words.ts` and `.th.ts`).
- The privacy note says "on your phone" on a computer (`people/privacyNote.ts`).
- "เรื่องเรื่อง" in two lines (`arts/flyingstars/matchWords.th.ts`).
- The colour table's warning misses shades shared by two colours (`arts/thai/lucky.ts`).
- Faults put right only behind `isNew()` still stand in today's version: the lucky colour from the birth day, the forgotten search, "Add a person" opening one's own form, the balcony direction nobody gave, New Year missing from the Thai festivals.

## Building it

- To try it here: `VITE_PROTO=1 npm run dev`.
- For a page that takes few files: `VITE_PROTO=1 npx vite build --config vite.proto.config.ts --outDir <folder>`.

## Checked, and not checked

Every line of today's text was looked for in the new version (phone in Thai, computer in English); what is gone is reworded headings and the repeated "Ask AI" buttons. About 3,500 presses at two widths and in both languages gave no error. Nothing was tried on a real phone, by a real user or by an astrologer. The search on Good days is kept under `bazi.goodDaysSearch.v1`, which isn't in `src/core/store/keys.ts` yet.
