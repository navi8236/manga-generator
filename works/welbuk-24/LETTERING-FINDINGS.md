# Lettering findings: why the first Welbuk book's balloons looked right and welbuk-24's didn't

Written 2026-12-02 for this book and the next one. Compared:
- **First book:** `works/auto-6294ee8a2094`, panels mode, quality mode.
- **welbuk-24:** `works/welbuk-24`, page mode, economy mode.

Trial: page 9 re-lettered with the v2 rules below.
- Before and after: `workflow/lettering-trial/page-09-before-after.png`
- Rebuild the trial:
  ```bash
  OUT=trial.json node works/welbuk-24/tools/build-script.mjs
  ```
  ```bash
  node works/welbuk-24/tools/letter-trial.mjs trial.json 09 out.png
  ```

## What the first book did right

| | First book | welbuk-24 (v1) |
|---|---|---|
| Line breaks | Hand-broken short lines, about 17 characters per line (median) | Auto-wrapped wide; 56 of 117 balloons were a single line (median 35 characters) |
| Text size and padding | 26, normal padding | 20–22, `compact` padding |
| Balloon shape | 3–4 lines tall, so the corners (radius up to 34 px) read as a round balloon | About 46 px tall and 400+ px wide, so a flat pill |
| Space for text | Planned before drawing: storyboard, then panel art generated per panel with room left | Full pages drawn first, text fitted into whatever was left |
| Placement | Set per balloon, re-measured on the real art | Automatic search over the finished art |
| Checks | Lettering and reading-order reviews, faces re-measured after the art | Script warnings only (economy mode) |

## What we missed (root causes, most important first)

1. **The art left no room for text.** The prompt said to keep the top quarter of every panel
   empty. In the generated full pages, heads, screens and props still reach to within about
   70 px of the panel top. A round 2–3 line balloon at size 26 needs about 110–140 px. Allowing
   balloons to cover 30% of drawn detail, 33 of 117 lines still had no clean spot.
2. **The v1 placement hid this by shrinking and covering:**
   - It tried the widest wrap first (520 px), which produced the long pills.
   - It allowed text sizes down to 20 with compact padding.
   - If no clean spot existed, it raised the allowed coverage step by step up to 100%. It only
     printed `COVERS DETAIL` and placed the balloon anyway.
3. **Only measured faces were protected.** Backs of heads, hair, hands and screens that weren't
   listed could be covered.
4. **Tails had no distance rule.** Balloons could sit far from the speaker. The tail, capped at
   160 px, then cut diagonally across the art.
5. **Engine options added for the brand made balloons cramped.** These are in `src/lettering.mjs`
   (commits 6962a99, d8b0e19, 1700d9d) and are all opt-in:
   - `compact` padding.
   - `fontSize` 20–22.
   - A caption accent bar drawn at x+8 to x+13 while compact text started at x+13, so text
     touched the bar. **This was a bug and is now fixed:** captions with the bar start their
     text 7 px further in.
   - The Inter font is **not** a cause. The width table slightly over-estimates Inter, so text
     doesn't overflow.
6. **Reviews were skipped.** The repository's lettering and reading-order reviews would have
   flagged covered art, but economy mode skipped them.
7. **The lettering source and its output drifted apart.** `tools/build-script.mjs` would not run
   after the "LET'S TALK" wording change (an unescaped apostrophe). `workflow.json` had been
   edited without rebuilding from the script. Always rerun the generator after a wording change.

## Rules for the next book (v2)

### Before drawing (this matters most)
- **Plan the text space in the storyboard first.** Write the balloon text, rough its size at 26
  in short lines, and mark where it goes. Then draw art that leaves that area as plain wall,
  ceiling or sky.
- Prefer **panels mode** (one image per panel, as in the first book). Pass the layout and
  storyboard reference to each panel, so the empty area is part of the composition. Full-page
  generation doesn't reliably keep the empty band.
- If a full page is generated anyway, **check headroom before accepting it**. Every panel needs
  a calm area about 140 px tall × 250 px wide at the top or a side, per speech line. Regenerate,
  or re-cut, any page that fails. This is cheaper than fighting it at lettering time.
- Keep dialogue short: about 6–12 words per balloon, at most 2 balloons per panel. Split long
  lines across panels.

### Lettering
- Text size 26 (24 only as a fallback). Normal padding. Don't use `compact` for speech.
- Break lines short: 14–20 characters per line, 2–4 lines. Try narrow wraps first. This is what
  makes balloons round.
- Captions and narration may be wider rectangles (260–540 px).
- Keep balloons at least 14 px from panel borders and 12 px from faces and other balloons.
- Put each balloon close to its speaker: at most 150 px from the balloon edge to the mouth.
  Tails must not cross a face or another balloon.
- **Never place text over art as a silent fallback.** Report every line without a clean spot,
  then fix it with an override, a shorter line or a better panel. Covering plain background
  is fine. Covering faces, hands, or screen content isn't.
- Protect every visible head (including the back of a head), hand and screen, not just the
  speakers.
- Look at every page at full size and at phone size before accepting it. Run the lettering and
  reading-order reviews (quality mode).

## Status of welbuk-24
- **Re-lettered with v2 on 2026-12-09.** All 24 story pages were rebuilt with `tools/build-script.mjs`
  and pass the repository's `plan` check (faces, reading order). The PDF, reader and pages in
  `deliverables/` were regenerated.
- How each of the 117 text items was placed:
  - 81 by the automatic search: size 26/24, narrow wraps, at most 40% background detail, tails
    250 px or shorter.
  - 17 fixed in `tools/overrides-v2.json`, including line breaks and size, after looking at the
    page:
    - placed by hand: 02-1, 02-3, 03-2 and 15-3;
    - corner positions confirmed on inspection: 02-2, 04-2, 04-3, 07-4, 09-3, 10-3, 11-3, 18-1 and
      22-1.
  - 6 by the least-cover fallback, which keeps clear of faces and is logged as `FALLBACK`:
    01-2, 04-4, 05-3, 12-4, 14-3, 18-4.
  - 13 in the four typeset label panels 19-3, 24-2, 24-3 and 24-4, which keep their v1 layout
    (`tools/keep-v1-panels.json`).
- The page art was **not regenerated**. All 25 pages were re-accepted with the same image (hash
  unchanged), because the acceptance fingerprint includes the lettering layout.
- Known compromises, all caused by the art leaving no free area:
  - 01-2: tall narrow balloon down the left edge.
  - 05-3: two lines at size 20.
  - 09-3: the balloon sits on the screen's header bar.
- The repository's independent lettering and reading-order reviews have still not been run on
  this work.
