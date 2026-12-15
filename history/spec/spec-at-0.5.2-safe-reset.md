# Gamified Life App: Master Feature Spec

Dec 7, 2026 · @Akhyar Ahmed

## Vision

The app turns everyday life, especially the boring parts, into a game Akhyar actually enjoys playing. Success means routine tasks feel more fun and get done more often.

**Core purpose:** give structure to an ADHD mind by gamifying the day (agreed 7 Dec 2026).

**Design principle:** if it's not seen, it doesn't exist. Progress and streaks always stay visible on the home dashboard (agreed 7 Dec 2026).

**Platform:** phone app only, for both iPhone and Android (agreed 7 Dec 2026). No web or desktop version is planned.

This doc lists only what Akhyar has agreed to. Ideas still under discussion live in the features, UI and inspiration threads until agreed.

## Core features

Four features are agreed: a one-screen home dashboard, a day split into three routines, routines as timed checklists, and task categories with a balance graph. More land here as Akhyar confirms them in the features thread.

| Feature | What it does | Agreed on |
| --- | --- | --- |
| Task categories and balance graph | Each task gets a category when it is set up. Starter categories are Social, Personal discipline, Work and Family, and the user can add more later. Completed and undone tasks per category over the last 30 days show as a graph on the home dashboard, so gaps are easy to spot. Open: chart type (a compact radar chart is proposed). | 7 Dec 2026 |
| Timed checklists | Each routine is a checklist with a master routine timer that runs for the whole routine (for example 5 morning tasks in 30 minutes). Task timers are optional: tapping a task to focus on it opens a focus timer pop-up over a blurred background. | 7 Dec 2026 |
| Three daily routines | The day is divided into Morning, Day and Night routines. Completing each one is visually rewarding. What goes in each routine is not defined yet. | 7 Dec 2026 |
| One-screen home | The home dashboard fits on one phone screen with no scrolling and holds everything needed day to day. Anything else is one or more taps away. | 7 Dec 2026 |

## UI and screens

Five UI decisions are agreed: a dark visual style taken from a reference dashboard, how routines appear on the home dashboard, RPG-style category stats, the 30-day graph, and a colour setting. The app has one home screen; Settings opens from a settings icon.

| Screen or element | Agreed design | Agreed on |
| --- | --- | --- |
| 30-day graph | Mirrored bars, one per day: orange above the line for completed tasks, purple below for skipped. Each bar shows a 7-day rolling average so the shape looks gradual. Tapping a bar highlights it and shows that day's exact numbers. | 7 Dec 2026 |
| Visual style | Colours, toggles and graph design come from Akhyar's dark dashboard reference image. Near-black background (about #0E0E10), charcoal cards (about #1A1A1E), hot orange accent (about #FF4F1F), lavender purple second accent (about #8E7CF8), white and grey text, gradient glow on featured cards. Controls: underline tabs, dark dropdown pills, small % badges. Graphs: mirrored orange and purple bars with grey ghost bars and a highlighted selected column, fading bars, orange vs grey line chart. Open: how each element maps onto our screens. | 7 Dec 2026 |
| RPG category stats | Above the 30-day graph, each category shows under its plain name (Social, Personal discipline, Work, Family) as an RPG character stat bar, drawn as a fading bar, with a 0 to 100 score: the share of that category's tasks completed in the last 30 days. The weakest stat flashes or is flagged. | 7 Dec 2026 |
| Routines on the dashboard | The three routines are stacked one below the other. Each shows its task progress (for example 2 of 5 done). Fully done is the goal, so a completed routine card glows orange as a gradient rising from the bottom. Other completion states get their own glow colours, which Akhyar can change in Settings. Tapping a routine opens its detail screen with sub-tasks, the timer and other routine features. | 7 Dec 2026 |

**Colour setting** (agreed 7 Dec 2026): Akhyar chooses the glow colour for each routine state in Settings. Defaults follow the reference palette: not started has no glow, in progress glows purple rising with progress, fully done glows orange, and time ran out is dim grey. Akhyar can also choose the two accent colours (defaults: orange and purple).

**Dashboard layout** (agreed 7 Dec 2026): the character stats, the 30-day graph and the streak sit together in one big box at the very top of the dashboard, in that order. The three routine cards are stacked below it.

**Routine header picture** (agreed 7 Dec 2026): each routine screen has a header picture Akhyar picks from the phone gallery, one per routine (for example a sunrise for Morning). It sits at the top, fades into the dark background, and the content cards overlap its bottom edge. Everything below stays as agreed.

**Dashboard header and profile** (agreed 7 Dec 2026): the main dashboard also has a header picture Akhyar chooses, fading into the dark like the routine screens. Instead of a "Home" title, the header shows Akhyar's profile: profile photo and name, both editable, with the photo uploaded from the gallery.

**State avatar** (agreed 7 Dec 2026): a character avatar in the dashboard header shows the state of today's progress at a glance: not started, in progress, all routines done, or time ran out. Akhyar uploads an image for each of the 4 states in Settings. The avatar takes the profile photo spot, shown big like a game character panel; the name stays editable. Each day the avatar starts weak, and the daily goal is to make it the strongest by completing every task: it grows and glows brighter as tasks get done.

**Navigation** (agreed 7 Dec 2026): the app has a single home screen and no bottom tab bar. A translucent settings button in the top right corner, over the header picture, opens Settings. Settings holds the name, adding and removing every picture (dashboard header, routine headers, avatar images), 12 theme presets (Ember, Ocean, Gold, Toxic, Crimson, Neon, Frost, Forest, Sunset, Royal, Lava, Mint) and all colour settings. In the header, the avatar, name and power bar sit aligned on one line.

**Month and year view** (agreed 7 Dec 2026): a grid of rounded squares for the current month, titled with the month's name, is pinned to the bottom of the dashboard at full width and never moves. The three routine cards stretch to fill the space down to it. Each day's square is coloured by the character's level at the end of that day, on the same weak-to-strongest scale as the avatar, so strong and weak days are visible at a glance. Tapping it opens a full-screen year view holding only the 12 months, stacked vertically from January to December and each styled like the dashboard month grid, plus the level legend, with year navigation from 10 years back to 10 years forward of the current year. The three routines are fixed; there is no add-routine option.

**Reset all progress** (agreed 9 Dec 2026): resetting is tucked away at the very bottom of Settings as a small "Advanced · reset all progress" text link, never a big button. Tapping it shows what will be erased (tasks, streaks, stats, calendar days; pictures, themes and settings stay) and only works after typing RESET to confirm.

## Inspiration adopted

No borrowed ideas are agreed yet.

| Idea | From which app | How we use it | Agreed on |
| --- | --- | --- | --- |
| None yet |  |  |  |

## Interactive schematic

The [clickable schematic](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY) is a prototype sized to a Samsung Galaxy S24 Ultra screen (412 x 915 dp, portrait) that mirrors this doc. Press Play on it to tap between screens.

Home, the routine detail screen, the focus timer and the colour setting on Profile all work; Quests and Rewards are still placeholders. Task names, scores and graph data are samples. Each agreed feature or UI decision is added to the schematic at the same time it is added here.

## Future updates (not in v1)

These are agreed ideas for after the first version. They stay off the v1 screens and appear on a separate Future updates board in the schematic.

| Idea | What it does | Open questions |
| --- | --- | --- |
| End the day with a button | The day does not end at midnight. If Akhyar stays up until 3 AM and does the night routine then, it still counts for that day. Pressing End day closes the day: it locks in the avatar's final level, colours that day's calendar square and starts a fresh day. | What happens if End day is never pressed, for example an automatic end at a set hour. |
| Typing never hidden by the keyboard | When editing a task name or any other text, the edit box rises with the keyboard and sits directly on top of it, with a live preview of the task above, so the text being typed is always visible. | None yet. |
| Saved look presets | Akhyar can save the current look (header picture, accent colours and other style settings) as a preset and switch back and forth between saved presets. Maximum 3 presets. | None yet. |

## Changelog

| Date | Change |
| --- | --- |
| 7 Dec 2026 | Spec and skeleton schematic created. Agreed: phone app only, iPhone and Android; one-screen home dashboard; ADHD structure purpose; morning, day and night routines; timed checklists with a master routine timer and optional task focus timers; task categories with a 30-day balance graph on the dashboard; visible progress and streaks principle; routines stacked on the dashboard showing task progress, with completed routines standing out; RPG stat bars per category with the weakest flagged; dark visual style from the reference image; 30-day mirrored bar graph with 7-day rolling average and tap for exact numbers; stat bars keep plain category names and fade into the dark; completed routine glows orange from the bottom; colour setting for routine state glows and accents; stats, graph and streak in one top box above the routines; gallery header picture per routine screen; dashboard header picture with editable profile photo and name; 4-state avatar driven by today's progress, shown big, starting weak each day and growing to strongest; single home screen with settings icon, no tab bar; pinned month grid of end-of-day levels with a 12-month year view; add-routine option removed; settings button moved to the top right and holds pictures and themes; full-width month grid; taller routine cards; full-screen year view with 10 years back and forward |
