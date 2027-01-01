# What to see, customs and who is told of what

## What it does

One choice for the whole app: everything, traditions, single arts, or any mix (`src/shared/lens/lens.ts`, saved under `bazi.lens.v1`). Every page shows only what the choice holds. Beside it stand the customs of peoples (`bazi.customs.v1`), which change festivals, charms, signs and places but no reading.

## The choice

- Values: `all`, `world`, `culture:thai`, `art:bazi`, or a mix in the order ticked, `mix:thai+western+art.bazi`. `toggled(lens, tap)` works out a tap, `lensOf(arts)` gives a set of arts its simplest name, `lensArts` its arts. `family:…`, `group:…` and `mix:thai-chinese` are only read from old saves.
- **`all` is the first nine arts, for good; `world` is every art.** Both are called "Everything" (Po, 23 December 2026), and the button saves `world`. Use `isWide(lens)`, never `lens === 'all'`. Any choice that holds the first nine goes by that name (`holdsFirstNine`).
**What a chosen culture holds** (`artsIn` in `lens.ts`): for the first six cultures, their arts among the first nine, for good. A later art stands beside its culture: `mix:japanese+art.sukuyo`, so a new art never joins somebody who didn't ask for it. A culture that comes later holds all its arts. A tap on a culture in the panel ticks its later arts too, where the person can see them.
- **Combine the arts** is off at first and shows only when the choice holds more than one art. Off: each art answers by itself (`EachOnItsOwn`), and Home and Today give no single verdict. On: see `combine.md`.
- **First launch.** After the birth date, the welcome screen asks for one main tradition (`src/pages/welcome/ChooseMain.tsx`); Thai stands first for Thai readers. "Pick several" is a link to the list with ticks, as before. Somebody who has chosen before isn't asked. `LensWelcome`, the card above the pages, is for English readers who were here before that step, or whose people came from a file without a choice.
- A new choice opens the page afresh (`main` is keyed by language and choice), except on Settings, where the person is still ticking (`mainKey` in `App.tsx`).
- Drawn to a string with no browser, the choice is Everything, combined. Tests set it with `choose(…)` from `src/testing/page.tsx`.
- Numerology belongs to Western, and Readings also shows it for Thai (`CULTURE_EXTRA`), because it reads the Thai way too.
- Cache by `lens.arts`, not by `lens.lens`: the arts can change while the choice doesn't.

**The panel** is `LensPanel.tsx`. `REGIONS` in `src/systems/regions.ts` gives the folds; a region is never saved, it only ticks its cultures. The Short readings row is a plain link to `#short`.

**The card for a new art:** `NewArtCard.tsx` on Home, with the answers in `newArts.ts` under the key `bazi.newArts.v1` (`{"<art>": "added" | "left"}`). There is no list to keep: every art after `FIRST_NINE` in `ORDER.culture` gets a card until it is answered. Its text comes from the art's own `name` and the first three lines of `goodAt` in `systems.ts` and `systems.th.ts`, so write those three lines for someone who has never heard of the art. It waits for the first-launch question. Someone on `world` sees "Keep it" and "Leave it out". Ticking every art by hand never saves `world`; only the Everything button does.
- When no chosen art does what a page is for, the page shows `NoSlot.tsx` ("… doesn't compare two people").

## The main tradition

One of the chosen traditions answers first on every page; the others stand under it (`src/shared/main/`). A real user told Po that choosing too many arts at once is confusing. There is no limit on how many can be chosen, because even three disagree with each other on more than half of days.

- `mainCulture(lens, lang)` in `main.ts` is the only place that decides which: the one picked (`bazi.main.v1`), else what the person had before, in this order: the art Home showed, the tradition they follow, Thai for a Thai reader, the first ticked. So somebody who used the app before December 2026 loses no choice and need not pick. `MainNow.tsx` tells them once on Home.
- `useMain().artOf(names)` is the main tradition's art among those a page has, or null when it has none there. Then a sibling art or the first of the others leads, and the page names it.
- **`Others.tsx`** is "What the others say": how many agree, who says the opposite in the open, and each one's own words in the fold. "Keep them open" is in What to see.
- With **Combine the arts** on, one combined answer leads and nothing here changes it. The main tradition never changes a grade or a sum.
- `PageTabs.tsx` (tabs inside a page; `askTab` opens one from elsewhere) and `ShortList.tsx` (a long list that starts short) are for any page.
- One question, one answer: `src/shared/lens/oneAnswer.test.tsx` holds the pages to it.

## Customs

**Customs that come with a tradition** (Po, 23 December 2026: "you cannot remove it off"). All rules are in `lens.ts`; pages must not compare `getFollowed()` or `lensCultures()` with an entry's peoples themselves.
- `broughtBy(people, lens)`: the chosen culture that brings a people, or null when it is free. It comes from `GROUPS` and `ORIGINS`, so a culture added later is locked by itself. The Javanese and Balinese come with Java and Bali, as in `toldWith`. The Irish, Greeks and others under Western stay free.
- `isMine(people)`: brought or followed. `isOwn(entry)`: whether an entry belongs in the list and not in the fold. A choice with Western brings Irish entries into look-up lists as before; Everything doesn't.
- `sortWorld` with no filter: the person's own first, then the page's others. With everything chosen: followed peoples first, the page's list as it was, then entries of the later cultures (Burmese, Tibetan, Java and Bali). `useSplit` does the same for pages without a filter,and serves the birth pages and Short readings.
- Storage is untouched: `bazi.customs.v1` holds only what was ticked by hand. A tick under a lock stays, "Untick all" keeps it, and it shows again when the art goes. The bar counts only ticks that can come off.
- `LockedRow` in `CustomsOnly.tsx`: `aria-disabled`, the reason by `aria-describedby`, and a `role="status"` line after a tap. Playwright needs `click({ force: true })` on it.
- `shownOrigins()` is the choice's cultures plus the followed peoples: ask it for customs, and `lensCultures` or `lensArts` for readings.

**A page's filter.** `useCultureFilter(options)` starts on the choice and starts again when the choice changes. Its value is one culture, `'mine'` or null. Test entries with `inFilter(shownWith(entry))`, never with `origins` alone. `LensNote` is the line with "Show all", or "nothing here from this tradition yet".

## Peoples

`ORIGINS` in `regions.ts` is the one list, in the order pages list them, the first six first. `originsIn(...)` gives a page's filter its choices from its data. Charms and festivals hold `origins: [...]`; a sign's reading, a home tip and a dream reading keep `tradition`, any `OriginId`; a place may say `origins`, and must if it belongs to a people beyond the first six. `withCultures` (on the people, or on one charm or festival) says which cultures' lists show it too. Use `shownWith(entry)` with `inFilter`, never `origins` alone. Words files take names from `ORIGIN_NAMES`.
- A missing people is one id and one line in `regions.ts`, beside its region's others. One without an entry shows nowhere. Check the Thai name before first use: no reader of each language has checked them.
**Who is told of a festival** (Today, Home, the Calendar, reminders): `toldWith` in `regions.ts`. A festival of a new people comes only to someone who follows that people or has ticked it as a culture. `withCultures: ['western']` puts it in the look-up list, never in a notice, so nobody on Western or Everything gets new ones. A culture beyond the first six named in `withCultures` does count. The world file is fetched for these only when `needsWorld(shownOrigins())`; code of your own that calls `holyDaysOn` or `planNotices` must `await loadToldFestivals(...)` first.

## How a list is sorted

The person's own come first, then the page's others. The rest of the world is one closed line at the end (`WorldFold`), a row for each region. A search looks through it too, and opens it when nothing else matches. World files load after the page has drawn. How to add an entry: `sections.md`.

## Limits

About 105 peoples are in the list, and their Thai names were written from research and general knowledge.
