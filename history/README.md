# Ascend version history

Every design update, app build and bug fix, oldest first, with the schematic, spec and code exactly as they were at that point. New versions are added at the bottom as they land.

## How versions are named

Each version is called **Ascend `<number>` · `<Name>`**, for example *Ascend 0.5.1 · S24 Fit*.

- **Major update** (new screens, new features, a redesign): the middle number goes up and the last resets. 0.5 → 0.6.
- **Bug fix or small change**: the last number goes up. 0.5 → 0.5.1 → 0.5.2.
- **1.0** is kept for the first version you call finished.
- The **Name** is two or three words saying what that version is about, so you can find it without opening anything.
- Each version is tagged **Design** (schematic only), **App** (a new installable build) or **Fix**.

Schematic boards keep their own short names (v1 to v5 and on), and each Ascend version says which schematic it matches.

## What is kept for every version

| Kept | Where |
| --- | --- |
| Clickable schematic | A frozen board on the [interactive schematic](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY). Press Play on it to tap through that version. |
| Schematic source | [`schematics/`](schematics/), one file per version |
| Spec at that time | [`spec/`](spec/) |
| App code | A GitHub release whose tag points at the exact commit |
| Android APK | Attached to that GitHub release, from 0.5.2 on |

## Versions

| Version | Type | Date | What changed | Clickable schematic | Code and APK |
| --- | --- | --- | --- | --- | --- |
| **0.1 · First Sketch** | Design | 7 Dec 2026 | Light theme, routines as timed checklists, mode toggle | [v1](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-History-1-first-sketch) · [source](schematics/v1-first-sketch.dc.html) | None (design only) |
| **0.2 · Dark Arena** | Design | 7 Dec 2026 | Dark game style from the reference image, big avatar panel, bottom tab bar, RPG stat bars, 30-day mirrored graph | [v2](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-History-2-dark-tab-bar) · [source](schematics/v2-dark-tab-bar.dc.html) | None (design only) |
| **0.3 · No Tabs** | Design | 7 Dec 2026 | Tab bar removed, single home screen, gear bottom-right, + to add routines | [v3](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-History-3-gear-add-routine) · [source](schematics/v3-gear-add-routine.dc.html) | None (design only) |
| **0.4 · Calendar Anchor** | Design | 7 Dec 2026 | Month calendar pinned at the bottom with the gear beside it | [v4](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-History-4-calendar-footer) · [source](schematics/v4-calendar-footer.dc.html) | None (design only) |
| **0.5 · First Install** | App | 7 Dec 2026 | First real Android app (build 2), built from the 7 Dec design: big avatar header, stats box, routine cards, pinned calendar, settings top-right with pictures and 12 themes, year view, focus timer, data kept on the phone. Spec: [at 0.5](spec/spec-at-0.5-first-install.md) | [v4.1](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-History-4b-first-app-build) · [source](schematics/v4.1-first-app-build.dc.html) | [Release](https://github.com/akhyarahmed2020-ui/ascend-/releases/tag/ascend-0.5-first-install) · APK not kept (see note) |
| **0.5.1 · S24 Fit** | Fix | 7 Dec 2026 | Home screen fits the real S24 height. Night card no longer hidden, titles not cut, calendar always 16 per row, streak text no longer overlaps, empty graph shows faint bars (build 3) | [v4.1](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-History-4b-first-app-build) (no design change) | [Release](https://github.com/akhyarahmed2020-ui/ascend-/releases/tag/ascend-0.5.1-s24-fit) · APK not kept (see note) |
| **0.5.2 · Safe Reset** | Fix | 8 Dec 2026 | Big reset button replaced by a small "Advanced · reset all progress…" link at the bottom of Settings that only works after typing RESET (build 4). Spec: [at 0.5.2](spec/spec-at-0.5.2-safe-reset.md) | [v5](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-History-5-hero-header-themes) · [source](schematics/v5-hero-header-themes.dc.html) | [Release + APK](https://github.com/akhyarahmed2020-ui/ascend-/releases/tag/ascend-0.5.2-safe-reset) |

The live, still-changing design is always the [Main board](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-Main). Ideas planned for later sit on the [Future updates board](https://claude.ai/artifact/84t5KsAnHvBRxnp5teYvWY#artboard-Future).

### Notes

- The APKs for 0.5 and 0.5.1 were replaced on the preview download page by later builds before this history existed, so only their code is kept. The code at those tags can rebuild them.
- Schematic v5 was saved as its own board on 14 Dec, but its design already matched the app at 0.5.2 (8 Dec), so 0.5.2 links to it.
- The schematic source files use the design canvas format and only render properly on the interactive schematic, not when opened straight in a browser.

## Adding a new version

1. Pick the number and a short name using the rules above.
2. Freeze the schematic: copy the Main board to a new `History-<n>-<name>` board and save its source in `schematics/`.
3. If the spec changed, export it to `spec/spec-at-<version>-<name>.md`.
4. For an app build, create a GitHub release tagged `ascend-<version>-<name>` on the exact commit and attach the APK as `Ascend-<version>-<name>.apk`.
5. Add a row to the table above.
