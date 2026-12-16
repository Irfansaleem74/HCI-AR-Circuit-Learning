# Phase 4 Content Comparison: AR vs. 2D Video Conditions

**Research Title:**  
*Comparing Augmented Reality and 2D Video Tutorials for Learning Basic Electronic Circuit Assembly Among Beginner University Students.*

---

## 1. Purpose of Content Equivalence

To ensure a fair Human-Computer Interaction (HCI) comparison, both learning conditions (**Mode A: Augmented Reality Learning** and **Mode B: 2D Video Learning**) deliver the **same six lessons, learning objectives, component terminology, electrical explanations, and assembly order**.

The **presentation medium** (marker-anchored 3D A-Frame overlays vs. 2D animated SVG video tutorial with timeline playback and captions) is the primary experimental difference between the two conditions. Neither condition introduces additional circuit concepts or extra troubleshooting hints.

---

## 2. Overview Comparison Table

| Lesson | AR Condition (Mode A) | 2D Condition (Mode B) |
| :--- | :--- | :--- |
| **1** | Component identification (3D Breadboard, LED, 220 Ω Resistor, Jumper Wires, 3V–5V DC Supply) | Same content (2D animated SVG showcase + synchronized captions) |
| **2** | LED polarity (3D + Anode / − Cathode legs, flat rim, correct vs. reversed warning) | Same content (2D side-by-side correct vs. reversed LED diagram + captions) |
| **3** | Resistor (3D 220 Ω color-band model, animated current limiting, series rule) | Same content (2D 220 Ω resistor diagram, unsafe vs. series comparison + captions) |
| **4** | Breadboard assembly (3D rails, vertical Row 10/12 highlights, center gap, LED + resistor series placement) | Same content (2D breadboard rails, vertical strips, center gap, animated LED + resistor placement) |
| **5** | Power supply (3D 3V–5V DC supply, red/black jumper wire routing, low-voltage safety warning) | Same content (2D 3V–5V DC supply, red/black wire routing, electrical safety warning) |
| **6** | Circuit testing (3D closed-loop current flow, glowing LED, troubleshooting & summary) | Same content (2D closed-loop current flow, glowing LED, troubleshooting & summary) |

---

## 3. Detailed Lesson-by-Lesson Equivalence

### Lesson 1: Identify Electronic Components
- **Learning Objective:** Recognize the five core components required to build a beginner LED circuit (LED, 220 Ω resistor, breadboard, red/black jumper wires, low-voltage 3V–5V DC power supply).
- **Instructional Explanation:** Explains each component's role and reminds beginners to keep the power source disconnected while identifying and placing parts.
- **Sequence:** (1) Breadboard, LED, Resistor → (2) Jumper wires and 3V–5V DC supply → (3) Pre-assembly safety check.
- **Duration / Exposure Time:**
  - *2D Condition:* **18 seconds** (3 keyframes at `0s`, `6s`, `12s`), self-paced pause/replay supported.
  - *AR Condition:* Self-paced inspection of all five labeled 3D models + Stage 1 breadboard overview (recommended ~20 seconds).
- **Medium-Only Difference:** 3D models anchored over the printed marker vs. labeled 2D SVG illustrations with timed pulse highlights.

### Lesson 2: Understand LED Polarity
- **Learning Objective:** Distinguish the LED's positive Anode (`+`, longer leg) and negative Cathode (`−`, shorter leg and flat plastic rim), and understand what happens when reversed.
- **Instructional Explanation:** An LED allows electric current in only one direction (`+ Anode` → `− Cathode`). When reversed, the LED blocks current and stays OFF.
- **Sequence:** (1) Identify longer/shorter legs and flat edge → (2) Correct orientation lights up → (3) Reversed orientation warning.
- **Duration / Exposure Time:**
  - *2D Condition:* **21 seconds** (3 keyframes at `0s`, `7s`, `14s`).
  - *AR Condition:* Self-paced Stage 2 3D LED terminal inspection + interactive **Test Reversed LED** toggle (recommended ~20 seconds).
- **Medium-Only Difference:** Interactive 3D rotation/warning toggle on the marker vs. 2D side-by-side correct vs. reversed animated comparison.

### Lesson 3: Understand the Resistor
- **Learning Objective:** Explain why a current-limiting resistor is required, identify the `220 Ω` (`Red-Red-Brown-Gold`) bands, and explain why it must be connected in **series** with the LED.
- **Instructional Explanation:** Connecting an LED directly to a `3V–5V` DC supply causes excessive current that can overheat/damage the LED. The resistor limits current safely, depends on supply voltage and LED specs, and has no polarity.
- **Sequence:** (1) Resistor body & color bands → (2) Current limiting protection → (3) Series connection rule.
- **Duration / Exposure Time:**
  - *2D Condition:* **18 seconds** (3 keyframes at `0s`, `6s`, `12s`).
  - *AR Condition:* Self-paced Stage 3 3D resistor model with animated current-limiting indicator (recommended ~20 seconds).
- **Medium-Only Difference:** 3D cylinder model with moving current sphere vs. 2D schematic comparison of unsafe (no resistor) vs. safe (series) connections.

### Lesson 4: Connect the LED and Resistor
- **Learning Objective:** Understand breadboard electrical connectivity (horizontal `+`/`−` rails vs. vertical 5-hole terminal strips `A–E` and `F–J` separated by the center isolation gap) and assemble the LED and resistor in series.
- **Instructional Explanation:** Arbitrary holes are **not** connected together—only holes in the same 5-hole vertical column (`A–E` or `F–J`) connect, while rails run horizontally. Placing the LED `+ Anode` in `Row 10` (`D10`) and `− Cathode` in `Row 12` (`D12`) prevents shorting the LED legs. Connecting the `220 Ω` resistor from the `+ Rail` into `Row 10` (`E10`) places it in series with the LED.
- **Sequence:** (1) Breadboard rails & vertical strips → (2) Center isolation gap → (3) Place LED in separate rows (`Row 10` & `Row 12`) → (4) Connect resistor in series into `Row 10`.
- **Duration / Exposure Time:**
  - *2D Condition:* **24 seconds** (4 keyframes at `0s`, `6s`, `12s`, `18s`).
  - *AR Condition:* Self-paced Stages 4 & 5 showing progressive 3D LED placement and resistor placement with animated arrows (recommended ~25 seconds).
- **Medium-Only Difference:** Spatial 3D row/rail highlights and placement arrows above the marker vs. 2D top-down animated breadboard assembly.

### Lesson 5: Connect the Power Supply
- **Learning Objective:** Complete the circuit using red (`+`) and black (`−`) jumper wires connected to a safe `3V–5V` low-voltage DC power supply.
- **Instructional Explanation:** Connect the black wire from `Row 12` (LED cathode) to the `− Rail`, then connect the `3V–5V` DC supply's `+` terminal to the `+ Rail` and `−` terminal to the `− Rail`. Never connect breadboard circuits to household mains electricity.
- **Sequence:** (1) Cathode-to-negative rail jumper wire → (2) Red `+` and black `−` DC supply connections → (3) Low-voltage DC safety rule.
- **Duration / Exposure Time:**
  - *2D Condition:* **21 seconds** (3 keyframes at `0s`, `7s`, `14s`).
  - *AR Condition:* Self-paced Stage 6 showing 3D `3V–5V DC Supply`, routed red/black wires, and safety callout (recommended ~20 seconds).
- **Medium-Only Difference:** 3D battery pack & routed cylinders vs. 2D animated wiring diagram and safety callout.

### Lesson 6: Test the Circuit
- **Learning Objective:** Verify the closed series circuit loop, confirm the LED lights up steadily, and troubleshoot common beginner mistakes.
- **Instructional Explanation:** Traces current around the complete closed loop (`+ DC` → `Red Wire` → `+ Rail` → `220 Ω Resistor` → `Row 10` → `LED` → `Row 12` → `− Rail` → `− DC`), shows the LED glowing steadily, and reviews how to troubleshoot if the LED stays off (disconnect power first, check polarity, check row alignment, press loose wires firmly).
- **Sequence:** (1) Closed-loop current flow → (2) Lit LED confirmation → (3) Troubleshooting & completion summary.
- **Duration / Exposure Time:**
  - *2D Condition:* **21 seconds** (3 keyframes at `0s`, `7s`, `14s`).
  - *AR Condition:* Self-paced Stage 7 showing glowing 3D LED and closed-loop animated flow (recommended ~20 seconds).
- **Medium-Only Difference:** 3D illuminated LED halo over marker vs. 2D animated loop and completion overlay.

---

## 4. Total Duration & Control Summary

- **Total 2D Video Tutorial Duration:** **123 seconds (`2 minutes 3 seconds`)** across all six lessons (`18s + 21s + 18s + 24s + 21s + 21s`), plus self-paced reading of the synchronized instructions panel.
- **Equivalent AR Exposure Target:** ~**2 minutes** across Lessons 1–6 / Stages 1–7, with the exact same shared `js/lessons.js` text instructions displayed beside the AR viewport.
- **Independent Progress Tracking:** Both modes track their own lesson progress (`arStep` and `videoStep`) so switching modes during testing or demonstrations does not overwrite progress in the other condition.
