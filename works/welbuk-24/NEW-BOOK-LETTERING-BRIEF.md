# Brief for the new book: speech balloons and text space

Hand this file to the thread making the new manga. It is self-contained. It sums up what went
right in the first Welbuk book (`works/auto-6294ee8a2094`) and what went wrong in welbuk-24
(`works/welbuk-24`), and turns both into rules and checks.

---

## 1. The problem we had

The first Welbuk book had well-spaced, round speech balloons that never covered the artwork. The
24-page welbuk-24 book had flat, wide "pill" balloons with small text. Many sat on faces, heads,
hands or screens, with long tails cutting across the art.

Proof: `works/welbuk-24/workflow/lettering-trial/page-09-before-after.png` shows the current
page next to page 9 re-lettered with the rules below.

## 2. Root causes, most important first

1. **The art left no room for text.**
   - Full pages were generated first, with the instruction "keep the top quarter of every panel
     empty". The model ignored it: heads, screens and props reach to within about 70 px of the
     panel top.
   - A round 2–3 line balloon at text size 26 needs about 110–140 px of height and 200–300 px of
     width.
   - On the welbuk-24 art, 33 of 117 lines have no clean spot even when 30% coverage of drawn
     detail is allowed.
2. **The automatic placement hid the problem instead of reporting it.** It:
   - tried the widest wrap first (up to 520 px), which gave one-line pills;
   - shrank the text to 20–22 with "compact" padding;
   - when nothing fit, raised the allowed art coverage step by step up to 100%, only printing a
     warning.
3. **Only measured speaker faces were protected.** Backs of heads, hair, hands and screen content
   could be covered.
4. **There was no rule keeping a balloon near its speaker,** so tails ran up to 160 px across the
   art.
5. **The quality reviews were skipped.** The lettering and reading-order reviews were not run in
   economy mode. They would have caught the problem.
6. **Smaller issues:**
   - The caption text touched the pink brand bar. Now fixed in `src/lettering.mjs`.
   - The lettering generator script stopped running after a wording change, and `workflow.json`
     was edited by hand from then on.

Why the first book worked:
- Lines were broken by hand into short lines (about 17 characters) at the default size 26 with
  normal padding.
- Each panel was generated separately, after the storyboard had reserved space for its text.
- Balloon positions were set by hand and re-measured on the real art.
- The lettering and reading-order reviews were run (quality mode).

## 3. Rules for the new book

### 3.1 Plan the text space before any art is drawn
- Write the final dialogue first. Keep it to **6–12 words per balloon** and **at most 2 speech
  balloons per panel**. Move extra lines to another panel; don't shrink them.
- In the storyboard, rough every balloon at its real size (26 px text, 14–20 characters per
  line). Mark its spot: a plain wall, ceiling or sky area beside or above the speaker, never over
  a face, hand or screen.
- Prefer **panels mode**, with one generated image per panel, as in the first book. Give each
  panel the layout and storyboard reference, with the text area shown as empty background.
  Full-page generation does not reliably keep empty space.
- In each panel prompt, describe the empty area concretely, for example: "the upper-left third is
  plain pale wall with nothing in it; the doctor's head is in the lower half." "Keep the top
  quarter empty" alone was not enough.

### 3.2 Check headroom before accepting any art
For every panel, before accepting it:
- Find a calm area at least **140 px tall × 250 px wide** for each speech line, plus about
  260 × 80 px for each caption. Calm means plain wall, ceiling, sky or floor, with no faces,
  hands, screens or key props.
- The area must be within about **150 px of the speaker's mouth**, and on the side the reader
  reaches first.
- If a panel fails, regenerate it, re-crop it, or move the line. Regenerating one panel is
  cheaper than fixing it at lettering time.

A detail map (in welbuk-24: `tools/busy-map.py`, 8 px cells, edges or strong colour count as
busy) makes this measurable. Treat it as a gate before accepting art, not as a lettering
afterthought.

### 3.3 Lettering
- **Size and padding:** text size **26**, with **24** only as a fallback. Normal padding. No
  `compact` for speech balloons.
- **Line breaks:** **14–20 characters per line, 2–4 lines**, and try narrow wraps first. Tall
  boxes with rounded corners (radius up to 34 px) read as round balloons. One-line boxes read as
  pills.
- **Captions and narration** may be rectangles 260–540 px wide.
- **Spacing:** at least **14 px** from panel borders and **12 px** from faces and other balloons.
- **Tails:** the balloon edge must be at most **150 px** from the speaker's mouth. A tail must
  never cross a face or another balloon.
- **Protect every visible element,** including the back of a head, hands, screen content and key
  props, not only the speaking faces.
- **Never cover art as a silent fallback.** If a line has no clean spot, report it (NO SPOT) and
  fix it: a hand placement, a shorter line, another panel or a regenerated panel. Covering plain
  background is fine; covering faces, hands or screen content is not.
- **Reading order:** each balloon is to the right of the previous one, or below it.

### 3.4 Checks before calling a page done
- Look at every lettered page at full size and at phone width.
- Check that no balloon covers a face, hand or screen content. Check that balloons are round
  (2–4 lines), the text is 26 (or 24), and tails are short and point at the right mouth.
- Run the repository's lettering and reading-order stage reviews (quality mode) and fix what they
  find.
- After any wording change, rerun the lettering generator. Don't hand-edit `workflow.json`.

## 4. Tools you can reuse from welbuk-24

| Tool | What it does |
|---|---|
| `tools/busy-map.py` | Detail map of each page (where text must not go) |
| `tools/build-script.mjs` | Automatic placement with the rules above (v2). `OUT=trial.json` writes a trial config without touching the work |
| `tools/letter-trial.mjs TRIAL.json PAGE OUT.png` | Renders one page from a trial config, for testing rules on one page first |
| `tools/check-layout.mjs` | Lists every placement problem at once |
| `src/lettering.mjs` (shared) | Balloon drawing. `fontSize` 20–26 and `compact` are opt-in; keep the defaults for speech |

Workflow that worked for the trial: change the rules, letter **one page**, look at it, then do the
rest.

## 5. Acceptance checklist (copy into the new work)

- [ ] Dialogue final; ≤12 words per balloon, ≤2 balloons per panel.
- [ ] Storyboard shows every balloon at real size, with a marked empty area.
- [ ] Art generated per panel, with the empty area described in each prompt.
- [ ] Headroom gate passed for every panel (140×250 px calm area per line, near the speaker).
- [ ] Lettered at size 26, 14–20 characters per line, normal padding.
- [ ] No NO SPOT items left. No balloon on a face, hand or screen.
- [ ] Tails short and correct. Reading order correct.
- [ ] Every page viewed at full size and phone size. Lettering and reading-order reviews run.
