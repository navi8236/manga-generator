# Playbook: product manga + demo videos (English)

How the Welbuk comic (24 pages + summary page + covers), the 60-second animated reel and the
3-minute feature tour were made, written so a new thread can repeat it for another product.
Everything here was run in this repository; file paths are the Welbuk ones, so copy
`works/welbuk-24/tools/` into the new work and rename the paths, cast and screens.

This covers **English only**. Other languages (Tamil first) come later. See "Later: other
languages" at the end for the tools already in place.

---

## 0. Ground rules (read first)

- **Credentials.** The Higgsfield API key is never pasted into chat, printed, logged or committed.
  The cloud proxy injects it at runtime; `.env.local` holds only a placeholder `HF_CREDENTIALS`.
  If a key is missing, ask the user to add it as an environment network secret (the
  `request_credential` form). Node needs `NODE_USE_ENV_PROXY=1` to use the proxy.
- **Two Higgsfield routes, two balances.** The **MCP tools** (`mcp__Higgsfield__*`) spend account
  credits. The **REST API** (`api.higgsfield.ai`, used by `gen-page.mjs` and `reel-clip.mjs`) is
  billed separately. The API has image and video models only, with no TTS and no music. Use it
  when the MCP credits run out.
- **Repository rules.** Follow AGENTS.md, CLAUDE.md, docs/CLAUDE-CODE.md and docs/AUTOMATIC.md.
  Create the work with `node cli/new-work.mjs`. Keep product-specific details in the work's
  folder. Never edit `releases/`. Inspect every PNG with Read before accepting it. Never claim a
  review gate passed unless it actually ran.
- **Honesty on screens.** Software screens are illustrative, with fictional data, and are
  labelled that way on screen unless the user supplies real UI.
- **Wording.** Follow the brand's own corrections. For Welbuk these were:
  - The name is pronounced "Well-book".
  - Never use "staging".
  - Write "LOOKING AHEAD" or "goal", not "vision".
  - Cloud is AVAILABLE; on-premises, hybrid and air-gapped AI are "LET'S TALK".

  Ask the user for the equivalent list early.
- **Git.**
  - Commit on the work branch and push. Files under `works/` may need `git add -f`.
  - Commit messages end with the session's Co-Authored-By and Claude-Session lines.
  - Pushes of files over 50 MB warn but succeed.
- **Disk.** Video builds are large. Delete `.build/` folders when you are done, or keep them
  git-ignored.

## 1. Inputs to collect

| Input | Welbuk file |
|---|---|
| Storyboard / script, page by page, with dialogue and "Product focus" per page | `source/original.txt` |
| Brand: colour (`#FD006A`), logo SVG/PNG, website, support email | `source/brand/` |
| Cast: name, age, hair, clothes, 3 facial identifiers each | `tools/pages.mjs` `CAST` |
| Covers (optional, user supplied) | `source/cover/` |
| Flyer or talking points for the voiceover (optional) | used for reel and tour wording |

## 2. The comic

### 2.1 Page art (full page, text-free)
- `tools/pages.mjs` holds the shared prompt rules (`ART`), the cast descriptions, four layout
  templates (`L1`–`L4`) and one entry per page (layout, panel-by-panel scene).
- Key rules in `ART`, all of which mattered:
  - Exactly four panels, white gutters.
  - **Keep the top quarter of every panel as plain background**, so balloons fit.
  - **Draw no text, logos, numbers or medical crosses at all.**
  - Draw screens only as abstract shapes in the brand colour.
- Generate each page with the API model Marketing Studio Image 2.5 Flare:
  ```bash
  NODE_USE_ENV_PROXY=1 node works/welbuk-24/tools/gen-page.mjs 07
  ```
  The script saves the PNG and a `.run.json` (prompt, refs, request id, hashes) to
  `assets/candidates/page-07/`. Use `--resume REQUEST_ID` if a job was interrupted.
- **Inspect every page with Read.** Regenerate pages that have:
  - wrong cast (clothes, hair, the watch on the wrong wrist),
  - stray text,
  - broken hands,
  - the wrong panel count.

  For Welbuk, 5 of the 24 pages were regenerated.

### 2.2 Panels, sizing, measuring
```bash
python3 -I works/welbuk-24/tools/prep-pages.py works/welbuk-24/workflow/grids
python3 -I works/welbuk-24/tools/busy-map.py
```
- `prep-pages.py` resizes each chosen page to 1024×1536. It detects panels along the white
  gutters (`detect-panels.py`) and scales the art by 0.94 (offset 30.72, 16) to leave room for a
  branded footer. It writes `workflow/page-panels.json` and grid images, so faces can be
  measured in page coordinates.
- `busy-map.py` marks the detailed cells on each page (faces, hands, screens). Balloons are only
  placed on calm cells.

### 2.3 Lettering
> **Read `LETTERING-FINDINGS.md` first.** welbuk-24's first lettering pass made flat pill balloons
> that covered the art. Plan the text space before drawing, use size 26 in short lines (round balloons),
> and never let balloons cover art as a fallback.

```bash
node works/welbuk-24/tools/build-script.mjs
node works/welbuk-24/tools/check-layout.mjs
```
- `build-script.mjs` writes `workflow.json` in page render mode. It contains:
  - the cast,
  - the measured faces and mouth anchors for every visible face,
  - the dialogue, verbatim from the storyboard,
  - the balloon positions, chosen automatically in calm top bands near the speaker,
  - branded labels, the footer and the real logo.
- `check-layout.mjs` lists every placement problem at once. Fix them through faces, positions or
  per-item `x`/`dy` overrides in `tools/overrides.json`, then rebuild.
- Then run the shared workflow:
  - `accept` each page with `--reviewed --source-rects ... --renderer ... --model ... --reason ...`.
  - Run `plan`, `preview` and `review`, as in REPRODUCE.md.
  - Look at every composed page in `workflow/review/page-NN.svg`/PNG before `review`.

### 2.4 Summary page, covers, assembly
```bash
node works/welbuk-24/tools/render-page25.cjs
python -I works/welbuk-24/tools/fix-cover-qr.py https://www.welbuk.com
node works/welbuk-24/tools/assemble.cjs
```
- Page 25 is typeset HTML (`tools/page25.html`, the feature chips), rendered to PNG.
- A cover QR drawn by AI never scans. `fix-cover-qr.py` replaces it with a real QR code and
  checks that the new code decodes. It needs `segno` and `opencv-python-headless`, installed in
  a scratch venv.
- `assemble.cjs` writes `deliverables/`:
  - the pages at 2x,
  - one combined PDF,
  - a mobile reader (`reader/index.html`),
  - `manifest.json` with SHA-256 hashes.

## 3. The 60-second animated reel ("the manga comes alive")

The first attempt was rejected for three reasons:
- Ken Burns pans over still panels felt flat ("videos doesn't feel great").
- There was no software on screen.
- The product name was mispronounced.

What worked was **real animation in every beat, plus a device showing the software in every
product beat**.

### 3.1 Voiceover script
- Write about 140–150 words for 60 s, one line per beat. Welbuk's is in `reel/voiceover.txt`.
- Spell the name the way it should sound if the TTS gets it wrong.
- End on the call to action (CTA) and the website.

### 3.2 Keyframes and clips (Higgsfield MCP)
1. **Refs.** Crop the panels (art only, no lettering) from the accepted candidates and add the
   cast sheets. Upload each one:
   - `media_upload`,
   - then `curl -X PUT` with headers `Content-Type` and `If-None-Match: *`,
   - then `media_confirm`.

   Record the media ids in `reel/anim/refs/media-ids.tsv`.
2. **Keyframes.** Make one 16:9 keyframe per beat with `generate_image`:
   - model `gpt_image_2_6`, aspect 16:9, quality high, 2k, about 2.75 credits each,
   - the panel and cast references, plus "same manga line style, no text".

   Inspect each keyframe → `reel/anim/keys/kNN-<hash>.png`.
3. **Clips.** Animate each keyframe with `generate_video`:
   - model `seedance_2_0_mini`, `start_image`, 4–6 s, no audio,
   - about 1 credit per second; submit 2–3 at a time to avoid 429 errors.

   Describe **concrete action**, such as "hands the bag across the counter, both smile". Add:
   - "steady camera",
   - "keep the exact illustration style",
   - "no text",
   - "stays facing the counter", which stops characters walking out of frame.

   Watch every clip by extracting frames with ffmpeg and checking them with Read. Re-do bad
   takes and log the reason. Save the clips to `reel/anim/clips/`, and the prompts, job ids,
   sha256 and rejected takes to `reel/anim/shots.json`.
4. **If MCP credits run out**, use the API instead:
   ```bash
   NODE_USE_ENV_PROXY=1 node works/welbuk-24/tools/reel-clip.mjs a23
   ```
   This runs Seedance 2.5 with a shot defined in `tools/reel-shots.mjs`. A shot can use
   `image:` for a prepared keyframe. It cost about $1.32 per clip.

### 3.3 Illustrative software screens
- `reel/ui/screens.html` holds one function per screen, `R.<name> = t => html`, animated by time
  `t`. Screens include dashboard, booking, queue, vitals, emr, scribe, rx, stock, lab, invoice,
  dayend, reminder, family and the tour screens. All data is fictional.
- Render the frames at 24 fps with Chromium (Playwright is pre-installed):
  ```bash
  node works/welbuk-24/tools/render-ui.cjs            # all screens
  ```
  ```bash
  node works/welbuk-24/tools/render-ui.cjs queue emr  # selected screens
  ```
  ```bash
  node works/welbuk-24/tools/render-ui.cjs --still emr 2.0 out.png
  ```
  Viewports: laptop 1000×560, tablet 960×470, phone 360×760.
- Match each device to its product:
  - PC/laptop for the practice app,
  - tablet for the care team,
  - phone for the patient app.

### 3.4 Music and voice (Higgsfield MCP `generate_audio`)
- **Voice:** `seed_audio` with `audio_references` (a short reference voice for timbre).
  - The prompt limit is 2048 characters, so split long scripts into halves.
  - It speaks English well but **does not speak Tamil** (see the later section).
- **Music:** `elevenlabs_music_v2_5`, an instrumental bed of about 60–190 s. 190 s cost about
  27.6 credits.
- Save both to `reel/audio/` with their job ids.

### 3.5 Edit
```bash
python3 -I works/welbuk-24/tools/reel-anim.py works/welbuk-24/reel/audio/vo-2e453c1b.wav works/welbuk-24/reel/audio/music-fbdba503.mp3
```
- Output: 1280×720, 24 fps.
- `SEGMENTS` lists every beat: its clip (or a dive into the page) and its duration. Durations are
  cut points measured in pauses of the voiceover.
- Each beat has a `ui` spec: `{'device', 'in', 'slide', 'screens': [(screen, start, end)]}`. The
  scene blurs back and the device slides in with the animated screen.
- **Page dives:** the camera starts on the real lettered page, pushes into the panel, and the
  panel dissolves into the clip. This links the video back to the comic.
- Transitions are manga wipes and white flashes.
- Captions come from the voiceover lines.
- **Products card:** the three devices with a one-line description each. **End card:** tagline,
  three benefits, CTA "Book a free demo · www.welbuk.com", support email.
- Audio:
  - The voice starts after `VO_DELAY` (2.5 s).
  - The music is ducked under the voice with `sidechaincompress`.
  - The mix is normalised with `loudnorm` to -14 LUFS.
- Writes `reel/welbuk-demo-reel-animated.mp4` and `reel/anim/edit.json`. The JSON lists every
  segment, source hash and caption time, and stores the caption-free picture in `.build/video.mp4`.
- **Check it:**
  - Extract one frame per beat and look at each one.
  - Transcribe the mix offline to confirm the wording and the pronunciation (see section 6).

## 4. The long feature tour (about 3 min)

Every "Product focus" line in the storyboard gets one chapter, in storyboard order. The chapter
list is in `tour/README.md`.

1. **Script.** Write `tour/script.txt`, one paragraph per feature (20 paragraphs). It talks only
   about features and stays professional.
2. **Voice.** Use `seed_audio` with the same reference, in two halves because of the
   2048-character limit → `tour/audio/vo1-*.wav` and `vo2-*.wav`.
3. **Tighten.** Shorten the pauses and record each paragraph's start time:
   ```bash
   python3 -I works/welbuk-24/tools/tour-vo.py
   ```
   Paragraph bounds on the source go in `PARAS`, measured with silence detection and the
   transcript. Output: `tour/audio/vo-tight.wav`/`.json`.
4. **More screens and clips.** Add screens such as:
   - schedule, consent, careteam, rxhist, labresult, referral, facilities, hrms, network,
   - the specialty screens (odonto, ophtho, derm, paeds).

   Add clips for any feature without a scene.
5. **Edit.**
   ```bash
   python3 -I works/welbuk-24/tools/tour-edit.py
   ```
   - This reuses the helpers in `reel-anim.py`.
   - The `CH` table sets each chapter's background (a clip or a page dive), its label and its
     `ui` screens.
   - It opens with a trio intro (laptop, tablet and phone). A chapter label sits at the top left.
   - **Captions are anchored to an offline transcript with difflib** (`tour/audio/vo-tight-asr.txt`).
     Word-count timing drifted by up to 1.5 s.
   - Use `--captions-only` to re-burn captions without re-rendering.
   - Output: `tour/welbuk-feature-tour.mp4` and `tour/edit.json`.

## 5. Delivery formats

- **1080p HD:** upscale the finished 720p edit with `lanczos` plus `unsharp`. The video kit
  ships the HD files under `video-kit/hd/` (`<film>-english-1080p.mp4`).
- **Separate audio and captions:**
  ```bash
  python3 -I works/welbuk-24/tools/video-kit.py
  ```
  This writes `video-kit/<film>/`:
  - a caption-free master,
  - `audio/<film>-en.m4a` and a music-only track,
  - `captions/*.vtt`/`.srt`,
  - a tagged all-in-one MP4/MKV,
  - `player/index.html`, a web player with audio and caption menus and a CC switch. It also
    works opened from disk, because the cues are embedded in the page.
- **Hand-off files for external tools:** a transcript with line IDs, start times and slot lengths
  (`lang/TRANSCRIPT-en.md`), plus the voice-only English audio (`lang/en/`).

## 6. Checking

- Look at the images with Read: every generated page, keyframe and clip frame, and every
  composed page.
- Hear the audio by proxy: transcribe it offline with sherpa-onnx Whisper (`base.en`).
  - Hugging Face is blocked; get the models from the k2-fsa GitHub releases.
  - Use a scratch venv.
  - Compare the transcript with the script, and check the product name.
- Check durations and loudness with `ffprobe` and the `loudnorm` print.
- Record what was checked. Do not mark a review step done unless it was done.

## 7. Costs and limits seen

| Item | Cost / limit |
|---|---|
| Comic page, API Flare | billed on the API account |
| Keyframe `gpt_image_2_6` 2k | ≈2.75 credits |
| Clip `seedance_2_0_mini` | ≈1 credit/s, 2–3 concurrent |
| Clip via API Seedance 2.5 | ≈$1.32 per shot |
| Voice `seed_audio` | small; prompt ≤2048 chars |
| Music `elevenlabs_music_v2_5` 190 s | ≈27.6 credits |
| Voice cloning `create_voice` | blocked by the account voice limit |

Budget for the full English package, roughly: keyframes and clips about 120–150 credits, plus
music and voice. Expect to re-do about 10–20 % of generations.

## 8. Gotchas

- Image models add text and logos unless told hard "NO TEXT". They also draw medical crosses,
  so ban those explicitly if the brand needs that.
- An AI-drawn QR code never scans; replace it.
- Near-static clips look like slideshows. Prompt a concrete action and say where each
  character's body faces.
- Viewers need to see the software, so put a screen in every product beat.
- Chrome blocks `.vtt` files over `file://`, so embed the cues in the page.
- Many players ignore extra audio tracks. Ship single-language MP4s as well as the multi-track
  file.
- Network blocks: GitHub raw and Hugging Face are blocked. Use npm packages (`@fontsource/*`)
  for fonts and GitHub releases for models.
- `.build/` intermediates are large; keep them out of git.

## 9. Order of work for a new product (checklist)

1. Collect the inputs (§1), create the work, and agree the wording rules with the user.
2. Write the page prompts and cast → generate → inspect → regenerate the bad pages.
3. Prep, busy map, lettering script, layout check → accept, plan, preview, review.
4. Summary page, covers (fix the QR), assemble the PDF and reader. Commit and push.
5. Write the reel voiceover → voice and music → refs → keyframes → clips (inspect each).
6. Build the screens (`screens.html`) → render the frames → edit the reel → check frames and
   transcript.
7. Write the tour script → voice → tighten → extra screens and clips → edit the tour → check it.
8. HD versions, the video kit and player, the English transcript and audio hand-off.
   Commit and push.

## Later: other languages (not part of this pass)

The picture is shared, so adding a language means a new audio track and captions only. The tools
are already in place for when a Tamil (or Hindi, Telugu, Kannada) voiceover is ready:
- `tools/lang-mix.py LANG FILM` fits one clip per line to the English line starts.
  - A line may start up to 0.8 s early (a J-cut).
  - Clips are sped up to at most ×1.22; shorten the line in the script beyond that.
  - It writes `voice.wav`, `mix.wav`, `captions.json` and `fit.json`.
- `tools/burn-captions.py` and `tools/caption-pngs.cjs` burn captions. Indic captions are drawn by
  Chromium, because libass mis-shapes Tamil.
- `video-kit.py` adds any `lang/<code>/<film>/` folder that contains both `mix.wav` and
  `captions.json`.

Lessons from the first attempt:
- Seed Audio can't speak Tamil.
- The ElevenLabs v4 preset Tamil voice was rejected by the user.
- The user's own Sarvam recordings, made from `TRANSCRIPT-en.md`, worked.
