# Message Recorder

A framework for scripting **pixel-accurate iPhone chat simulations** and
recording them to native-resolution video. Write a small JSON file describing a
conversation, choose an app, and get back a clip that is indistinguishable from
a real screen recording — right down to the typing rhythm, read receipts, link
preview cards, tapbacks and the iOS keyboard.

Six apps are recreated at real-device fidelity inside an iPhone 15 Pro shell:

> **iMessage · WhatsApp · Instagram DM · Messenger · Discord · TikTok DM**

Exact brand colors and gradients, the SF Pro / Inter font stacks, hand-drawn
vector icons, real UIKit metrics (54pt status bar, 126×37 Dynamic Island, 336pt
keyboard, 34pt home area), bottom-anchored transcripts, human-irregular typing,
Delivered→Read transitions, and app-true chrome (iMessage tails & link cards,
WhatsApp's doodle wallpaper + E2E notice + blue ticks, Instagram's gradient
bubbles, Discord's default-dark message rows, …).

---

## Quickstart

```bash
npm install
npm run dev            # control panel + simulator at http://localhost:3000
```

Open the app, pick a bundled story or **upload your own script JSON**, then hit
**Record Simulation** (captures just the phone, cropped via Region Capture).

To render headlessly to a video file at the true panel resolution
(1179×2556) — works with **any** script file, not just the bundled ones:

```bash
npm run dev -- --port 3777          # in one terminal
npm run record path/to/script.json  # in another → videos/<id>.mp4
```

`record` injects your script into the page, plays it, and (with `ffmpeg`
installed) writes a constant-60fps H.264 MP4 like ReplayKit produces.

```
npm run record <script.json | story-id> [--out f.mp4] [--skin imessage] [--zoom 3] [--webm]
```

---

## Writing a script

A script is one JSON object. The full contract lives in
[`script.schema.json`](./script.schema.json) — add `"$schema": "./script.schema.json"`
at the top of your file for editor autocomplete and validation.

```json
{
  "$schema": "./script.schema.json",
  "id": "demo",
  "name": "My Demo",
  "skin": "imessage",
  "contact": { "name": "Maya", "avatarUrl": "https://…/maya.jpg" },
  "items": [
    {
      "type": "message",
      "sender": "them",
      "content": "did it work??",
      "reaction": "heart"
    },
    { "type": "typing", "sender": "me", "duration": 1600 },
    {
      "type": "message",
      "sender": "me",
      "content": "yep — straight from JSON 🎬"
    }
  ]
}
```

### Top-level fields

| Field     | Required | Notes                                                                          |
| --------- | -------- | ------------------------------------------------------------------------------ |
| `id`      | ✓        | identifier + default output filename                                           |
| `name`    | ✓        | human title                                                                    |
| `skin`    | ✓        | `imessage` · `whatsapp` · `instagram` · `messenger` · `discord` · `tiktok`     |
| `contact` |          | who you're talking to: `name`, `username`, `avatarUrl`, `presence`, `verified` |
| `self`    |          | you — only used where an app labels your own messages (Discord)                |
| `items`   | ✓        | the timeline (below)                                                           |

### Timeline items

| `type`        | Fields                                       | Effect                                                                   |
| ------------- | -------------------------------------------- | ------------------------------------------------------------------------ |
| `message`     | `sender`, `content`, `reaction?`, `preview?` | a bubble lands (with a human send delay)                                 |
| `typing`      | `sender`, `duration`                         | typing indicator; for `me` it drives the on-screen keyboard char-by-char |
| `stop-typing` | `duration?`                                  | the "typing… then nothing" beat                                          |
| `delay`       | `duration`                                   | a pause between events                                                   |

### Expressive touches (iMessage)

- **Rich link cards** — a message whose content is a lone URL becomes a preview
  card. Provide real metadata with `preview`:
  `{ "title": "…", "domain": "github.com", "image": "https://…", "glyph": "💬" }`.
- **Tapbacks** — `"reaction": "heart" | "like" | "dislike" | "haha" | "emphasize" | "question"`
  (a reaction on _their_ bubble is yours/blue; on _your_ bubble it's theirs/gray).
- **Big emoji** — a message of 1–3 emoji renders large and bubble-less.
- **Read receipts** — your last sent message shows **Delivered**, then flips to
  **Read 9:41 AM** when they start responding.

---

## Recording at native resolution

| Path     | How                                          | Output                                                    |
| -------- | -------------------------------------------- | --------------------------------------------------------- |
| In-app   | **Record Simulation** button → pick this tab | clean phone-only WebM/MP4 (Region Capture)                |
| Headless | `npm run record <script>`                    | `videos/<id>.mp4` @ 1179×2556, 60fps CFR (needs `ffmpeg`) |

### Deterministic deep links (for stills / validation)

```
/?skin=imessage&autorun=1&instant=1   full transcript, no animation
…&kb=1                                frozen mid-typing, keyboard up
…&they=1                              frozen with the contact typing
…&rec=1                               frameless screen-capture canvas (393×852)
…&scriptUrl=<url>                     render a hosted script JSON
```

---

## Add your own app (skin)

Every app is a self-contained module in `src/components/skins/` implementing the
[`SkinDefinition`](./src/components/skins/types.ts) interface — a `Header`,
`Bubble`, `InputBar`, `TypingIndicator`, optional `DaySeparator` / `Background`,
and the keyboard's return-key config. To add one:

1. Copy an existing skin (e.g. `imessage.tsx`) and adjust the chrome.
2. Add a color/font entry in `src/constants/skins.ts` and the `Skin` union in
   `src/types/index.ts`.
3. Register it in `src/components/skins/registry.tsx`.

The engine, recorder and test suite pick it up automatically.

---

## Realism validation

```bash
npm run test:e2e      # Playwright: per-app colors, fonts, UIKit metrics, chrome
```

`tests/realism.spec.ts` asserts exact bubble colors/gradients, the SF Pro / gg
sans font stacks, real header heights and device metrics, keyboard geometry and
return-key labels, iMessage tail-grouping, receipts, WhatsApp's encryption
notice and read ticks, and the screen-recording chrome. Reference screenshots
land in `test-results/screens/`.

## Project layout

```
src/
  app/                    Next.js page + global CSS (self-hosted Inter)
  components/
    simulation/           DeviceFrame, ChatWindow, SimulationEngine, IOSKeyboard
    skins/                one module per app + the SkinDefinition contract
  constants/              device metrics + per-skin colors/fonts
  hooks/useMediaRecorder  in-app Region-Capture recording
  scripts/                bundled example conversations
tools/
  record.mjs              headless recorder CLI (any script → MP4)
  capture-states.mjs      QA screenshot helper
script.schema.json        the script format, as JSON Schema
```
