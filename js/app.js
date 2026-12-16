/**
 * app.js
 * Controls lesson state, progress updates, navigation buttons, reset behavior,
 * and MindAR.js + A-Frame camera/tracking integration for AR Circuit Learning.
 */

(function () {
  "use strict";

  // Application state:
  // mode = "ar" or "2d"
  // arStep / videoStep: 0 = welcome, 1..6 = Lesson 1..6, 7 = completed
  // currentStep always mirrors the active mode's step for unified rendering.
  const state = {
    mode: "ar",
    arStep: 0,
    videoStep: 0,
    currentStep: 0,
    highestLessonReached: 0,
    arActive: false,
    arStarting: false,
    arWaitingForScene: false,
    arStage: 0,
    arCustomTitle: null,
    arCustomSubtitle: null,
    ledReversed: false
  };

  // MindAR system controller reference (initialized after A-Frame scene loads)
  let arSystem = null;
  let cancelPendingARWait = null;

  // Concise AR panel prompts mapped to Lessons 1-6 (ASCII-safe for A-Frame default font)
  const AR_LESSON_PROMPTS = {
    1: "Identify LED, resistor, breadboard, wires, and DC power.",
    2: "LED polarity: long leg = Anode (+), short = Cathode (-).",
    3: "220 Ohm resistor limits current in series to protect LED.",
    4: "Place LED (Row 10/12) & resistor in series (+ rail to Row 10).",
    5: "Use only 3V-5V low-voltage DC power (+ and - rails).",
    6: "Check row connections and confirm the LED lights up."
  };

  // 7-stage progressive AR circuit assembly sequence
  const AR_ASSEMBLY_STAGES = {
    0: {
      label: "Overview (All Parts)",
      title: "Welcome to AR Circuit Learning",
      subtitle: "Identify the electronic components."
    },
    1: {
      label: "1. Identify Breadboard",
      title: "Step 1: Breadboard",
      subtitle: "Rows A-E connect vertically; + and - rails run horizontally."
    },
    2: {
      label: "2. Identify LED Terminals",
      title: "Step 2: LED Polarity",
      subtitle: "Long leg = + Anode. Short leg / flat rim = - Cathode."
    },
    3: {
      label: "3. Identify Resistor",
      title: "Step 3: 220 Ohm Resistor",
      subtitle: "Must be wired in series to limit LED current safely."
    },
    4: {
      label: "4. Place LED Correctly",
      title: "Step 4: Place LED on Board",
      subtitle: "Long + Anode in Row 10; short - Cathode in Row 12."
    },
    5: {
      label: "5. Connect Resistor in Series",
      title: "Step 5: Resistor in Series",
      subtitle: "Bridge + Rail to Row 10 so current flows into + Anode."
    },
    6: {
      label: "6. Connect 3V-5V Supply",
      title: "Step 6: Low-Voltage DC Supply",
      subtitle: "Red + wire to + Rail; black - wire from Row 12 to - Rail."
    },
    7: {
      label: "7. Completed Circuit",
      title: "Step 7: Circuit Complete",
      subtitle: "Closed series loop! Correct LED glows; reversed stays OFF."
    }
  };

  // Maps each lesson (1-6) to its matching progressive AR assembly stage
  const LESSON_TO_STAGE = {
    1: 1,
    2: 2,
    3: 3,
    4: 5,
    5: 6,
    6: 7
  };

  // Cached DOM references
  const dom = {};

  /**
   * Initializes DOM references, renders the 6-step list, attaches event listeners,
   * and displays the initial homepage state.
   */
  function initApp() {
    if (!Array.isArray(window.CIRCUIT_LESSONS) || window.CIRCUIT_LESSONS.length === 0) {
      return;
    }

    cacheDomElements();
    renderStepsList();
    bindEvents();
    initARController();
    initVideoTutorial();
    renderCurrentView();
  }

  /**
   * Stores references to frequently accessed page elements.
   */
  function cacheDomElements() {
    dom.startBtn = document.getElementById("start-btn");
    dom.resetTopBtn = document.getElementById("reset-top-btn");
    dom.resetBtn = document.getElementById("reset-btn");
    dom.prevBtn = document.getElementById("prev-btn");
    dom.nextBtn = document.getElementById("next-btn");

    dom.progressStatusText = document.getElementById("progress-status-text");
    dom.progressPercent = document.getElementById("progress-percent");
    dom.progressTrack = document.getElementById("progress-bar-track");
    dom.progressFill = document.getElementById("progress-bar-fill");
    dom.stepsList = document.getElementById("steps-list");

    dom.modeArBtn = document.getElementById("mode-ar-btn");
    dom.mode2dBtn = document.getElementById("mode-2d-btn");
    dom.activeModeBadge = document.getElementById("active-mode-badge");
    dom.arSection = document.getElementById("ar-section");
    dom.videoSection = document.getElementById("video-section");

    dom.arLessonHint = document.getElementById("ar-lesson-hint");
    dom.startArBtn = document.getElementById("start-ar-btn");
    dom.stopArBtn = document.getElementById("stop-ar-btn");
    dom.arStatusPill = document.getElementById("ar-status-pill");
    dom.arTrackingStatus = document.getElementById("ar-tracking-status");
    dom.arErrorBox = document.getElementById("ar-error-box");
    dom.arErrorText = document.getElementById("ar-error-text");
    dom.arViewport = document.getElementById("ar-viewport");
    dom.arSceneTemplate = document.getElementById("ar-scene-template");
    dom.arStageLabel = document.getElementById("ar-stage-label");
    dom.arStagePills = document.getElementById("ar-stage-pills");
    dom.arPolarityToggle = document.getElementById("ar-polarity-toggle");
    dom.arFeedbackNote = document.getElementById("ar-feedback-note");
    cacheARSceneElements();
  }

  /**
   * Caches elements inside the mounted <a-scene>.
   */
  function cacheARSceneElements() {
    dom.arScene = document.getElementById("ar-scene");
    dom.arTarget = document.getElementById("ar-target");
    dom.arPanelTitle = document.getElementById("ar-panel-title");
    dom.arPanelSubtitle = document.getElementById("ar-panel-subtitle");
    dom.arModelBreadboard = document.getElementById("ar-model-breadboard");
    dom.arModelResistor = document.getElementById("ar-model-resistor");
    dom.arModelLed = document.getElementById("ar-model-led");
    dom.arModelPower = document.getElementById("ar-model-power");
    dom.arModelWires = document.getElementById("ar-model-wires");

    dom.arBbRailPlusHighlight = document.getElementById("ar-bb-rail-plus-highlight");
    dom.arBbRailMinusHighlight = document.getElementById("ar-bb-rail-minus-highlight");
    dom.arBbRow10Highlight = document.getElementById("ar-bb-row10-highlight");
    dom.arBbRow12Highlight = document.getElementById("ar-bb-row12-highlight");
    dom.arBreadboardNote = document.getElementById("ar-breadboard-note");
    dom.arResistorGuide = document.getElementById("ar-resistor-guide");

    dom.arLedGlow = document.getElementById("ar-led-glow");
    dom.arLedDome = document.getElementById("ar-led-dome");
    dom.arLedBody = document.getElementById("ar-led-body");
    dom.arLedAnodeHighlight = document.getElementById("ar-led-anode-highlight");
    dom.arLedAnodeCue = document.getElementById("ar-led-anode-cue");
    dom.arLedCathodeCue = document.getElementById("ar-led-cathode-cue");
    dom.arLedPolarityGuide = document.getElementById("ar-led-polarity-guide");
    dom.arLedCorrectCue = document.getElementById("ar-led-correct-cue");
    dom.arLedReverseWarning = document.getElementById("ar-led-reverse-warning");

    dom.arPowerSafetyCue = document.getElementById("ar-power-safety-cue");
    dom.arRoutedWires = document.getElementById("ar-routed-wires");
    dom.arWirePlusRoute = document.getElementById("ar-wire-plus-route");
    dom.arWireMinusRoute = document.getElementById("ar-wire-minus-route");
    dom.arArrowLed = document.getElementById("ar-arrow-led");
    dom.arArrowResistor = document.getElementById("ar-arrow-resistor");
    dom.arCircuitFlow = document.getElementById("ar-circuit-flow");

    dom.lessonBadge = document.getElementById("lesson-badge");
    dom.lessonCounter = document.getElementById("lesson-counter");
    dom.lessonTitle = document.getElementById("lesson-title");
    dom.lessonBody = document.getElementById("lesson-body");
    dom.instructionsSection = document.getElementById("instructions-section");
  }

  /**
   * Builds the six learning step buttons inside the Learning Progress section.
   */
  function renderStepsList() {
    dom.stepsList.innerHTML = "";

    window.CIRCUIT_LESSONS.forEach(function (lesson) {
      const listItem = document.createElement("li");
      listItem.className = "step-item";
      listItem.dataset.step = String(lesson.id);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "step-button";
      button.setAttribute("aria-label", "Open " + lesson.title);

      const numberBadge = document.createElement("span");
      numberBadge.className = "step-number";
      numberBadge.textContent = String(lesson.id);

      const textWrapper = document.createElement("span");
      textWrapper.className = "step-text";

      const stepLabel = document.createElement("span");
      stepLabel.className = "step-label";
      stepLabel.textContent = "Step " + lesson.id;

      const stepTitle = document.createElement("span");
      stepTitle.className = "step-title";
      stepTitle.textContent = lesson.shortTitle;

      textWrapper.appendChild(stepLabel);
      textWrapper.appendChild(stepTitle);
      button.appendChild(numberBadge);
      button.appendChild(textWrapper);
      listItem.appendChild(button);

      // Allow learners to jump directly to a step if they want to review it
      button.addEventListener("click", function () {
        goToStep(lesson.id);
      });

      dom.stepsList.appendChild(listItem);
    });
  }

  /**
   * Connects click handlers to Start Learning, Previous, Next, and Reset Learning buttons.
   */
  function bindEvents() {
    dom.startBtn.addEventListener("click", startLearning);
    dom.prevBtn.addEventListener("click", goToPreviousStep);
    dom.nextBtn.addEventListener("click", goToNextStep);
    dom.resetBtn.addEventListener("click", resetLearning);
    dom.resetTopBtn.addEventListener("click", resetLearning);

    if (dom.modeArBtn) {
      dom.modeArBtn.addEventListener("click", function () {
        switchLearningMode("ar");
      });
    }
    if (dom.mode2dBtn) {
      dom.mode2dBtn.addEventListener("click", function () {
        switchLearningMode("2d");
      });
    }
    if (dom.startArBtn) {
      dom.startArBtn.addEventListener("click", startARCamera);
    }
    if (dom.stopArBtn) {
      dom.stopArBtn.addEventListener("click", stopARCamera);
    }
    if (dom.arStagePills) {
      dom.arStagePills.addEventListener("click", function (event) {
        const pill = event.target.closest(".ar-stage-pill");
        if (!pill) {
          return;
        }
        const stageNum = Number(pill.dataset.stage);
        if (stageNum >= 1 && stageNum <= 7) {
          setARAssemblyStage(stageNum);
        }
      });
    }
    if (dom.arPolarityToggle) {
      dom.arPolarityToggle.addEventListener("click", toggleLedPolarityDemo);
    }
  }

  /**
   * Initializes the 2D animated tutorial controller and keeps its navigation synchronized
   * with the 2D mode's independent lesson progress.
   */
  function initVideoTutorial() {
    if (!window.VideoTutorialController) {
      return;
    }

    window.VideoTutorialController.init({
      onLessonChange: function (lessonId) {
        state.videoStep = lessonId;
        if (state.mode === "2d") {
          state.currentStep = lessonId;
          renderCurrentView({ skipVideoSync: true });
        }
      },
      onComplete: function () {
        const totalLessons = window.CIRCUIT_LESSONS.length;
        state.videoStep = totalLessons + 1;
        if (state.mode === "2d") {
          state.currentStep = state.videoStep;
          renderCurrentView({ skipVideoSync: true });
        }
      }
    });
  }

  /**
   * Switches between Augmented Reality Learning ("ar") and 2D Video Learning ("2d")
   * while preserving separate progress states for each mode.
   */
  function switchLearningMode(newMode) {
    if (newMode !== "ar" && newMode !== "2d") {
      return;
    }

    if (state.mode === "2d" && newMode !== "2d" && window.VideoTutorialController) {
      window.VideoTutorialController.pause();
    }

    state.mode = newMode;
    state.currentStep = newMode === "2d" ? state.videoStep : state.arStep;

    if (dom.modeArBtn) {
      const isAr = newMode === "ar";
      dom.modeArBtn.classList.toggle("is-active", isAr);
      dom.modeArBtn.setAttribute("aria-pressed", String(isAr));
    }
    if (dom.mode2dBtn) {
      const is2d = newMode === "2d";
      dom.mode2dBtn.classList.toggle("is-active", is2d);
      dom.mode2dBtn.setAttribute("aria-pressed", String(is2d));
    }
    if (dom.activeModeBadge) {
      dom.activeModeBadge.textContent =
        newMode === "2d" ? "Mode: 2D Video Tutorial" : "Mode: Augmented Reality";
    }
    if (dom.arSection) {
      dom.arSection.hidden = newMode !== "ar";
    }
    if (dom.videoSection) {
      dom.videoSection.hidden = newMode !== "2d";
    }

    renderCurrentView();
  }

  /**
   * Starts the learning flow at Lesson 1 in the active mode.
   */
  function startLearning() {
    goToStep(1, { autoPlayVideo: state.mode === "2d" });
    dom.instructionsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /**
   * Navigates directly to a given step (0 = welcome, 1..6 = lessons, 7 = completion)
   * within the currently selected learning mode.
   */
  function goToStep(stepNumber, options) {
    const totalLessons = window.CIRCUIT_LESSONS.length;
    const clampedStep = Math.max(0, Math.min(stepNumber, totalLessons + 1));

    if (state.mode === "2d") {
      state.videoStep = clampedStep;
    } else {
      state.arStep = clampedStep;
    }
    state.currentStep = clampedStep;

    if (clampedStep >= 1 && clampedStep <= totalLessons) {
      state.highestLessonReached = Math.max(state.highestLessonReached, clampedStep);
    } else if (clampedStep === totalLessons + 1) {
      state.highestLessonReached = totalLessons;
    }

    renderCurrentView(options);
  }

  /**
   * Moves backward by one step.
   */
  function goToPreviousStep() {
    if (state.currentStep > 1) {
      goToStep(state.currentStep - 1);
    }
  }

  /**
   * Moves forward to the next lesson, or shows the completion message after Lesson 6.
   */
  function goToNextStep() {
    const totalLessons = window.CIRCUIT_LESSONS.length;
    if (state.currentStep >= 1 && state.currentStep <= totalLessons) {
      goToStep(state.currentStep + 1);
    }
  }

  /**
   * Resets progress for the active learning mode and returns to Step 0.
   */
  function resetLearning() {
    if (state.mode === "2d") {
      state.videoStep = 0;
      state.currentStep = 0;
      if (window.VideoTutorialController) {
        window.VideoTutorialController.reset();
      }
    } else {
      state.arStep = 0;
      state.currentStep = 0;
      state.highestLessonReached = 0;
      state.arStage = 0;
      state.arCustomTitle = null;
      state.arCustomSubtitle = null;
      state.ledReversed = false;
    }
    renderCurrentView();
  }

  /**
   * Synchronizes the progress bar, step highlights, active mode viewport (AR or 2D),
   * lesson instructions, and button states with the current state.
   */
  function renderCurrentView(options) {
    const opts = options || {};
    const totalLessons = window.CIRCUIT_LESSONS.length;

    updateProgressIndicator(totalLessons);
    updateStepHighlights();
    updateNavigationButtons(totalLessons);

    if (state.mode === "2d" && !opts.skipVideoSync && window.VideoTutorialController) {
      if (state.videoStep === 0) {
        window.VideoTutorialController.reset();
      } else if (state.videoStep > totalLessons) {
        window.VideoTutorialController.showCompleted();
      } else {
        window.VideoTutorialController.loadLesson(state.videoStep, Boolean(opts.autoPlayVideo));
      }
    }

    if (state.currentStep === 0) {
      renderWelcomeView();
      if (state.mode === "ar") {
        updateARPlaceholder(null);
      }
      return;
    }

    if (state.currentStep > totalLessons) {
      renderCompletionView();
      if (state.mode === "ar") {
        updateARPlaceholder("completed");
      }
      return;
    }

    const activeLesson = window.CIRCUIT_LESSONS[state.currentStep - 1];
    renderLessonView(activeLesson, totalLessons);
    if (state.mode === "ar") {
      updateARPlaceholder(activeLesson);
    }
  }

  /**
   * Updates the progress bar, percentage label, and status text for the active mode.
   */
  function updateProgressIndicator(totalLessons) {
    let completedCount = 0;

    if (state.currentStep > totalLessons) {
      completedCount = totalLessons;
    } else if (state.currentStep > 1) {
      completedCount = state.currentStep - 1;
    }

    const percent = Math.round((completedCount / totalLessons) * 100);
    const modePrefix = state.mode === "2d" ? "2D Video Mode" : "AR Mode";

    dom.progressFill.style.width = percent + "%";
    dom.progressPercent.textContent = percent + "%";
    dom.progressTrack.setAttribute("aria-valuenow", String(completedCount));

    if (state.currentStep === 0) {
      dom.progressStatusText.textContent =
        modePrefix + " — Ready to begin (0 of " + totalLessons + " lessons completed)";
    } else if (state.currentStep > totalLessons) {
      dom.progressStatusText.textContent =
        modePrefix + " — All " + totalLessons + " of " + totalLessons + " lessons completed!";
    } else {
      dom.progressStatusText.textContent =
        modePrefix + " — Currently on Lesson " + state.currentStep + " of " + totalLessons +
        " (" + completedCount + " completed)";
    }
  }

  /**
   * Highlights the active lesson in the Six Learning Steps list and marks finished steps.
   */
  function updateStepHighlights() {
    const items = dom.stepsList.querySelectorAll(".step-item");

    items.forEach(function (item) {
      const stepNum = Number(item.dataset.step);
      const button = item.querySelector(".step-button");

      item.classList.remove("is-current", "is-completed");
      button.removeAttribute("aria-current");

      if (state.currentStep === stepNum) {
        item.classList.add("is-current");
        button.setAttribute("aria-current", "step");
      } else if (state.currentStep > stepNum) {
        item.classList.add("is-completed");
      }
    });
  }

  /**
   * Enables or disables Previous, Next, and Start Learning buttons based on state.
   */
  function updateNavigationButtons(totalLessons) {
    if (state.currentStep === 0) {
      dom.startBtn.textContent = "Start Learning";
      dom.prevBtn.disabled = true;
      dom.nextBtn.disabled = true;
      dom.nextBtn.textContent = "Next →";
      return;
    }

    if (state.currentStep > totalLessons) {
      dom.startBtn.textContent = "Restart from Lesson 1";
      dom.prevBtn.disabled = false;
      dom.nextBtn.disabled = true;
      dom.nextBtn.textContent = "Completed";
      return;
    }

    dom.startBtn.textContent = "Restart from Lesson 1";
    dom.prevBtn.disabled = state.currentStep <= 1;
    dom.nextBtn.disabled = false;
    dom.nextBtn.textContent =
      state.currentStep === totalLessons ? "Finish Lesson 6 →" : "Next →";
  }

  /**
   * Renders the initial welcome message before Lesson 1 starts.
   */
  function renderWelcomeView() {
    dom.lessonBadge.textContent = "Introduction";
    dom.lessonCounter.textContent = "Not Started";
    dom.lessonTitle.textContent = "Welcome to Basic Electronic Circuit Assembly";

    dom.lessonBody.innerHTML = "";

    const summary = document.createElement("p");
    summary.className = "lesson-summary";
    summary.textContent =
      "In this module, you will learn six core steps to safely build and test a basic LED circuit using a breadboard, resistor, jumper wires, and a low-voltage DC power source.";
    dom.lessonBody.appendChild(summary);

    const guideBox = document.createElement("div");
    guideBox.className = "info-box";

    const guideHeading = document.createElement("h3");
    guideHeading.textContent = "How to Use This Guide";
    guideBox.appendChild(guideHeading);

    const guideList = document.createElement("ul");
    guideList.className = "instruction-list";

    const instructions = [
      "Press Start Learning to open Lesson 1.",
      "Read each instruction carefully before placing components.",
      "Use Previous and Next to move between lessons.",
      "Use Reset Learning at any time to start over from the beginning."
    ];

    instructions.forEach(function (text) {
      const li = document.createElement("li");
      li.textContent = text;
      guideList.appendChild(li);
    });

    guideBox.appendChild(guideList);
    dom.lessonBody.appendChild(guideBox);
  }

  /**
   * Renders the active lesson's components, step-by-step instructions, optional diagram, and callout.
   */
  function renderLessonView(lesson, totalLessons) {
    dom.lessonBadge.textContent = "Lesson " + lesson.id;
    dom.lessonCounter.textContent = "Step " + lesson.id + " of " + totalLessons;
    dom.lessonTitle.textContent = lesson.title;

    dom.lessonBody.innerHTML = "";

    // Summary paragraph
    const summary = document.createElement("p");
    summary.className = "lesson-summary";
    summary.textContent = lesson.summary;
    dom.lessonBody.appendChild(summary);

    // Optional component cards (used in Lesson 1)
    if (Array.isArray(lesson.components) && lesson.components.length > 0) {
      const grid = document.createElement("div");
      grid.className = "component-grid";

      lesson.components.forEach(function (comp) {
        const card = document.createElement("div");
        card.className = "component-card";

        const title = document.createElement("strong");
        title.textContent = comp.name;

        const desc = document.createElement("p");
        desc.textContent = comp.description;

        card.appendChild(title);
        card.appendChild(desc);
        grid.appendChild(card);
      });

      dom.lessonBody.appendChild(grid);
    }

    // Optional inline educational SVG diagram (used in Lessons 2 and 4)
    if (lesson.diagramType) {
      const diagramBox = createLessonDiagram(lesson.diagramType, lesson.diagramCaption);
      if (diagramBox) {
        dom.lessonBody.appendChild(diagramBox);
      }
    }

    // Main instruction list
    const stepsBox = document.createElement("div");
    stepsBox.className = "info-box";

    const stepsHeading = document.createElement("h3");
    stepsHeading.textContent = lesson.stepsHeading || "Step-by-Step Instructions";
    stepsBox.appendChild(stepsHeading);

    const list = document.createElement("ol");
    list.className = "instruction-list";

    lesson.steps.forEach(function (stepText) {
      const li = document.createElement("li");
      li.textContent = stepText;
      list.appendChild(li);
    });

    stepsBox.appendChild(list);
    dom.lessonBody.appendChild(stepsBox);

    // Optional safety or tip callout
    if (lesson.callout) {
      const callout = document.createElement("div");
      callout.className = "callout callout-" + lesson.callout.type;

      const calloutTitle = document.createElement("h3");
      calloutTitle.textContent = lesson.callout.title;

      const calloutText = document.createElement("p");
      calloutText.textContent = lesson.callout.text;

      callout.appendChild(calloutTitle);
      callout.appendChild(calloutText);
      dom.lessonBody.appendChild(callout);
    }
  }

  /**
   * Renders the completion message after the learner finishes Lesson 6.
   */
  function renderCompletionView() {
    dom.lessonBadge.textContent = "Module Complete";
    dom.lessonCounter.textContent = "6 of 6 Completed";
    dom.lessonTitle.textContent = "Congratulations! You Completed All 6 Lessons";

    dom.lessonBody.innerHTML = "";

    const successCallout = document.createElement("div");
    successCallout.className = "callout callout-success";

    const successTitle = document.createElement("h3");
    successTitle.textContent = "Basic LED Circuit Module Finished";

    const successText = document.createElement("p");
    successText.textContent =
      "You have reviewed how to identify electronic components, check LED polarity, limit current with a resistor, build a breadboard circuit, connect a safe low-voltage DC power supply, and test your circuit.";

    successCallout.appendChild(successTitle);
    successCallout.appendChild(successText);
    dom.lessonBody.appendChild(successCallout);

    const nextBox = document.createElement("div");
    nextBox.className = "info-box";

    const nextHeading = document.createElement("h3");
    nextHeading.textContent = "What You Can Do Next";

    const nextList = document.createElement("ul");
    nextList.className = "instruction-list";

    [
      "Click Previous to review Lesson 6 or click any step above to revisit a topic.",
      "Click Reset Learning to return to the beginning of the module."
    ].forEach(function (text) {
      const li = document.createElement("li");
      li.textContent = text;
      nextList.appendChild(li);
    });

    nextBox.appendChild(nextHeading);
    nextBox.appendChild(nextList);
    dom.lessonBody.appendChild(nextBox);
  }

  /**
   * Synchronizes the AR placeholder message and the 3D A-Frame instructional panel
   * with the active lesson state.
   */
  function updateARPlaceholder(lessonOrStatus) {
    updateARPanelForStep(lessonOrStatus);

    if (!dom.arLessonHint) {
      return;
    }

    if (lessonOrStatus === null) {
      dom.arLessonHint.textContent =
        "Click Start AR Camera to open your camera and scan the printed circuit marker.";
      return;
    }

    if (lessonOrStatus === "completed") {
      dom.arLessonHint.textContent =
        "All 6 lessons completed! You can still scan the marker to review the 3D circuit guide.";
      return;
    }

    dom.arLessonHint.textContent =
      "Lesson " + lessonOrStatus.id + ": Click Start AR Camera to view the AR guide for " + lessonOrStatus.shortTitle + ".";
  }

  /**
   * Mounts the <a-scene> template once A-Frame and MindAR are both registered,
   * avoiding premature custom-element upgrades while libraries are still loading.
   */
  function mountARSceneIfReady() {
    if (dom.arScene) {
      return true;
    }

    if (
      typeof window.AFRAME === "undefined" ||
      !window.AFRAME.systems ||
      !window.AFRAME.systems["mindar-image-system"]
    ) {
      return false;
    }

    if (!dom.arViewport || !dom.arSceneTemplate) {
      return false;
    }

    const fragment = dom.arSceneTemplate.content.cloneNode(true);
    dom.arViewport.appendChild(fragment);
    cacheARSceneElements();
    bindARSceneEvents();

    // Ensure the mounted 3D scene reflects the active lesson/stage & polarity toggle
    applyARStage(state.arStage, state.arCustomTitle, state.arCustomSubtitle);

    return Boolean(dom.arScene);
  }

  /**
   * Initializes MindAR.js + A-Frame event listeners without requesting camera permission on page load.
   */
  function initARController() {
    if (mountARSceneIfReady()) {
      return;
    }

    document.addEventListener(
      "ar-libraries-ready",
      function () {
        mountARSceneIfReady();
      },
      { once: true }
    );
  }

  /**
   * Binds lifecycle and marker tracking listeners onto the mounted <a-scene>.
   */
  function bindARSceneEvents() {
    if (!dom.arScene || dom.arScene.dataset.eventsBound === "true") {
      return;
    }
    dom.arScene.dataset.eventsBound = "true";

    function attachMindARSystem() {
      if (dom.arScene.systems && dom.arScene.systems["mindar-image-system"]) {
        arSystem = dom.arScene.systems["mindar-image-system"];
      }
    }

    if (dom.arScene.hasLoaded) {
      attachMindARSystem();
    } else {
      dom.arScene.addEventListener("loaded", attachMindARSystem);
    }

    // Fired once MindAR finishes opening the camera and loading targets.mind
    dom.arScene.addEventListener("arReady", function () {
      state.arActive = true;
      state.arStarting = false;
      setTrackingStatus("Waiting for marker", "is-waiting", "Scanning");
      if (dom.modeArBtn) {
      dom.modeArBtn.addEventListener("click", function () {
        switchLearningMode("ar");
      });
    }
    if (dom.mode2dBtn) {
      dom.mode2dBtn.addEventListener("click", function () {
        switchLearningMode("2d");
      });
    }
    if (dom.startArBtn) {
        dom.startArBtn.disabled = true;
        dom.startArBtn.textContent = "AR Camera Active";
      }
      if (dom.stopArBtn) {
        dom.stopArBtn.hidden = false;
      }
    });

    // Fired when camera permission is denied, camera fails, or targets.mind cannot load
    dom.arScene.addEventListener("arError", function (event) {
      const detail = event && event.detail ? event.detail.error : "";
      let message = "Unable to start AR camera tracking.";

      if (detail === "VIDEO_FAIL") {
        message =
          "Camera access was denied or no camera was found. Please allow camera permission in your browser settings and try again.";
      } else if (window.location.protocol === "file:") {
        message =
          "MindAR cannot load targets.mind or access the camera directly via file://. Please run a local server (localhost) or host over HTTPS.";
      } else if (detail) {
        message = "AR initialization error (" + detail + "). Please check camera permissions and reload the page.";
      }

      handleARFailure(message, "Camera unavailable");
    });

    // Marker target index 0 recognition events
    if (dom.arTarget) {
      dom.arTarget.addEventListener("targetFound", function () {
        setTrackingStatus("Marker detected", "is-detected", "Marker detected");
      });

      dom.arTarget.addEventListener("targetLost", function () {
        if (state.arActive) {
          setTrackingStatus("Marker lost", "is-lost", "Marker lost");
        }
      });
    }
  }

  /**
   * Starts the MindAR camera session only when requested by the user clicking Start AR Camera.
   * Prevents duplicate startup attempts and checks A-Frame, MindAR, and scene readiness separately.
   */
  function startARCamera() {
    if (state.arActive || state.arStarting || state.arWaitingForScene) {
      return;
    }

    clearARError();

    if (window.location.protocol === "file:") {
      showARError(
        "AR tracking cannot start when opened via file://. Please run the project using a local web server (http://localhost) or HTTPS."
      );
      setTrackingStatus("Requires localhost or HTTPS", "is-error", "Camera error");
      return;
    }

    if (!window.isSecureContext) {
      showARError(
        "Camera access requires a secure context (HTTPS or localhost). On a smartphone, please open this page via HTTPS (such as GitHub Pages)."
      );
      setTrackingStatus("HTTPS required", "is-error", "Camera error");
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showARError("Your browser does not support camera access (getUserMedia). Please use Chrome on Android or a modern desktop browser.");
      setTrackingStatus("Camera unsupported", "is-error", "Camera error");
      return;
    }

    // If CDN scripts are still actively downloading, wait for them instead of failing prematurely
    const loader = window.__AR_LOADER__;
    if (loader && loader.loading && !loader.aframeFailed && !loader.mindarFailed) {
      waitForARLibraries();
      return;
    }

    validateAndStartAR();
  }

  /**
   * Waits for the head CDN loader to finish before validating A-Frame and MindAR.
   */
  function waitForARLibraries() {
    state.arWaitingForScene = true;
    if (dom.modeArBtn) {
      dom.modeArBtn.addEventListener("click", function () {
        switchLearningMode("ar");
      });
    }
    if (dom.mode2dBtn) {
      dom.mode2dBtn.addEventListener("click", function () {
        switchLearningMode("2d");
      });
    }
    if (dom.startArBtn) {
      dom.startArBtn.disabled = true;
      dom.startArBtn.textContent = "Loading AR Libraries...";
    }
    setTrackingStatus("Loading AR libraries...", "is-waiting", "Loading");

    function cleanup() {
      document.removeEventListener("ar-libraries-ready", onDone);
      document.removeEventListener("ar-libraries-error", onDone);
      clearTimeout(timeoutId);
      cancelPendingARWait = null;
    }

    function onDone() {
      cleanup();
      state.arWaitingForScene = false;
      validateAndStartAR();
    }

    const timeoutId = setTimeout(function () {
      cleanup();
      state.arWaitingForScene = false;
      validateAndStartAR();
    }, 15000);

    cancelPendingARWait = cleanup;
    document.addEventListener("ar-libraries-ready", onDone, { once: true });
    document.addEventListener("ar-libraries-error", onDone, { once: true });
  }

  /**
   * Distinguishes A-Frame availability, MindAR registration, and A-Frame scene readiness.
   */
  function validateAndStartAR() {
    // (a) Check A-Frame global object
    if (typeof window.AFRAME === "undefined") {
      handleARFailure(
        "A-Frame 3D library failed to load. Please check your internet connection and reload the page.",
        "A-Frame unavailable"
      );
      return;
    }

    // (b) Check MindAR image tracking system registration
    if (!window.AFRAME.systems || !window.AFRAME.systems["mindar-image-system"]) {
      handleARFailure(
        "MindAR image tracking library failed to load. Please check your internet connection and reload the page.",
        "MindAR unavailable"
      );
      return;
    }

    // Ensure <a-scene> is mounted now that both libraries are verified
    mountARSceneIfReady();

    if (dom.arScene && dom.arScene.systems && dom.arScene.systems["mindar-image-system"]) {
      arSystem = dom.arScene.systems["mindar-image-system"];
    }

    // (c) Both libraries are ready; if <a-scene> is still initializing, wait for its loaded event
    if (!dom.arScene || !dom.arScene.hasLoaded || !arSystem) {
      waitForSceneAndStart();
      return;
    }

    beginMindARSession();
  }

  /**
   * Waits for <a-scene> to emit 'loaded' when both A-Frame and MindAR are ready.
   */
  function waitForSceneAndStart() {
    if (!dom.arScene) {
      handleARFailure("AR scene container is missing from the page.", "Scene unavailable");
      return;
    }

    state.arWaitingForScene = true;
    if (dom.modeArBtn) {
      dom.modeArBtn.addEventListener("click", function () {
        switchLearningMode("ar");
      });
    }
    if (dom.mode2dBtn) {
      dom.mode2dBtn.addEventListener("click", function () {
        switchLearningMode("2d");
      });
    }
    if (dom.startArBtn) {
      dom.startArBtn.disabled = true;
      dom.startArBtn.textContent = "Initializing AR Scene...";
    }
    setTrackingStatus("Initializing AR scene...", "is-waiting", "Initializing");

    function cleanup() {
      dom.arScene.removeEventListener("loaded", onSceneLoaded);
      clearTimeout(timeoutId);
      cancelPendingARWait = null;
    }

    function onSceneLoaded() {
      cleanup();
      state.arWaitingForScene = false;
      arSystem = dom.arScene.systems ? dom.arScene.systems["mindar-image-system"] : null;

      if (!arSystem) {
        handleARFailure(
          "AR scene initialized, but the MindAR tracking system could not attach. Please reload the page.",
          "MindAR unavailable"
        );
        return;
      }

      beginMindARSession();
    }

    const timeoutId = setTimeout(function () {
      cleanup();
      handleARFailure(
        "The AR scene took too long to initialize. Please reload the page and try again.",
        "Scene timeout"
      );
    }, 12000);

    cancelPendingARWait = cleanup;
    dom.arScene.addEventListener("loaded", onSceneLoaded, { once: true });
  }

  /**
   * Reveals the embedded A-Frame viewport and starts MindAR camera tracking.
   */
  function beginMindARSession() {
    if (state.arActive || state.arStarting || !arSystem) {
      return;
    }

    state.arStarting = true;
    if (dom.modeArBtn) {
      dom.modeArBtn.addEventListener("click", function () {
        switchLearningMode("ar");
      });
    }
    if (dom.mode2dBtn) {
      dom.mode2dBtn.addEventListener("click", function () {
        switchLearningMode("2d");
      });
    }
    if (dom.startArBtn) {
      dom.startArBtn.disabled = true;
      dom.startArBtn.textContent = "Starting Camera...";
    }

    dom.arViewport.classList.add("is-ar-active");
    dom.arScene.classList.remove("is-hidden");
    setTrackingStatus("Requesting camera permission...", "is-waiting", "Starting");

    try {
      const startResult = arSystem.start();
      if (startResult && typeof startResult.catch === "function") {
        startResult.catch(function (err) {
          const errMsg = err && err.name === "NotAllowedError"
            ? "Camera permission was denied. Please allow camera access and click Start AR Camera again."
            : "Could not start the AR camera. Please check browser permissions and try again.";
          handleARFailure(errMsg, "Camera unavailable");
        });
      }
    } catch (error) {
      handleARFailure(
        "Could not start AR tracking: " + (error && error.message ? error.message : "Unknown error"),
        "Camera unavailable"
      );
    }
  }

  /**
   * Stops the active MindAR camera session and restores the viewport placeholder.
   */
  function stopARCamera() {
    if (typeof cancelPendingARWait === "function") {
      cancelPendingARWait();
    }

    if (arSystem && (state.arActive || state.arStarting)) {
      try {
        arSystem.stop();
      } catch (_) {
        // Ignore stop errors if stream was already closed
      }
    }

    state.arActive = false;
    state.arStarting = false;
    state.arWaitingForScene = false;
    if (dom.arScene) {
      dom.arScene.classList.add("is-hidden");
    }
    if (dom.arViewport) {
      dom.arViewport.classList.remove("is-ar-active");
    }

    if (dom.modeArBtn) {
      dom.modeArBtn.addEventListener("click", function () {
        switchLearningMode("ar");
      });
    }
    if (dom.mode2dBtn) {
      dom.mode2dBtn.addEventListener("click", function () {
        switchLearningMode("2d");
      });
    }
    if (dom.startArBtn) {
      dom.startArBtn.disabled = false;
      dom.startArBtn.textContent = "Start AR Camera";
    }
    if (dom.stopArBtn) {
      dom.stopArBtn.hidden = true;
    }

    setTrackingStatus("Camera stopped", "is-idle", "Camera off");
  }

  /**
   * Resets UI controls and displays an understandable error message if AR startup fails.
   */
  function handleARFailure(message, statusLabel) {
    if (typeof cancelPendingARWait === "function") {
      cancelPendingARWait();
    }

    state.arActive = false;
    state.arStarting = false;
    state.arWaitingForScene = false;

    if (dom.arScene) {
      dom.arScene.classList.add("is-hidden");
    }
    if (dom.arViewport) {
      dom.arViewport.classList.remove("is-ar-active");
    }
    if (dom.modeArBtn) {
      dom.modeArBtn.addEventListener("click", function () {
        switchLearningMode("ar");
      });
    }
    if (dom.mode2dBtn) {
      dom.mode2dBtn.addEventListener("click", function () {
        switchLearningMode("2d");
      });
    }
    if (dom.startArBtn) {
      dom.startArBtn.disabled = false;
      dom.startArBtn.textContent = "Start AR Camera";
    }
    if (dom.stopArBtn) {
      dom.stopArBtn.hidden = true;
    }

    showARError(message);
    setTrackingStatus(statusLabel || "Camera unavailable", "is-error", "Camera error");
  }

  /**
   * Updates the visible tracking status badge and header status pill.
   */
  function setTrackingStatus(statusText, statusClass, pillText) {
    if (dom.arTrackingStatus) {
      dom.arTrackingStatus.textContent = statusText;
      dom.arTrackingStatus.className = "ar-tracking-value " + statusClass;
    }
    if (dom.arStatusPill && pillText) {
      dom.arStatusPill.textContent = pillText;
    }
  }

  function showARError(message) {
    if (dom.arErrorBox && dom.arErrorText) {
      dom.arErrorText.textContent = message;
      dom.arErrorBox.hidden = false;
    }
  }

  function clearARError() {
    if (dom.arErrorBox && dom.arErrorText) {
      dom.arErrorText.textContent = "";
      dom.arErrorBox.hidden = true;
    }
  }

  /**
   * Sets a specific 1-7 progressive assembly stage from the AR Assembly Guide pills.
   */
  function setARAssemblyStage(stageNumber) {
    state.arStage = Math.max(0, Math.min(7, stageNumber));
    const stageInfo = AR_ASSEMBLY_STAGES[state.arStage] || AR_ASSEMBLY_STAGES[0];
    applyARStage(state.arStage, stageInfo.title, stageInfo.subtitle);
  }

  /**
   * Toggles the conceptual reversed-LED orientation test for polarity learning.
   */
  function toggleLedPolarityDemo() {
    state.ledReversed = !state.ledReversed;
    if (state.arStage !== 2 && state.arStage !== 4 && state.arStage !== 7) {
      state.arStage = 2;
    }
    const stageInfo = AR_ASSEMBLY_STAGES[state.arStage] || AR_ASSEMBLY_STAGES[2];
    applyARStage(state.arStage, stageInfo.title, stageInfo.subtitle);
  }

  /**
   * Helper to update an A-Frame element attribute safely when present.
   */
  function setEntityAttr(el, attr, value) {
    if (el) {
      el.setAttribute(attr, value);
    }
  }

  /**
   * Updates the 3D A-Frame instructional panel, progressive component visibility,
   * placement coordinates, highlights, arrows, and polarity feedback.
   */
  function updateARPanelForStep(lessonOrStatus) {
    let targetStage = 0;
    let titleText = AR_ASSEMBLY_STAGES[0].title;
    let subtitleText = AR_ASSEMBLY_STAGES[0].subtitle;

    if (lessonOrStatus === "completed") {
      targetStage = 7;
      titleText = "All 6 Lessons Completed";
      subtitleText = "Circuit complete! Press Reset Learning to restart.";
    } else if (lessonOrStatus && typeof lessonOrStatus === "object") {
      targetStage = LESSON_TO_STAGE[lessonOrStatus.id] || 0;
      titleText = "Lesson " + lessonOrStatus.id + ": " + lessonOrStatus.shortTitle;
      subtitleText = AR_LESSON_PROMPTS[lessonOrStatus.id] || lessonOrStatus.summary;
    }

    state.arStage = targetStage;
    applyARStage(targetStage, titleText, subtitleText);
  }

  /**
   * Updates the AR stage pills, polarity test UI, and all 3D A-Frame scene entities.
   */
  function applyARStage(stageNum, customTitle, customSubtitle) {
    state.arCustomTitle = customTitle || null;
    state.arCustomSubtitle = customSubtitle || null;

    const stageInfo = AR_ASSEMBLY_STAGES[stageNum] || AR_ASSEMBLY_STAGES[0];
    const titleText = customTitle || stageInfo.title;
    let subtitleText = customSubtitle || stageInfo.subtitle;

    if (state.ledReversed && (stageNum === 2 || stageNum === 4 || stageNum === 7)) {
      subtitleText = "WARNING: Reversed LED blocks current and stays OFF!";
    }

    // Update HTML AR Assembly Guide pills & polarity feedback
    if (dom.arStageLabel) {
      dom.arStageLabel.textContent = stageInfo.label;
    }
    if (dom.arStagePills) {
      const pills = dom.arStagePills.querySelectorAll(".ar-stage-pill");
      pills.forEach(function (pill) {
        const pillStage = Number(pill.dataset.stage);
        pill.classList.remove("is-active", "is-done");
        if (pillStage === stageNum) {
          pill.classList.add("is-active");
          pill.setAttribute("aria-pressed", "true");
        } else {
          pill.setAttribute("aria-pressed", "false");
          if (stageNum > 0 && pillStage < stageNum) {
            pill.classList.add("is-done");
          }
        }
      });
    }
    if (dom.arPolarityToggle) {
      dom.arPolarityToggle.setAttribute("aria-pressed", String(state.ledReversed));
      dom.arPolarityToggle.textContent = state.ledReversed ? "Restore Correct LED" : "Test Reversed LED";
    }
    if (dom.arFeedbackNote) {
      if (state.ledReversed) {
        dom.arFeedbackNote.textContent = "Reversed LED: Cathode (-) faces + path -> LED stays OFF!";
        dom.arFeedbackNote.classList.add("is-warning");
      } else {
        dom.arFeedbackNote.textContent = "Polarity: Correct (+ Anode faces positive path)";
        dom.arFeedbackNote.classList.remove("is-warning");
      }
    }

    if (!dom.arPanelTitle || !dom.arPanelSubtitle) {
      return;
    }

    dom.arPanelTitle.setAttribute("value", titleText);
    dom.arPanelSubtitle.setAttribute("value", subtitleText);

    // Default Overview (Stage 0) and Lesson 1 (Stage 1): all 5 kit parts separated & visible
    const isOverviewOrStage1 = stageNum === 0 || stageNum === 1;
    const showBreadboard = isOverviewOrStage1 || stageNum >= 4;
    const showLed = isOverviewOrStage1 || stageNum === 2 || stageNum >= 4;
    const showResistor = isOverviewOrStage1 || stageNum === 3 || stageNum >= 5;
    const showPower = isOverviewOrStage1 || stageNum >= 6;
    const showWires = isOverviewOrStage1;

    setEntityAttr(dom.arModelBreadboard, "visible", showBreadboard);
    setEntityAttr(dom.arModelLed, "visible", showLed);
    setEntityAttr(dom.arModelResistor, "visible", showResistor);
    setEntityAttr(dom.arModelPower, "visible", showPower);
    setEntityAttr(dom.arModelWires, "visible", showWires);

    // Breadboard positioning & rail/row highlights
    setEntityAttr(dom.arModelBreadboard, "position", "0 -0.08 0.03");
    setEntityAttr(
      dom.arModelBreadboard,
      "scale",
      stageNum === 1 ? "1.12 1.12 1.12" : stageNum >= 4 && stageNum <= 6 ? "1.06 1.06 1.06" : "1 1 1"
    );
    setEntityAttr(dom.arBreadboardNote, "visible", stageNum === 1 || stageNum === 4 || stageNum === 5);
    setEntityAttr(dom.arBbRow10Highlight, "visible", stageNum >= 4);
    setEntityAttr(dom.arBbRow12Highlight, "visible", stageNum >= 4);
    setEntityAttr(dom.arBbRailPlusHighlight, "visible", stageNum === 1 || stageNum >= 5);
    setEntityAttr(dom.arBbRailMinusHighlight, "visible", stageNum === 1 || stageNum >= 6);

    // LED positioning, polarity indicators, reversed warning, and glow state
    if (stageNum === 2) {
      setEntityAttr(dom.arModelLed, "position", "0 0.06 0.11");
      setEntityAttr(dom.arModelLed, "scale", "1.4 1.4 1.4");
    } else if (stageNum >= 4) {
      // Seated over Row 10 (Anode +) and Row 12 (Cathode -) on the breadboard
      setEntityAttr(dom.arModelLed, "position", "0 0.055 0.085");
      setEntityAttr(dom.arModelLed, "scale", stageNum === 4 || stageNum === 7 ? "1.12 1.12 1.12" : "1 1 1");
    } else {
      setEntityAttr(dom.arModelLed, "position", "0.16 0.08 0.08");
      setEntityAttr(dom.arModelLed, "scale", "1 1 1");
    }

    const showPolarityCues = stageNum === 2 || stageNum === 4;
    setEntityAttr(dom.arLedAnodeCue, "visible", stageNum === 2);
    setEntityAttr(dom.arLedCathodeCue, "visible", stageNum === 2);
    setEntityAttr(dom.arLedAnodeHighlight, "visible", showPolarityCues && !state.ledReversed);
    setEntityAttr(dom.arLedPolarityGuide, "visible", showPolarityCues || (stageNum === 7 && state.ledReversed));
    setEntityAttr(dom.arLedCorrectCue, "visible", !state.ledReversed);
    setEntityAttr(dom.arLedReverseWarning, "visible", state.ledReversed);
    setEntityAttr(dom.arModelLed, "rotation", state.ledReversed ? "0 180 0" : "0 0 0");

    // Completed circuit LED glow (Stage 7) — active only when polarity is correct
    const isCircuitLit = stageNum === 7 && !state.ledReversed;
    setEntityAttr(dom.arLedGlow, "visible", isCircuitLit);
    setEntityAttr(dom.arLedDome, "color", isCircuitLit ? "#ff4d4d" : state.ledReversed ? "#7f1d1d" : "#ef4444");
    setEntityAttr(dom.arLedBody, "color", isCircuitLit ? "#ff4d4d" : state.ledReversed ? "#7f1d1d" : "#ef4444");

    // Resistor positioning & series current-limiting cue
    if (stageNum === 3) {
      setEntityAttr(dom.arModelResistor, "position", "0 0.04 0.11");
      setEntityAttr(dom.arModelResistor, "scale", "1.45 1.45 1.45");
    } else if (stageNum >= 5) {
      // Bridged in series from + Rail into Row 10
      setEntityAttr(dom.arModelResistor, "position", "-0.135 0.015 0.085");
      setEntityAttr(dom.arModelResistor, "scale", stageNum === 5 ? "1.12 1.12 1.12" : "1 1 1");
    } else {
      setEntityAttr(dom.arModelResistor, "position", "-0.15 0.07 0.08");
      setEntityAttr(dom.arModelResistor, "scale", "1 1 1");
    }
    setEntityAttr(dom.arResistorGuide, "visible", stageNum === 3 || stageNum === 5);

    // Power Supply & Safety Cue
    setEntityAttr(dom.arModelPower, "position", "-0.44 -0.06 0.06");
    setEntityAttr(dom.arModelPower, "scale", stageNum === 6 ? "1.15 1.15 1.15" : "1 1 1");
    setEntityAttr(dom.arPowerSafetyCue, "visible", stageNum === 6);

    // Separate Jumper Wires overview vs Routed Series Connections
    setEntityAttr(dom.arModelWires, "position", "0.44 -0.06 0.06");
    setEntityAttr(dom.arModelWires, "scale", "1 1 1");
    setEntityAttr(dom.arRoutedWires, "visible", stageNum >= 6);
    setEntityAttr(dom.arWirePlusRoute, "visible", stageNum >= 6);
    setEntityAttr(dom.arWireMinusRoute, "visible", stageNum >= 6);

    // Animated Placement Arrows & Closed-Loop Current Flow
    setEntityAttr(dom.arArrowLed, "visible", stageNum === 4);
    setEntityAttr(dom.arArrowResistor, "visible", stageNum === 5);
    setEntityAttr(dom.arCircuitFlow, "visible", isCircuitLit);
  }

  /**
   * Creates clean, beginner-friendly inline SVG diagrams for Lessons 2 and 4.
   */
  function createLessonDiagram(diagramType, captionText) {
    const wrapper = document.createElement("div");
    wrapper.className = "diagram-box";

    if (diagramType === "led-polarity") {
      wrapper.innerHTML =
        '<svg viewBox="0 0 420 170" width="420" height="170" role="img" aria-label="LED polarity diagram showing longer anode positive leg and shorter cathode negative leg">' +
        '<rect x="10" y="10" width="400" height="150" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>' +
        '<!-- LED Dome -->' +
        '<path d="M175 68 C175 34, 245 34, 245 68 L245 86 L175 86 Z" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/>' +
        '<!-- Base Rim with flat edge on right (cathode side) -->' +
        '<rect x="168" y="86" width="80" height="10" rx="2" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>' +
        '<!-- Anode (Longer Leg) -->' +
        '<line x1="194" y1="96" x2="194" y2="148" stroke="#334155" stroke-width="4" stroke-linecap="round"/>' +
        '<!-- Cathode (Shorter Leg) -->' +
        '<line x1="226" y1="96" x2="226" y2="132" stroke="#334155" stroke-width="4" stroke-linecap="round"/>' +
        '<!-- Labels -->' +
        '<text x="155" y="124" text-anchor="end" font-size="13" font-weight="700" fill="#1d4ed8">Anode (+)</text>' +
        '<text x="155" y="142" text-anchor="end" font-size="12" fill="#475569">Longer leg</text>' +
        '<line x1="160" y1="126" x2="188" y2="126" stroke="#1d4ed8" stroke-width="1.5"/>' +
        '<text x="265" y="114" text-anchor="start" font-size="13" font-weight="700" fill="#991b1b">Cathode (−)</text>' +
        '<text x="265" y="132" text-anchor="start" font-size="12" fill="#475569">Shorter leg / flat edge</text>' +
        '<line x1="232" y1="116" x2="260" y2="116" stroke="#991b1b" stroke-width="1.5"/>' +
        "</svg>";
    } else if (diagramType === "circuit-layout") {
      wrapper.innerHTML =
        '<svg viewBox="0 0 460 175" width="460" height="175" role="img" aria-label="Series circuit diagram showing low-voltage DC battery, resistor, and LED">' +
        '<rect x="10" y="10" width="440" height="155" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>' +
        '<!-- Low-Voltage Power Box -->' +
        '<rect x="28" y="54" width="84" height="62" rx="6" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/>' +
        '<text x="70" y="78" text-anchor="middle" font-size="12" font-weight="700" fill="#1d4ed8">3V–5V DC</text>' +
        '<text x="70" y="96" text-anchor="middle" font-size="11" fill="#334155">Power (+ / −)</text>' +
        '<!-- Top Positive Wire to Resistor -->' +
        '<line x1="112" y1="68" x2="165" y2="68" stroke="#dc2626" stroke-width="3"/>' +
        '<text x="136" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">+</text>' +
        '<!-- Resistor -->' +
        '<rect x="165" y="56" width="76" height="24" rx="4" fill="#fef3c7" stroke="#92400e" stroke-width="2"/>' +
        '<text x="203" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">Resistor</text>' +
        '<!-- Wire from Resistor to LED -->' +
        '<line x1="241" y1="68" x2="296" y2="68" stroke="#334155" stroke-width="3"/>' +
        '<!-- LED -->' +
        '<circle cx="322" cy="68" r="22" fill="#fee2e2" stroke="#b91c1c" stroke-width="2"/>' +
        '<text x="322" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#991b1b">LED</text>' +
        '<text x="292" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">+ Anode</text>' +
        '<text x="356" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">− Cathode</text>' +
        '<!-- Return Negative Path -->' +
        '<polyline points="344,68 410,68 410,132 70,132 70,116" fill="none" stroke="#1e293b" stroke-width="3"/>' +
        '<text x="240" y="148" text-anchor="middle" font-size="12" font-weight="600" fill="#1e293b">Negative (−) Return Path</text>' +
        "</svg>";
    } else {
      return null;
    }

    if (captionText) {
      const caption = document.createElement("p");
      caption.className = "diagram-caption";
      caption.textContent = captionText;
      wrapper.appendChild(caption);
    }

    return wrapper;
  }

  document.addEventListener("DOMContentLoaded", initApp);
})();
