# Handover: "One vertical, every layer"

A 2:22 capability film for KPMG Middle East's Technology vertical, made for a company town hall (internal audience). It shows the vertical's five capabilities, what each one offers and who it has been delivered for, then the alliance partners, and ends on the KPMG logo with the vertical lead, Robert Ptaszynski.

The film is drawn entirely in code. There is no video editing software involved: a web page draws every frame as a function of time, a headless browser captures the frames, and ffmpeg adds the soundtrack.

> **Confidential.** The film and this repo hold internal KPMG material: client names used as credentials, the alliance list, and Robert's photo. Keep the repo private and share it only with people who should see that.

## Where things are

```
final/
  kpmg-tech-stack.mp4      the current film (v4), 1920×1080, 24 fps, −14 LUFS
  poster.jpg               its last frame
  CREDITS                  every third-party asset and its licence
  previous/                earlier versions (v1–v3), kept for reference
film/                      the source: everything needed to rebuild the film
  film.js                  the whole picture: content, layout, timing, animation
  main.js, index.html      loads fonts, the KPMG logo, the partner logos and the photo
  ease.js                  the easing curve and snap helpers (MIT, from Lemo-Opuscar)
  mix.py                   music + sound effects → out/mix.wav
  build.sh                 one command: render, mix, master
  assets/                  KPMG logo (SVG), 23 partner logos (white PNGs), Robert's photo
  fonts/                   Inter (OFL)
  music/README.md          how to get the track (not included, see below)
  TREATMENT-v1.md          the original treatment; it describes v1 (see History)
storyboard/
  storyboard-approved.jpg  the nine-shot storyboard that was signed off
  storyboard-draft3.html   the earlier HTML storyboard (open in a browser)
```

## What the film shows

Every line of content comes from the deck `TEch Services 1.pptx` (KPMG ME Technology FY27 proposition plan). Nothing is invented, and there are no pipeline figures: the brief was capabilities, offerings and credentials only.

| Time | Section | On screen |
|---|---|---|
| 0:00 | Open | "Every client conversation is now a technology conversation." |
| 0:08 | The stack | Five capabilities stack up as layers; a white bar (the Technology *vertical*) climbs through them |
| 0:16 | 01 Shape | Customer, Digital & Innovation: three teams, 15 service lines |
| 0:36 | 02 Data & AI | Digital Foundation: five offerings; Aramco, SNB, SNBC, BSF, SAMA, CBUAE, ADHA, Emsteel, ANB |
| 0:56 | 03 Run | Enterprise Technology: four offerings; government ministries, STC, SAMI |
| 1:16 | 04 Connect | Platforms (ServiceNow): five sector plays; DGE, SRA, ADC, Sipchem |
| 1:36 | 05 Protect | Digital Trust: five offerings; KPMG global research as proof |
| 1:56 | Alliances | 23 partner logos from slide 10 of the deck |
| 2:02 | Wall | Every offering on one wall, coloured by capability |
| 2:08 | End | The bar splits into the KPMG logo; "One vertical. Every layer."; Robert's photo |

Each chapter is 20 seconds with the same three screens: a title with a one-line promise, the offerings, then "Trusted by". The deck's "Target buyer & sectors" column counts as credentials; that was the user's call.

## How it's built

The film uses [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar), a library of film styles for coding agents. It started from the library's **Swiss Motion Graphics** style: a 12-column grid, snaps that land on the beat, words that rise out of clip masks, knife cuts and pans. It was then recoloured in KPMG's palette at the user's request.

- **Picture.** `film.js` exports `render(t)`, which draws frame *t* on a 1920×1080 canvas. It's deterministic, so any frame can be rendered on its own. The page also exposes `TEXTS(t)`, every text on screen with its box, which Lemo's `readcheck` uses to prove each title stays up long enough to read.
- **Timing.** The film is cut to the music's grid. `BPM = 120` and the section lengths in bars are near the top of `film.js` (`BAR_STACK`, `BAR_CH`, `CH_BARS`, …). Positions inside a section are written in reference beats `b(n)` and snapped to the track's sixteenth notes, so the pace stays the same if the track changes.
- **Colour.** KPMG blue page (`#00338D`) with white type. One deck colour per capability: cobalt, sky, purple, dark ink, pink. All of them are in the `LAYER` table.
- **Sound.** `mix.py` lays soft synthesised whooshes and clicks (from the `EVENTS` list in `film.js`) under the track. Lemo's `mux.sh` then masters to −14 LUFS with a true peak at or below −1 dB.

## Rebuild it

You need Node 22.6+, ffmpeg 7+, Git Bash (on Windows) and a clone of Lemo-Opuscar with its core installed.

```sh
git clone https://github.com/lemomo-ai/lemo-opuscar.git
cd lemo-opuscar && sh plugin/skills/lemo-opuscar/scripts/setup.sh deps    # one time, ~350 MB
cp -r <this repo>/film films/kpmg-tech-stack                               # build.sh expects to sit in films/<name>/
# put the music in films/kpmg-tech-stack/music/ (see film/music/README.md)
sh films/kpmg-tech-stack/build.sh
```

`build.sh` exports the sound cues, runs the reading-time check, mixes, renders all 3,408 frames (about a minute with 3 workers) and masters the result to `films/kpmg-tech-stack/kpmg-tech-stack.mp4`. To look at single frames while editing:

```sh
node core/render/still.mjs films/kpmg-tech-stack 30 75 130    # writes stills/t_<seconds>.jpg
```

## Common edits

- **Change wording or content.** Edit the `CH` array in `film.js`: names, promises, offerings, partners and credentials for each chapter. Then run `node core/render/readcheck.mjs films/kpmg-tech-stack`. It fails if any text is on screen for less than its reading time (letters ÷ 15 + 1.5 s), so shorten the wording or adjust the beats it names.
- **Change the pace.** Change `CH_BARS` (bars per chapter) and the other bar constants. Keep the total, `BARS`, matching the music.
- **Swap the music.**
  1. Measure the new track's tempo and where its bars start.
  2. Set `BPM` and the bar constants so the film ends where the track ends.
  3. Point `MUSIC` in `film.js` and the file name in `mix.py` at the new track. If the first downbeat isn't at 0 s, trim it in `mix.py`.
  4. Run readcheck, then build.
- **Swap the logo or photo.** Replace `assets/kpmg-blue-2024.svg` or `assets/lead.jpg`. If `lead.jpg` is missing, the end card falls back to a layout without a photo.

## History

| Version | What changed | Why |
|---|---|---|
| v1 | Swiss style as the library defines it: light paper, black type, one blue; original score in code (marimba, glockenspiel); 2:38 | First cut from the approved storyboard |
| v2 | KPMG blue with white type and deck colours; bar counter removed; chapters about 20% faster; colour photo; "Voxel Revolution" (Kevin MacLeod); 2:10 | v1 looked too plain, the music was "goofy", and it was too slow |
| v3 | Music changed to "Lasting Hope" (Kevin MacLeod); 2:17 | v2's track was too upbeat for a town hall |
| **v4** | Music changed to "Brand New Beginning" (Oman, Epidemic Sound), chosen by the user; 2:22 | v3 felt "dystopian" |

## Licences and assets

`final/CREDITS` has the full list. In short:

- **Music.** Epidemic Sound track, used under the user's Epidemic Sound licence; that plan has to cover business use. The raw track is not in this repo.
- **KPMG logo.** The Wikimedia Commons SVG (tagged public domain), drawn in white. Note that this version has outlined boxes; if the brand team wants the filled-box mark, swap the SVG.
- **Partner logos.** From slide 10 of the deck, with duplicates removed and recoloured white. They are trademarks of their owners.
- **Robert's photo.** From his public kpmg.com profile.
- **Font.** Inter, under the SIL Open Font License.
- **Code.** `ease.js` is MIT (Lemo-Opuscar). The rest of the film code was written for this project.

## Known issues and loose ends

- `TREATMENT-v1.md` describes the first version: the Swiss palette, the home-made score and 2:38 timings. The structure still holds, but colours, music and timings have changed since.
- To fit the reading time, a few lines were shortened: the 05 Protect partner caption lists five partners (Saviynt, Claroty and TribuTech were dropped), and two promise lines were reworded.
- On the PC this was built on, Windows curl failed TLS certificate-revocation checks, so the downloads used `--ssl-no-revoke`. Elsewhere this shouldn't matter.
