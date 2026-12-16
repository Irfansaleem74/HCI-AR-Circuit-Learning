# AR Circuit Learning

**HCI University Research Project**

**Research Title:**  
*Comparing Augmented Reality and 2D Video Tutorials for Learning Basic Electronic Circuit Assembly Among Beginner University Students.*

---

## Research Project Overview

This web application supports an academic Human-Computer Interaction (HCI) experiment comparing two instructional methods for beginner university students with little or no electronics assembly experience:

1. **Mode A — Augmented Reality (AR) Learning:** Marker-based 3D step-by-step circuit guidance rendered in the smartphone/desktop browser over a printed circuit target.
2. **Mode B — 2D Video Learning:** An interactive 2D animated HTML/SVG tutorial covering the exact same six lessons with timeline scrubbing, play/pause/restart controls, and synchronized captions.

Both modes run entirely on the client using free, zero-budget static web technologies suitable for GitHub Pages HTTPS hosting—without backends, databases, user accounts, or paid APIs.

---

## Both Learning Modes

- **Augmented Reality Mode (Mode A):** Uses MindAR.js (`1.2.5`) and A-Frame (`1.5.0`) to track `assets/markers/targets.mind` (`targetIndex: 0`) and display a 7-stage progressive 3D assembly tutorial (breadboard, LED polarity with reversed-LED test, 220 Ω current-limiting resistor, Row 10/12 placement, red/black jumper wires, 3V–5V DC supply, and lit completed circuit).
- **2D Video Tutorial Mode (Mode B):** Built as an animated HTML/CSS/SVG tutorial (`js/video-tutorial.js`) because `ffmpeg` is not installed in the development environment (no external or pre-rendered `.mp4` file is used). Provides Play/Pause, Restart, interactive timeline scrubber, current/total time (`M:SS`), Previous/Next lesson buttons, quick lesson selector (`1–6`), synchronized captions, and a completion overlay.
- **Independent Progress States:** Switching between AR Mode and 2D Mode preserves each mode's current lesson progress separately.

---

## Six Electronic Circuit Learning Lessons

1. **Lesson 1: Identify Electronic Components** — LED, resistor, breadboard, jumper wires, and safe low-voltage (`3V–5V` DC) power source.
2. **Lesson 2: Understand LED Polarity** — Anode (`+`, longer leg) vs. Cathode (`−`, shorter leg and flat rim), correct vs. reversed orientation.
3. **Lesson 3: Understand the Resistor** — Why a `220 Ω` current-limiting resistor is needed, color bands, and why it must be wired in series with the LED.
4. **Lesson 4: Connect the LED and Resistor** — Horizontal power rails vs. vertical 5-hole terminal strips (`A–E` and `F–J`), center isolation gap, and placing the LED (`Row 10` / `Row 12`) in series with the resistor.
5. **Lesson 5: Connect the Power Supply** — Red (`+`) and black (`−`) jumper wire connections to a safe `3V–5V` DC supply (never household mains electricity).
6. **Lesson 6: Test the Circuit** — Closed-loop current flow, confirming the LED illuminates steadily, and troubleshooting common beginner mistakes.

See [PHASE_4_CONTENT_COMPARISON.md](PHASE_4_CONTENT_COMPARISON.md) for the full lesson-by-lesson equivalence documentation.

---

## Technologies Used

- **HTML5** (semantic layout, `<template>` for deferred `<a-scene>` mounting)
- **CSS3** (mobile-first responsive grid, accessible contrast, SVG keyframe animations)
- **Vanilla JavaScript** (`js/lessons.js`, `js/video-tutorial.js`, `js/app.js`)
- **A-Frame `1.5.0`** via official HTTPS CDNs (`cdn.jsdelivr.net` primary + `unpkg.com` automatic fallback)
- **MindAR.js `1.2.5`** via official HTTPS CDN (`cdn.jsdelivr.net`)
- **GitHub Pages** for free HTTPS hosting

---

## Project Folder Structure

```text
HCI_AR_Circuit_Project/
├── .nojekyll                      # Serves static assets directly on GitHub Pages without Jekyll
├── index.html                     # Mode selector, progress bar, AR scene, 2D player, and instructions
├── README.md                      # Project documentation and deployment guide
├── PHASE_4_CONTENT_COMPARISON.md  # HCI content equivalence matrix (AR vs. 2D Video)
├── assets/
│   ├── images/                    # Reserved for reference images
│   ├── markers/
│   │   ├── circuit-marker.png     # Printable 1200x900 marker artwork (PNG)
│   │   ├── circuit-marker.svg     # Scalable vector marker artwork (SVG)
│   │   └── targets.mind           # Compiled MindAR image-tracking target (targetIndex: 0)
│   └── models/                    # Reserved for future 3D assets
├── css/
│   └── style.css                  # Mobile-first stylesheet for AR mode, 2D player, and lesson panels
└── js/
    ├── lessons.js                 # Shared content for all six beginner lessons
    ├── video-tutorial.js          # 2D animated SVG tutorial engine, timeline, and captions
    └── app.js                     # Dual-mode state, progress tracking, AR controls, and scene sync
```

---

## How to Run Locally

Because MindAR fetches `assets/markers/targets.mind` and browsers restrict camera access (`getUserMedia`) on `file://` URLs, serve the folder over `http://localhost`:

```bash
cd HCI_AR_Circuit_Project
npx serve .
```

*(Or use VS Code's Live Server extension or any static HTTP server.)* Then open `http://localhost:<port>` in Chrome or Edge.

---

## How to Deploy on GitHub Pages

1. Push the **contents** of `HCI_AR_Circuit_Project/` (`index.html`, `.nojekyll`, `README.md`, `PHASE_4_CONTENT_COMPARISON.md`, `css/`, `js/`, `assets/`) directly to the root of a public GitHub repository.
2. Open the repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
4. Open the published HTTPS URL (e.g., `https://<username>.github.io/<repository>/`).

---

## How to Use Each Mode

### AR Mode (Mode A)
1. Ensure **Augmented Reality Learning** is selected under **Choose Your Learning Mode**.
2. Print `assets/markers/circuit-marker.png` at 100% scale on matte white paper.
3. Click **Start AR Camera** and allow camera permission (requires **HTTPS** on smartphones or `localhost` on desktop).
4. Point the camera at the printed marker until **Tracking status** shows **Marker detected**.
5. Step through Lessons 1–6 (or tap Stages `1–7` in **AR Assembly Guide**) and use **Test Reversed LED** to inspect polarity feedback.

### 2D Video Mode (Mode B)
1. Click **2D Video Learning** under **Choose Your Learning Mode**.
2. Press **Start Learning** or **Play** inside the **2D Video Tutorial** card.
3. Use **Play / Pause**, **Restart**, the timeline scrubber, **Prev Lesson / Next Lesson**, or the `1–6` lesson pills to navigate while reading synchronized captions and instructions.

---

## Automated Testing Results

Verified locally via Node.js (`node --check`) and headless Chrome against a local HTTP server:
- Zero JavaScript syntax errors (`js/lessons.js`, `js/video-tutorial.js`, `js/app.js`, and inline `<head>` loader).
- Zero duplicate DOM IDs and balanced CSS rules.
- Verified dual-mode switching (`AR` ↔ `2D`) with separate preserved progress states.
- Verified 2D player Play, Pause, Restart, timeline scrubbing, keyframe caption transitions, lesson auto-advance, `1–6` lesson pills, and completion banner.
- Verified AR CDN primary/fallback loading, `Start AR Camera` / `Stop Camera`, all 7 AR assembly stages, **Test Reversed LED**, and `Reset Learning`.
- Verified responsive layouts with zero horizontal overflow at `360x740` (mobile) and `1280x800` (desktop).

---

## Known Limitations

- **No Rendered `.mp4` File:** Because `ffmpeg` is not installed in the build environment, Mode B uses an interactive animated HTML/CSS/SVG tutorial player rather than a pre-rendered `.mp4` video file.
- **Physical Smartphone Verification Needed After Updates:** While initial MindAR marker tracking was tested on a Realme C35 (Android 13), the Phase 3 progressive 3D assembly overlays and Phase 4 dual-mode / 2D animated tutorial have only been verified in automated headless Chrome so far and still need end-to-end testing on the physical smartphone after GitHub Pages deployment.
- **In-Memory Progress:** Lesson progress is stored in memory only (no user accounts or database); refreshing the browser page resets progress to the start.
