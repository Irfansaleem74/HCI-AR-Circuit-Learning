/**
 * video-tutorial.js
 * Implements the interactive 2D animated SVG circuit tutorial player (Mode B).
 * Uses HTML5, CSS3, SVG, and Vanilla JS (no external streaming or paid APIs).
 */

(function () {
  "use strict";

  // Six lessons matching js/lessons.js and AR mode terminology & sequence
  const VIDEO_LESSONS = {
    1: {
      id: 1,
      title: "Lesson 1: Identify Electronic Components",
      duration: 18,
      keyframes: [
        {
          at: 0,
          tag: "Parts 1-3",
          caption: "Meet your core parts: the Breadboard, the 2-leg LED, and the 220 Ω current-limiting Resistor."
        },
        {
          at: 6,
          tag: "Parts 4-5",
          caption: "Identify the red (+) and black (−) Jumper Wires, plus the safe 3V–5V DC Power Supply."
        },
        {
          at: 12,
          tag: "Safety First",
          caption: "Keep the 3V–5V DC supply disconnected while inspecting and placing components on your desk."
        }
      ]
    },
    2: {
      id: 2,
      title: "Lesson 2: Understand LED Polarity",
      duration: 21,
      keyframes: [
        {
          at: 0,
          tag: "Terminals",
          caption: "An LED has polarity: the longer leg is the Anode (+), and the shorter leg near the flat rim is the Cathode (−)."
        },
        {
          at: 7,
          tag: "Correct",
          caption: "Correct orientation: current enters the longer + Anode and exits the shorter − Cathode, so the LED glows."
        },
        {
          at: 14,
          tag: "Reversed",
          caption: "Reversed orientation: if placed backwards, the LED blocks current and stays OFF. Flip it around to fix."
        }
      ]
    },
    3: {
      id: 3,
      title: "Lesson 3: Understand the Resistor",
      duration: 18,
      keyframes: [
        {
          at: 0,
          tag: "Body & Bands",
          caption: "A 220 Ω resistor (red-red-brown-gold bands) limits current and has no polarity—either direction works."
        },
        {
          at: 6,
          tag: "Current Limit",
          caption: "Without a resistor, too much current damages the LED. The resistor reduces current to a safe level for 3V–5V DC."
        },
        {
          at: 12,
          tag: "Series Rule",
          caption: "The resistor MUST be connected in series with the LED so all current passes through it first."
        }
      ]
    },
    4: {
      id: 4,
      title: "Lesson 4: Connect the LED and Resistor",
      duration: 24,
      keyframes: [
        {
          at: 0,
          tag: "Breadboard",
          caption: "Horizontal + / − power rails run side-to-side. Inside rows A–E and F–J, 5 vertical holes connect together."
        },
        {
          at: 6,
          tag: "Isolation Gap",
          caption: "The center gap isolates rows A–E from F–J. Holes in different columns are NOT electrically connected."
        },
        {
          at: 12,
          tag: "Place LED",
          caption: "Insert the LED's long + Anode into Row 10 (D10) and short − Cathode into a separate Row 12 (D12)."
        },
        {
          at: 18,
          tag: "Series Link",
          caption: "Connect the 220 Ω resistor from the + Rail into Row 10 (E10) so it shares Row 10 with the LED Anode."
        }
      ]
    },
    5: {
      id: 5,
      title: "Lesson 5: Connect the Power Supply",
      duration: 21,
      keyframes: [
        {
          at: 0,
          tag: "Return Wire",
          caption: "Connect a black (−) jumper wire from Row 12 (LED Cathode) to the breadboard's − Rail."
        },
        {
          at: 7,
          tag: "3V–5V DC",
          caption: "Connect the red (+) supply wire to the + Rail and the black (−) supply wire to the − Rail."
        },
        {
          at: 14,
          tag: "DC Safety",
          caption: "SAFETY: Use ONLY a safe 3V–5V low-voltage DC supply. NEVER use household mains wall outlets."
        }
      ]
    },
    6: {
      id: 6,
      title: "Lesson 6: Test the Circuit",
      duration: 21,
      keyframes: [
        {
          at: 0,
          tag: "Closed Loop",
          caption: "Current flows from + DC → Red Wire → + Rail → 220 Ω Resistor → Row 10 → LED → Row 12 → − Rail → − DC."
        },
        {
          at: 7,
          tag: "LED Lit",
          caption: "Confirm the LED glows steadily without flickering or heating. Your series circuit is working!"
        },
        {
          at: 14,
          tag: "Summary",
          caption: "If off: disconnect power, check LED polarity, verify Row 10/12 alignment, and press loose wires firmly."
        }
      ]
    }
  };

  const state = {
    lessonId: 1,
    currentTime: 0,
    playing: false,
    completed: false,
    lastKeyframeIndex: -1,
    timerId: null,
    lastTickMs: 0
  };

  const dom = {};
  let callbacks = {
    onLessonChange: null,
    onComplete: null
  };

  /**
   * Formats seconds as M:SS.
   */
  function formatTime(seconds) {
    const clamped = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  /**
   * Initializes DOM references and playback event listeners for the 2D tutorial player.
   */
  function init(options) {
    callbacks = Object.assign({}, callbacks, options || {});

    dom.stage = document.getElementById("video-stage");
    dom.statusPill = document.getElementById("video-status-pill");
    dom.completionBanner = document.getElementById("video-completion-banner");
    dom.replayAllBtn = document.getElementById("video-replay-all-btn");
    dom.stepTag = document.getElementById("video-step-tag");
    dom.captionText = document.getElementById("video-caption-text");
    dom.currentTime = document.getElementById("video-current-time");
    dom.totalDuration = document.getElementById("video-total-duration");
    dom.lessonLabel = document.getElementById("video-lesson-label");
    dom.seekBar = document.getElementById("video-seek-bar");
    dom.playBtn = document.getElementById("video-play-btn");
    dom.restartBtn = document.getElementById("video-restart-btn");
    dom.prevBtn = document.getElementById("video-prev-btn");
    dom.nextBtn = document.getElementById("video-next-btn");
    dom.lessonPills = document.getElementById("video-lesson-pills");

    if (!dom.stage) {
      return;
    }

    bindEvents();
    renderLessonVisual(1, 0);
    updateUI();
  }

  function bindEvents() {
    if (dom.playBtn) {
      dom.playBtn.addEventListener("click", togglePlay);
    }
    if (dom.restartBtn) {
      dom.restartBtn.addEventListener("click", restart);
    }
    if (dom.prevBtn) {
      dom.prevBtn.addEventListener("click", function () {
        if (state.lessonId > 1) {
          selectLesson(state.lessonId - 1, false);
        }
      });
    }
    if (dom.nextBtn) {
      dom.nextBtn.addEventListener("click", function () {
        if (state.lessonId < 6) {
          selectLesson(state.lessonId + 1, false);
        } else {
          markCompleted();
        }
      });
    }
    if (dom.replayAllBtn) {
      dom.replayAllBtn.addEventListener("click", function () {
        selectLesson(1, true);
      });
    }
    if (dom.seekBar) {
      dom.seekBar.addEventListener("input", function () {
        seekTo(Number(dom.seekBar.value));
      });
    }
    if (dom.lessonPills) {
      dom.lessonPills.addEventListener("click", function (event) {
        const pill = event.target.closest(".video-lesson-pill");
        if (!pill) {
          return;
        }
        const id = Number(pill.dataset.lesson);
        if (id >= 1 && id <= 6) {
          selectLesson(id, false);
        }
      });
    }
  }

  function selectLesson(lessonId, autoPlay) {
    loadLesson(lessonId, autoPlay);
    if (typeof callbacks.onLessonChange === "function") {
      callbacks.onLessonChange(lessonId);
    }
  }

  /**
   * Loads a specific lesson (1-6) at 0:00 without triggering external callbacks.
   */
  function loadLesson(lessonId, autoPlay) {
    const safeId = Math.max(1, Math.min(6, Number(lessonId) || 1));
    state.lessonId = safeId;
    state.currentTime = 0;
    state.completed = false;
    state.lastKeyframeIndex = -1;

    if (dom.completionBanner) {
      dom.completionBanner.hidden = true;
    }

    renderLessonVisual(safeId, 0);
    updateUI();

    if (autoPlay) {
      play();
    } else {
      pause();
    }
  }

  function play() {
    if (state.completed) {
      selectLesson(1, true);
      return;
    }
    if (state.playing) {
      return;
    }
    state.playing = true;
    state.lastTickMs = Date.now();
    if (dom.stage) {
      dom.stage.classList.remove("is-paused");
    }
    if (!state.timerId) {
      state.timerId = setInterval(onTick, 100);
    }
    updateUI();
  }

  function pause() {
    state.playing = false;
    if (dom.stage) {
      dom.stage.classList.add("is-paused");
    }
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    updateUI();
  }

  function togglePlay() {
    if (state.playing) {
      pause();
    } else {
      play();
    }
  }

  function restart() {
    if (state.completed) {
      selectLesson(1, true);
      return;
    }
    state.currentTime = 0;
    state.lastKeyframeIndex = -1;
    renderLessonVisual(state.lessonId, 0);
    play();
  }

  function seekTo(seconds) {
    const lesson = VIDEO_LESSONS[state.lessonId];
    if (!lesson) {
      return;
    }
    state.completed = false;
    if (dom.completionBanner) {
      dom.completionBanner.hidden = true;
    }
    state.currentTime = Math.max(0, Math.min(lesson.duration, seconds));
    const kfIndex = getKeyframeIndex(lesson, state.currentTime);
    if (kfIndex !== state.lastKeyframeIndex) {
      state.lastKeyframeIndex = kfIndex;
      renderLessonVisual(state.lessonId, kfIndex);
    }
    updateUI();
  }

  function markCompleted(silent) {
    pause();
    state.completed = true;
    const lesson = VIDEO_LESSONS[6];
    state.lessonId = 6;
    state.currentTime = lesson.duration;
    state.lastKeyframeIndex = lesson.keyframes.length - 1;
    renderLessonVisual(6, state.lastKeyframeIndex);
    if (dom.completionBanner) {
      dom.completionBanner.hidden = false;
    }
    updateUI();
    if (!silent && typeof callbacks.onComplete === "function") {
      callbacks.onComplete();
    }
  }

  function reset() {
    pause();
    state.lessonId = 1;
    state.currentTime = 0;
    state.completed = false;
    state.lastKeyframeIndex = -1;
    if (dom.completionBanner) {
      dom.completionBanner.hidden = true;
    }
    renderLessonVisual(1, 0);
    updateUI();
  }

  function onTick() {
    if (!state.playing) {
      return;
    }
    const now = Date.now();
    const deltaSec = Math.min(0.5, (now - state.lastTickMs) / 1000);
    state.lastTickMs = now;

    const lesson = VIDEO_LESSONS[state.lessonId];
    state.currentTime += deltaSec;

    if (state.currentTime >= lesson.duration) {
      if (state.lessonId < 6) {
        const nextId = state.lessonId + 1;
        state.lessonId = nextId;
        state.currentTime = 0;
        state.lastKeyframeIndex = 0;
        renderLessonVisual(nextId, 0);
        if (typeof callbacks.onLessonChange === "function") {
          callbacks.onLessonChange(nextId);
        }
        updateUI();
        return;
      }
      markCompleted();
      return;
    }

    const kfIndex = getKeyframeIndex(lesson, state.currentTime);
    if (kfIndex !== state.lastKeyframeIndex) {
      state.lastKeyframeIndex = kfIndex;
      renderLessonVisual(state.lessonId, kfIndex);
    }
    updateUI();
  }

  function getKeyframeIndex(lesson, timeSec) {
    let idx = 0;
    for (let i = 0; i < lesson.keyframes.length; i++) {
      if (timeSec >= lesson.keyframes[i].at) {
        idx = i;
      }
    }
    return idx;
  }

  /**
   * Synchronizes timeline, buttons, caption box, status pill, and lesson selector pills.
   */
  function updateUI() {
    const lesson = VIDEO_LESSONS[state.lessonId];
    const kfIndex = getKeyframeIndex(lesson, state.currentTime);
    const keyframe = lesson.keyframes[kfIndex];

    if (dom.currentTime) {
      dom.currentTime.textContent = formatTime(state.currentTime);
    }
    if (dom.totalDuration) {
      dom.totalDuration.textContent = formatTime(lesson.duration);
    }
    if (dom.lessonLabel) {
      dom.lessonLabel.textContent = state.completed
        ? "Completed (6 of 6)"
        : "Lesson " + state.lessonId + " of 6";
    }
    if (dom.seekBar) {
      dom.seekBar.max = String(lesson.duration);
      dom.seekBar.value = state.currentTime.toFixed(1);
    }
    if (dom.stepTag) {
      dom.stepTag.textContent = keyframe.tag;
    }
    if (dom.captionText) {
      dom.captionText.textContent = keyframe.caption;
    }
    if (dom.playBtn) {
      dom.playBtn.textContent = state.playing ? "Pause" : state.completed ? "Replay" : "Play";
    }
    if (dom.statusPill) {
      dom.statusPill.textContent = state.completed
        ? "Completed"
        : state.playing
          ? "Playing"
          : state.currentTime > 0
            ? "Paused"
            : "Ready";
    }
    if (dom.prevBtn) {
      dom.prevBtn.disabled = state.lessonId <= 1;
    }
    if (dom.nextBtn) {
      dom.nextBtn.textContent = state.lessonId >= 6 ? "Finish →" : "Next Lesson →";
      dom.nextBtn.disabled = state.completed;
    }
    if (dom.lessonPills) {
      const pills = dom.lessonPills.querySelectorAll(".video-lesson-pill");
      pills.forEach(function (pill) {
        const num = Number(pill.dataset.lesson);
        pill.classList.remove("is-active", "is-done");
        if (state.completed || num < state.lessonId) {
          pill.classList.add("is-done");
        } else if (num === state.lessonId) {
          pill.classList.add("is-active");
        }
      });
    }
  }

  /**
   * Renders the animated 2D SVG diagram for the specified lesson and keyframe index.
   */
  function renderLessonVisual(lessonId, kfIndex) {
    if (!dom.stage) {
      return;
    }
    if (!state.playing) {
      dom.stage.classList.add("is-paused");
    }
    dom.stage.innerHTML = buildLessonSvg(lessonId, kfIndex);
  }

  function buildLessonSvg(lessonId, kf) {
    const header =
      '<svg viewBox="0 0 640 480" role="img" aria-label="2D animated circuit tutorial for Lesson ' +
      lessonId +
      '">' +
      '<rect x="0" y="0" width="640" height="480" fill="#0f172a"/>' +
      '<rect x="16" y="16" width="608" height="448" rx="14" fill="#f8fafc" stroke="#334155" stroke-width="3"/>' +
      '<rect x="16" y="16" width="608" height="52" rx="12" fill="#1e293b"/>' +
      '<text x="320" y="49" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" font-weight="700" fill="#ffffff">' +
      VIDEO_LESSONS[lessonId].title +
      "</text>";

    let body = "";

    if (lessonId === 1) {
      const hiParts13 = kf === 0 ? ' class="anim-pulse"' : "";
      const hiParts45 = kf === 1 ? ' class="anim-pulse"' : "";
      const safeBanner =
        kf === 2
          ? '<rect x="64" y="400" width="512" height="44" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>' +
            '<text x="320" y="428" text-anchor="middle" font-size="16" font-weight="700" fill="#92400e">Tip: Keep the 3V-5V DC supply disconnected while assembling!</text>'
          : "";

      body =
        // Breadboard
        '<g' + hiParts13 + '>' +
        '<rect x="44" y="96" width="210" height="128" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>' +
        '<line x1="60" y1="112" x2="238" y2="112" stroke="#dc2626" stroke-width="4"/>' +
        '<line x1="60" y1="208" x2="238" y2="208" stroke="#2563eb" stroke-width="4"/>' +
        '<rect x="60" y="152" width="178" height="14" fill="#cbd5e1"/>' +
        '<text x="149" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">1. Breadboard</text>' +
        "</g>" +
        // LED
        '<g' + hiParts13 + '>' +
        '<path d="M 320 156 L 320 120 C 320 92, 372 92, 372 120 L 372 156 Z" fill="#ef4444" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="314" y="156" width="64" height="10" rx="2" fill="#b91c1c" stroke="#0f172a" stroke-width="2.5"/>' +
        '<line x1="334" y1="166" x2="334" y2="218" stroke="#2563eb" stroke-width="5" stroke-linecap="round"/>' +
        '<line x1="358" y1="166" x2="358" y2="198" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>' +
        '<text x="346" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">2. LED (+ / -)</text>' +
        "</g>" +
        // Resistor
        '<g' + hiParts13 + '>' +
        '<line x1="430" y1="148" x2="594" y2="148" stroke="#475569" stroke-width="5"/>' +
        '<rect x="462" y="130" width="100" height="36" rx="8" fill="#fde68a" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="478" y="130" width="10" height="36" fill="#dc2626"/>' +
        '<rect x="498" y="130" width="10" height="36" fill="#dc2626"/>' +
        '<rect x="518" y="130" width="10" height="36" fill="#78350f"/>' +
        '<rect x="538" y="130" width="8" height="36" fill="#d97706"/>' +
        '<text x="512" y="246" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">3. 220 Ω Resistor</text>' +
        "</g>" +
        // Jumper Wires
        '<g' + hiParts45 + '>' +
        '<path d="M 88 334 C 88 282, 232 282, 232 334" fill="none" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M 88 358 C 88 312, 232 312, 232 358" fill="none" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/>' +
        '<text x="160" y="388" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">4. Jumper Wires (+ / -)</text>' +
        "</g>" +
        // Low-Voltage Power Supply
        '<g' + hiParts45 + '>' +
        '<rect x="364" y="276" width="176" height="84" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="378" y="288" width="148" height="60" rx="6" fill="#ffffff"/>' +
        '<rect x="394" y="302" width="38" height="32" rx="4" fill="#dc2626"/>' +
        '<text x="413" y="325" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff">+</text>' +
        '<rect x="472" y="302" width="38" height="32" rx="4" fill="#0f172a"/>' +
        '<text x="491" y="325" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff">−</text>' +
        '<text x="452" y="388" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">5. 3V–5V DC Supply</text>' +
        "</g>" +
        safeBanner;
    } else if (lessonId === 2) {
      const okActive = kf === 1;
      const revActive = kf === 2;
      body =
        // Left Card: Correct LED Polarity
        '<rect x="36" y="92" width="276" height="292" rx="12" fill="' +
        (okActive ? "#f0fdf4" : "#ffffff") +
        '" stroke="' +
        (okActive ? "#16a34a" : "#cbd5e1") +
        '" stroke-width="3"/>' +
        '<text x="174" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#166534">Correct Orientation</text>' +
        (okActive
          ? '<circle cx="174" cy="186" r="46" fill="#fde047" opacity="0.55" class="anim-pulse"/>'
          : "") +
        '<path d="M 146 210 L 146 174 C 146 146, 202 146, 202 174 L 202 210 Z" fill="' +
        (okActive ? "#ff4d4d" : "#ef4444") +
        '" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="138" y="210" width="72" height="11" rx="2" fill="#b91c1c" stroke="#0f172a" stroke-width="2.5"/>' +
        '<line x1="160" y1="221" x2="160" y2="306" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>' +
        '<line x1="188" y1="221" x2="188" y2="274" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>' +
        '<text x="144" y="274" text-anchor="end" font-size="15" font-weight="800" fill="#1d4ed8">+ Anode</text>' +
        '<text x="144" y="294" text-anchor="end" font-size="13" fill="#334155">(Long leg)</text>' +
        '<text x="204" y="256" text-anchor="start" font-size="15" font-weight="800" fill="#0f172a">− Cathode</text>' +
        '<text x="204" y="276" text-anchor="start" font-size="13" fill="#334155">(Short / flat)</text>' +
        '<rect x="64" y="330" width="220" height="36" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>' +
        '<text x="174" y="354" text-anchor="middle" font-size="15" font-weight="700" fill="#166534">+ to Resistor -> Lights UP</text>' +
        // Right Card: Reversed Polarity Warning
        '<rect x="328" y="92" width="276" height="292" rx="12" fill="' +
        (revActive ? "#fef2f2" : "#ffffff") +
        '" stroke="' +
        (revActive ? "#dc2626" : "#cbd5e1") +
        '" stroke-width="3"/>' +
        '<text x="466" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#991b1b">Reversed Orientation</text>' +
        '<path d="M 438 210 L 438 174 C 438 146, 494 146, 494 174 L 494 210 Z" fill="#991b1b" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="430" y="210" width="72" height="11" rx="2" fill="#7f1d1d" stroke="#0f172a" stroke-width="2.5"/>' +
        '<line x1="452" y1="221" x2="452" y2="274" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>' +
        '<line x1="480" y1="221" x2="480" y2="306" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>' +
        '<text x="436" y="256" text-anchor="end" font-size="15" font-weight="800" fill="#991b1b">− Cathode</text>' +
        '<text x="496" y="274" text-anchor="start" font-size="15" font-weight="800" fill="#1d4ed8">+ Anode</text>' +
        '<rect x="356" y="330" width="220" height="36" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>' +
        '<text x="466" y="354" text-anchor="middle" font-size="15" font-weight="700" fill="#991b1b">Reversed -> Stays OFF!</text>' +
        '<rect x="36" y="400" width="568" height="44" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>' +
        '<text x="320" y="428" text-anchor="middle" font-size="15" font-weight="700" fill="#1e40af">Diodes pass current in only one direction: + Anode -> − Cathode.</text>';
    } else if (lessonId === 3) {
      const flowActive = kf >= 1;
      body =
        // Resistor diagram top
        '<rect x="44" y="92" width="552" height="164" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/>' +
        '<text x="320" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#92400e">220 Ω Current-Limiting Resistor (Series)</text>' +
        '<line x1="90" y1="176" x2="550" y2="176" stroke="#475569" stroke-width="6"/>' +
        (flowActive
          ? '<line x1="90" y1="176" x2="550" y2="176" stroke="#f59e0b" stroke-width="6" class="anim-flow"/>'
          : "") +
        '<rect x="210" y="146" width="220" height="60" rx="14" fill="#fde68a" stroke="#0f172a" stroke-width="3.5"/>' +
        '<rect x="246" y="146" width="18" height="60" fill="#dc2626" stroke="#0f172a" stroke-width="1.5"/>' +
        '<rect x="284" y="146" width="18" height="60" fill="#dc2626" stroke="#0f172a" stroke-width="1.5"/>' +
        '<rect x="322" y="146" width="18" height="60" fill="#78350f" stroke="#0f172a" stroke-width="1.5"/>' +
        '<rect x="372" y="146" width="14" height="60" fill="#d97706" stroke="#0f172a" stroke-width="1.5"/>' +
        '<text x="320" y="236" text-anchor="middle" font-size="15" font-weight="700" fill="#475569">No polarity — works in either direction</text>' +
        // Comparison bottom: With vs Without Resistor
        '<rect x="44" y="276" width="266" height="166" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2.5"/>' +
        '<text x="177" y="308" text-anchor="middle" font-size="16" font-weight="800" fill="#991b1b">No Resistor (Unsafe)</text>' +
        '<text x="177" y="346" text-anchor="middle" font-size="15" fill="#7f1d1d">Excess current overheats</text>' +
        '<text x="177" y="370" text-anchor="middle" font-size="15" fill="#7f1d1d">and damages the LED!</text>' +
        '<rect x="330" y="276" width="266" height="166" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="2.5"/>' +
        '<text x="463" y="308" text-anchor="middle" font-size="16" font-weight="800" fill="#166534">In Series (Safe)</text>' +
        '<text x="463" y="346" text-anchor="middle" font-size="15" fill="#14532d">Limits current safely for</text>' +
        '<text x="463" y="370" text-anchor="middle" font-size="15" fill="#14532d">3V–5V DC &amp; LED specs.</text>';
    } else if (lessonId === 4) {
      const showGap = kf >= 1;
      const showLed = kf >= 2;
      const showResistor = kf >= 3;
      body =
        // Breadboard frame
        '<rect x="48" y="92" width="544" height="278" rx="12" fill="#ffffff" stroke="#0f172a" stroke-width="3.5"/>' +
        // Horizontal + and - power rails
        '<rect x="74" y="108" width="492" height="24" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>' +
        '<text x="92" y="125" font-size="15" font-weight="800" fill="#dc2626">+ Rail (Horizontal)</text>' +
        '<rect x="74" y="330" width="492" height="24" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
        '<text x="92" y="347" font-size="15" font-weight="800" fill="#1d4ed8">− Rail (Horizontal)</text>' +
        // Vertical 5-hole terminal columns (Row 6, Row 10, Row 12, Row 16)
        '<rect x="132" y="150" width="36" height="68" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="272" y="150" width="42" height="68" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>' +
        '<rect x="366" y="150" width="42" height="68" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>' +
        '<rect x="464" y="150" width="36" height="68" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
        '<text x="293" y="146" text-anchor="middle" font-size="13" font-weight="800" fill="#92400e">Row 10</text>' +
        '<text x="387" y="146" text-anchor="middle" font-size="13" font-weight="800" fill="#166534">Row 12</text>' +
        // Lower F-J columns
        '<rect x="132" y="252" width="36" height="64" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="272" y="252" width="42" height="64" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="366" y="252" width="42" height="64" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
        '<rect x="464" y="252" width="36" height="64" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
        // Center isolation gap
        '<rect x="74" y="226" width="492" height="18" rx="3" fill="' +
        (showGap ? "#cbd5e1" : "#e2e8f0") +
        '" stroke="#475569" stroke-width="1.5"/>' +
        '<text x="320" y="239" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">Center Isolation Gap (A-E separated from F-J)</text>' +
        // LED placed across Row 10 (+ Anode) and Row 12 (- Cathode)
        (showLed
          ? '<g>' +
            '<path d="M 320 154 L 320 124 C 320 100, 360 100, 360 124 L 360 154 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/>' +
            '<polyline points="330,154 330,180 293,180" fill="none" stroke="#2563eb" stroke-width="4.5"/>' +
            '<polyline points="350,154 350,180 387,180" fill="none" stroke="#0f172a" stroke-width="4.5"/>' +
            '<circle cx="293" cy="180" r="5.5" fill="#2563eb"/>' +
            '<circle cx="387" cy="180" r="5.5" fill="#0f172a"/>' +
            (kf === 2
              ? '<polygon points="340,94 330,78 350,78" fill="#2563eb" class="anim-bob"/>'
              : "") +
            "</g>"
          : "") +
        // Resistor placed in series from + Rail (x=150 or x=200, y=120) to Row 10 (x=293, y=200)
        (showResistor
          ? '<g>' +
            '<polyline points="172,120 172,200 293,200" fill="none" stroke="#475569" stroke-width="4.5"/>' +
            '<rect x="192" y="186" width="80" height="28" rx="6" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/>' +
            '<rect x="206" y="186" width="8" height="28" fill="#dc2626"/>' +
            '<rect x="222" y="186" width="8" height="28" fill="#dc2626"/>' +
            '<rect x="238" y="186" width="8" height="28" fill="#78350f"/>' +
            '<circle cx="172" cy="120" r="5.5" fill="#dc2626"/>' +
            '<circle cx="293" cy="200" r="5.5" fill="#d97706"/>' +
            (kf === 3
              ? '<polygon points="232,180 222,164 242,164" fill="#d97706" class="anim-bob"/>'
              : "") +
            "</g>"
          : "") +
        '<rect x="48" y="388" width="544" height="56" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>' +
        '<text x="320" y="413" text-anchor="middle" font-size="14" font-weight="700" fill="#1e40af">Row 10 connects Resistor + LED Anode (+). Row 12 holds LED Cathode (−).</text>' +
        '<text x="320" y="433" text-anchor="middle" font-size="13" fill="#334155">Separate rows prevent short-circuiting the LED legs.</text>';
    } else if (lessonId === 5) {
      const showSupplyWires = kf >= 1;
      body =
        // Breadboard with Resistor + LED already seated
        '<rect x="210" y="96" width="390" height="248" rx="10" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="230" y="114" width="350" height="22" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>' +
        '<text x="248" y="130" font-size="14" font-weight="800" fill="#dc2626">+ Rail</text>' +
        '<rect x="230" y="308" width="350" height="22" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
        '<text x="248" y="324" font-size="14" font-weight="800" fill="#1d4ed8">− Rail</text>' +
        '<rect x="392" y="156" width="34" height="66" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>' +
        '<rect x="466" y="156" width="34" height="66" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>' +
        // Seated Resistor & LED
        '<polyline points="300,125 300,192 409,192" fill="none" stroke="#475569" stroke-width="4"/>' +
        '<rect x="318" y="180" width="66" height="24" rx="5" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/>' +
        '<path d="M 426 164 L 426 138 C 426 118, 460 118, 460 138 L 460 164 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/>' +
        '<polyline points="434,164 434,192 409,192" fill="none" stroke="#2563eb" stroke-width="4"/>' +
        '<polyline points="452,164 452,192 483,192" fill="none" stroke="#0f172a" stroke-width="4"/>' +
        // Black jumper from Row 12 to - Rail (visible all keyframes in Lesson 5)
        '<polyline points="483,192 483,319" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="483" cy="192" r="5" fill="#0f172a"/>' +
        '<circle cx="483" cy="319" r="5" fill="#0f172a"/>' +
        // Low-Voltage 3V-5V DC Supply on left
        '<rect x="34" y="150" width="138" height="150" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="46" y="164" width="114" height="122" rx="6" fill="#ffffff"/>' +
        '<text x="103" y="190" text-anchor="middle" font-size="16" font-weight="800" fill="#1d4ed8">3V–5V DC</text>' +
        '<rect x="64" y="206" width="32" height="28" rx="4" fill="#dc2626"/>' +
        '<text x="80" y="226" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff">+</text>' +
        '<rect x="110" y="206" width="32" height="28" rx="4" fill="#0f172a"/>' +
        '<text x="126" y="226" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff">−</text>' +
        '<text x="103" y="266" text-anchor="middle" font-size="13" font-weight="700" fill="#334155">Safe Battery/USB</text>' +
        // Red + wire and Black - wire from Supply to Rails
        (showSupplyWires
          ? '<polyline points="80,206 80,125 230,125" fill="none" stroke="#dc2626" stroke-width="6" stroke-linejoin="round"/>' +
            '<polyline points="126,234 126,319 230,319" fill="none" stroke="#0f172a" stroke-width="6" stroke-linejoin="round"/>'
          : "") +
        // Safety Warning Box
        '<rect x="34" y="376" width="566" height="68" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>' +
        '<text x="317" y="404" text-anchor="middle" font-size="16" font-weight="800" fill="#991b1b">ELECTRICAL SAFETY WARNING</text>' +
        '<text x="317" y="428" text-anchor="middle" font-size="14" font-weight="700" fill="#7f1d1d">Use ONLY a safe 3V–5V DC supply. NEVER connect to household mains outlets.</text>';
    } else {
      // Lesson 6: Completed Circuit + Current Flow + Glowing LED
      body =
        '<rect x="210" y="96" width="390" height="248" rx="10" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="230" y="114" width="350" height="22" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>' +
        '<rect x="230" y="308" width="350" height="22" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
        '<rect x="392" y="156" width="34" height="66" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>' +
        '<rect x="466" y="156" width="34" height="66" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>' +
        // Power supply
        '<rect x="34" y="150" width="138" height="150" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="46" y="164" width="114" height="122" rx="6" fill="#ffffff"/>' +
        '<text x="103" y="192" text-anchor="middle" font-size="16" font-weight="800" fill="#1d4ed8">3V–5V DC</text>' +
        '<rect x="64" y="206" width="32" height="28" rx="4" fill="#dc2626"/>' +
        '<text x="80" y="226" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff">+</text>' +
        '<rect x="110" y="206" width="32" height="28" rx="4" fill="#0f172a"/>' +
        '<text x="126" y="226" text-anchor="middle" font-size="18" font-weight="800" fill="#ffffff">−</text>' +
        '<text x="103" y="266" text-anchor="middle" font-size="13" font-weight="700" fill="#166534">Power: ON</text>' +
        // Closed circuit wires + animated current flow
        '<polyline points="80,206 80,125 300,125 300,192 409,192" fill="none" stroke="#dc2626" stroke-width="5.5"/>' +
        '<polyline points="80,206 80,125 300,125 300,192 409,192" fill="none" stroke="#facc15" stroke-width="3" class="anim-flow"/>' +
        '<polyline points="483,192 483,319 126,319 126,234" fill="none" stroke="#0f172a" stroke-width="5.5"/>' +
        '<polyline points="483,192 483,319 126,319 126,234" fill="none" stroke="#38bdf8" stroke-width="3" class="anim-flow"/>' +
        // Resistor
        '<rect x="318" y="180" width="66" height="24" rx="5" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/>' +
        // Glowing LED
        '<circle cx="443" cy="144" r="42" fill="#fde047" opacity="0.55" class="anim-pulse"/>' +
        '<path d="M 426 164 L 426 138 C 426 118, 460 118, 460 138 L 460 164 Z" fill="#ff4d4d" stroke="#0f172a" stroke-width="2.5"/>' +
        '<polyline points="434,164 434,192 409,192" fill="none" stroke="#2563eb" stroke-width="4"/>' +
        '<polyline points="452,164 452,192 483,192" fill="none" stroke="#0f172a" stroke-width="4"/>' +
        '<text x="443" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#166534">LED GLOWING!</text>' +
        // Final Summary Box
        '<rect x="34" y="376" width="566" height="68" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>' +
        '<text x="317" y="404" text-anchor="middle" font-size="15" font-weight="800" fill="#166534">Complete Series Loop Verified</text>' +
        '<text x="317" y="428" text-anchor="middle" font-size="14" fill="#14532d">+ DC -> 220 Ω Resistor -> Row 10 (+ Anode) -> LED -> Row 12 (− Cathode) -> − DC</text>';
    }

    return header + body + "</svg>";
  }

  window.VideoTutorialController = {
    init: init,
    loadLesson: loadLesson,
    play: play,
    pause: pause,
    togglePlay: togglePlay,
    restart: restart,
    seekTo: seekTo,
    showCompleted: function () {
      markCompleted(true);
    },
    reset: reset,
    isPlaying: function () {
      return state.playing;
    }
  };
})();
