(function () {
  const cfg = window.GRAVITAS_LANDING_CONFIG || {};
  const appUrl = cfg.appUrl || "../web/index.html";

  document.querySelectorAll(".js-app-link").forEach((el) => {
    el.setAttribute("href", appUrl);
  });

  const footerContact = document.getElementById("footerContact");
  if (footerContact && cfg.contactEmail) {
    footerContact.setAttribute("href", "mailto:" + cfg.contactEmail);
  }

  const yearSpan = document.getElementById("yearSpan");
  if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());

  // ── Top Scroll Progress Bar ──
  const scrollProgress = document.getElementById("scrollProgress");
  let scrollTicking = false;
  function updateScrollBar() {
    scrollTicking = false;
    if (!scrollProgress) return;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollBar);
      }
    },
    { passive: true }
  );
  updateScrollBar();

  // ── Scroll Reveal Observer ──
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // ── Count-Up Helper ──
  function animateNumber(el, target, suffix = "", duration = 680) {
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ── Mobile Menu ──
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ── Interactive Hero Preview ──
  const liftState = [
    { name: "Barbell Bench Press", meta: "4 sets × 6–8 reps", weight: 80, done: true },
    { name: "Incline Dumbbell Press", meta: "4 sets × 8–10 reps · 30°–45°", weight: 32.5, done: false },
    { name: "Dumbbell Lateral Raise", meta: "3 sets × 12–15 reps", weight: 12.5, done: false }
  ];

  const phoneScreens = {
    lift: {
      title: "Today's Lift",
      pill: "Push Pull Legs",
      render(animate = true) {
        const completed = liftState.filter((item) => item.done).length;
        const pct = Math.round((completed / liftState.length) * 100);
        return `
          <div class="${animate ? "tab-stage" : ""}">
            <div class="mini-banner">
              <div>
                <small>Monday · Push Day</small>
                <strong>Tap weight or log a set</strong>
              </div>
              <span class="mini-progress-pill">${completed}/${liftState.length} done</span>
              <div class="mini-progress-track">
                <div class="mini-progress-fill" style="width:${pct}%"></div>
              </div>
            </div>
            <div class="lift-list">
              ${liftState
                .map(
                  (item, idx) => `
                    <div class="lift-row">
                      <div>
                        <strong>${item.name}</strong>
                        <span>${item.meta}</span>
                      </div>
                      <div class="lift-controls">
                        <button class="step-btn" type="button" data-step="-2.5" data-idx="${idx}" aria-label="Decrease weight">−</button>
                        <span class="mono-tag">${item.weight} kg</span>
                        <button class="step-btn" type="button" data-step="2.5" data-idx="${idx}" aria-label="Increase weight">+</button>
                        <button class="set-check ${item.done ? "done" : ""}" type="button" data-toggle-idx="${idx}">
                          ${item.done ? "✓" : "Log"}
                        </button>
                      </div>
                    </div>
                  `
                )
                .join("")}
            </div>
          </div>
        `;
      }
    },
    form: {
      title: "AI Form Check",
      pill: "Pro",
      render() {
        return `
          <div class="tab-stage">
            <div class="fc-motion-row">
              <div class="fc-rig-box" aria-hidden="true">
                <svg viewBox="0 0 100 76" xmlns="http://www.w3.org/2000/svg">
                  <!-- Bar path guide line -->
                  <line x1="54" y1="6" x2="54" y2="68" stroke="var(--accent)" stroke-width="1" stroke-dasharray="2.5 2.5" opacity="0.55" />
                  <!-- Floor -->
                  <line x1="14" y1="68" x2="86" y2="68" stroke="var(--line-strong)" stroke-width="1.5" />
                  <!-- Lower leg anchored at ankle (56,68) to knee (62,48) -->
                  <line x1="56" y1="68" x2="62" y2="48" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round" opacity="0.7" />
                  <!-- Animated squat thigh + counter-rotated torso keeping knee locked -->
                  <g class="fc-squat-thigh">
                    <line x1="62" y1="48" x2="48" y2="33" stroke="var(--ink)" stroke-width="2.8" stroke-linecap="round" opacity="0.85" />
                    <g class="fc-squat-torso">
                      <line x1="48" y1="33" x2="54" y2="13" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" />
                      <circle cx="56" cy="7" r="4.2" fill="var(--ink)" />
                      <!-- Barbell -->
                      <line x1="36" y1="14" x2="72" y2="14" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" />
                      <rect x="34" y="9" width="3" height="10" rx="1" fill="var(--accent)" />
                      <rect x="71" y="9" width="3" height="10" rx="1" fill="var(--accent)" />
                      <circle cx="54" cy="14" r="2.4" fill="var(--accent)" />
                    </g>
                    <circle cx="48" cy="33" r="2.5" fill="var(--accent)" />
                  </g>
                  <circle cx="62" cy="48" r="2.4" fill="var(--accent)" />
                  <!-- Scan line -->
                  <line class="fc-scan-line" x1="12" y1="14" x2="88" y2="14" stroke="var(--accent)" stroke-width="1" opacity="0.45" />
                </svg>
              </div>

              <div class="fc-score-wrap">
                <svg class="score-ring-svg" viewBox="0 0 52 52" aria-hidden="true">
                  <circle class="score-ring-track" cx="26" cy="26" r="22" />
                  <circle class="score-ring-fill" cx="26" cy="26" r="22" style="--ring-target: 19" />
                  <text class="score-ring-num" id="fcScoreNum" x="26" y="26">86</text>
                </svg>
                <div>
                  <strong style="display:block;font-size:0.94rem;">Barbell Back Squat</strong>
                  <span style="font-size:0.79rem;color:var(--muted);">Bar path &amp; joint angles analyzed</span>
                </div>
              </div>
            </div>

            <div class="note-box note-good">
              <strong>Doing well:</strong> Neutral spine maintained and bar path stays centered over midfoot.
            </div>
            <div class="note-box note-warn">
              <strong>Fix (Medium):</strong> Slight heel lift at bottom depth — widen stance slightly or warm up ankles.
            </div>
            <p style="font-size:0.78rem;color:var(--muted);margin-top:8px;">
              Safety check passed: no lumbar rounding detected across 3 reps.
            </p>
          </div>
        `;
      },
      afterRender() {
        animateNumber(document.getElementById("fcScoreNum"), 86, "", 850);
      }
    },
    progress: {
      title: "Strength Progress",
      pill: "6 Weeks",
      render() {
        return `
          <div class="tab-stage">
            <div class="stats-panel">
              <div class="stats-top">
                <div>
                  <small style="display:block;font-size:0.74rem;color:var(--muted);">Barbell Bench Press</small>
                  <strong><span id="statTopWeight">80</span> kg × 6</strong>
                </div>
                <span>+12.5 kg in 6w</span>
              </div>
              <svg class="stats-chart" viewBox="0 0 280 95" xmlns="http://www.w3.org/2000/svg" aria-label="Strength progression chart">
                <line x1="12" y1="20" x2="268" y2="20" stroke="var(--line)" stroke-dasharray="3 3" />
                <line x1="12" y1="48" x2="268" y2="48" stroke="var(--line)" stroke-dasharray="3 3" />
                <line x1="12" y1="76" x2="268" y2="76" stroke="var(--line)" />
                <path class="chart-area-anim" d="M16 70 L66 62 L116 54 L166 44 L216 32 L264 20 L264 76 L16 76 Z" fill="var(--accent-soft)" />
                <polyline class="chart-line-anim" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="16,70 66,62 116,54 166,44 216,32 264,20" />
                <circle class="chart-dot-anim" style="animation-delay:140ms" cx="16" cy="70" r="3.5" fill="var(--accent)" />
                <circle class="chart-dot-anim" style="animation-delay:280ms" cx="66" cy="62" r="3.5" fill="var(--accent)" />
                <circle class="chart-dot-anim" style="animation-delay:420ms" cx="116" cy="54" r="3.5" fill="var(--accent)" />
                <circle class="chart-dot-anim" style="animation-delay:560ms" cx="166" cy="44" r="3.5" fill="var(--accent)" />
                <circle class="chart-dot-anim" style="animation-delay:700ms" cx="216" cy="32" r="3.5" fill="var(--accent)" />
                <circle class="chart-dot-anim" style="animation-delay:840ms" cx="264" cy="20" r="4.5" fill="var(--accent)" />
              </svg>
              <div class="stats-kpis">
                <div class="stats-kpi">
                  <small>Best 1RM Est</small>
                  <strong id="kpi1rm">93 kg</strong>
                </div>
                <div class="stats-kpi">
                  <small>Streak</small>
                  <strong id="kpiStreak">4 wks</strong>
                </div>
                <div class="stats-kpi">
                  <small>Sessions</small>
                  <strong id="kpiSessions">22</strong>
                </div>
              </div>
            </div>
          </div>
        `;
      },
      afterRender() {
        animateNumber(document.getElementById("statTopWeight"), 80, "", 650);
        animateNumber(document.getElementById("kpi1rm"), 93, " kg", 720);
        animateNumber(document.getElementById("kpiStreak"), 4, " wks", 520);
        animateNumber(document.getElementById("kpiSessions"), 22, "", 680);
      }
    },
    coach: {
      title: "AI Coach",
      pill: "Pro",
      render() {
        return `
          <div class="tab-stage">
            <div class="chat-item user">
              My shoulder feels tight on flat bench today. What should I swap?
            </div>
            <div class="chat-item ai">
              <strong>Try 30° Incline Dumbbell Press:</strong> Keep elbows around 45° and lower for 2–3s. Aim for 32.5 kg × 8 cleanly.
            </div>
            <div class="chat-item user">
              How long should I rest between sets?
            </div>
            <div class="chat-item ai">
              Take 90–120s on your main presses, then 60s on Lateral Raises and Pushdowns.
            </div>
          </div>
        `;
      }
    }
  };

  let activeScreen = "lift";
  const phoneTitle = document.getElementById("phoneTitle");
  const phonePill = document.getElementById("phonePill");
  const phoneBody = document.getElementById("phoneBody");
  const phoneTabs = document.querySelectorAll(".preview-tab");

  function renderPhoneScreen(key, animate = true) {
    activeScreen = key;
    const data = phoneScreens[key] || phoneScreens.lift;
    if (phoneTitle) phoneTitle.textContent = data.title;
    if (phonePill) phonePill.textContent = data.pill;
    if (phoneBody) {
      phoneBody.innerHTML = data.render(animate);
      if (typeof data.afterRender === "function") data.afterRender();
    }
    phoneTabs.forEach((btn) => {
      const active = btn.dataset.screen === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  if (phoneBody) {
    phoneBody.addEventListener("click", (e) => {
      const stepBtn = e.target.closest("[data-step]");
      if (stepBtn) {
        const idx = Number(stepBtn.dataset.idx);
        const delta = Number(stepBtn.dataset.step);
        if (liftState[idx]) {
          liftState[idx].weight = Math.max(2.5, liftState[idx].weight + delta);
          renderPhoneScreen(activeScreen, false);
        }
        return;
      }
      const toggleBtn = e.target.closest("[data-toggle-idx]");
      if (toggleBtn) {
        const idx = Number(toggleBtn.dataset.toggleIdx);
        if (liftState[idx]) {
          liftState[idx].done = !liftState[idx].done;
          renderPhoneScreen(activeScreen, false);
        }
      }
    });
  }

  phoneTabs.forEach((btn) => {
    btn.addEventListener("click", () => renderPhoneScreen(btn.dataset.screen, true));
  });
  renderPhoneScreen("lift", false);

  // ── Dual-View Anatomical Exercise Lab ──
  const muscleData = {
    chest: {
      exercises: [
        {
          name: "Barbell Bench Press",
          meta: "Barbell · Intermediate",
          badge: "0° Flat",
          angle: 0,
          primary: ["chest"],
          secondary: ["delts", "triceps"],
          summary: "Mid-chest strength builder with balanced shoulder and triceps assistance.",
          cues: [
            "Retract and depress shoulder blades before unracking",
            "Keep elbows at 45–75° rather than flared straight out",
            "Lower cleanly to mid-chest without bouncing"
          ]
        },
        {
          name: "Incline Dumbbell Press",
          meta: "Dumbbell · Intermediate",
          badge: "30°–45° Incline",
          angle: 37,
          primary: ["chest", "delts"],
          secondary: ["triceps"],
          summary: "Targets upper clavicular chest fibers; keeping bench under 45° stops delts taking over.",
          cues: [
            "Set bench between 30° and 45° for optimal upper-chest tension",
            "Control a 2–3 second descent for deep pec stretch",
            "Press dumbbells smoothly without clanging at the top"
          ]
        },
        {
          name: "Cable Crossover",
          meta: "Cable · Intermediate",
          badge: "Constant Tension",
          angle: null,
          primary: ["chest"],
          secondary: ["delts"],
          summary: "Maintains continuous resistance across the full horizontal adduction arc.",
          cues: [
            "Step one foot forward for torso stability",
            "Maintain a fixed slight elbow bend throughout",
            "Pause for 1 second at full chest contraction"
          ]
        }
      ]
    },
    back: {
      exercises: [
        {
          name: "Pull-Ups",
          meta: "Bodyweight · Intermediate",
          badge: "Vertical Pull",
          angle: null,
          primary: ["lats"],
          secondary: ["biceps", "traps", "forearms"],
          summary: "Builds upper-back width by driving elbows down toward your hips.",
          cues: [
            "Initiate from a dead hang by depressing shoulder blades first",
            "Lead with your chest toward the bar instead of craning your neck",
            "Lower smoothly without swinging your legs"
          ]
        },
        {
          name: "Lat Pulldown",
          meta: "Cable · Beginner",
          badge: "Full Stretch",
          angle: null,
          primary: ["lats"],
          secondary: ["biceps", "traps"],
          summary: "Scalable vertical pull for controlled lat hypertrophy and scapular depression.",
          cues: [
            "Anchor thighs firmly under the pad before pulling",
            "Pull bar to upper collarbone with chest proud",
            "Allow full overhead stretch at the top of each rep"
          ]
        },
        {
          name: "Barbell Bent-Over Row",
          meta: "Barbell · Intermediate",
          badge: "Horizontal Row",
          angle: null,
          primary: ["lats", "traps"],
          secondary: ["lower-back", "biceps", "forearms"],
          summary: "Develops mid-back thickness, rear delts, and spinal bracing strength.",
          cues: [
            "Hinge hips back with a neutral spine (~45° torso)",
            "Row the bar toward your lower ribs / belly button",
            "Brace abs tight so your lower back stays locked"
          ]
        }
      ]
    },
    legs: {
      exercises: [
        {
          name: "Barbell Back Squat",
          meta: "Barbell · Intermediate",
          badge: "120s Rest",
          angle: null,
          primary: ["quads", "glutes"],
          secondary: ["hamstrings", "lower-back", "abs"],
          summary: "Foundational lower-body lift tracked for depth, bar path, and progressive load.",
          cues: [
            "Brace 360° around your midsection before descending",
            "Track knees smoothly in line with your toes",
            "Drive equally through midfoot and heel out of the bottom"
          ]
        },
        {
          name: "Romanian Deadlift",
          meta: "Barbell · Intermediate",
          badge: "Hip Hinge",
          angle: null,
          primary: ["hamstrings", "glutes"],
          secondary: ["lower-back", "forearms"],
          summary: "Posterior-chain hinge focused on loaded hamstring stretch and hip lockout.",
          cues: [
            "Push hips straight back while keeping knees softly unlocked",
            "Keep the barbell grazing close to thighs and shins",
            "Stop descent when hips stop moving back, before spine rounds"
          ]
        },
        {
          name: "Bulgarian Split Squat",
          meta: "Dumbbell · Intermediate",
          badge: "Unilateral",
          angle: null,
          primary: ["quads", "glutes"],
          secondary: ["hamstrings", "calves"],
          summary: "Single-leg strength work to fix left/right imbalances and build stability.",
          cues: [
            "Keep most of your weight over the front midfoot",
            "Lower back knee toward the floor under control",
            "Slight forward torso lean increases glute engagement"
          ]
        }
      ]
    },
    shoulders: {
      exercises: [
        {
          name: "Barbell Overhead Press",
          meta: "Barbell · Intermediate",
          badge: "Standing Press",
          angle: null,
          primary: ["delts"],
          secondary: ["triceps", "traps", "abs"],
          summary: "Strict vertical press building anterior/medial delts and overhead core stability.",
          cues: [
            "Squeeze glutes and brace abs so your ribcage stays stacked",
            "Press in a straight vertical path as head clears slightly back",
            "Lock out stacked over midfoot at the top"
          ]
        },
        {
          name: "Seated Dumbbell Press",
          meta: "Dumbbell · Intermediate",
          badge: "75°–85° Bench",
          angle: 80,
          primary: ["delts"],
          secondary: ["triceps", "traps"],
          summary: "Supported overhead pressing with natural elbow path for shoulder comfort.",
          cues: [
            "Set backrest slightly shy of vertical (75°–85°)",
            "Keep elbows slightly forward (~30°) in the scapular plane",
            "Control dumbbells down to ear/shoulder level"
          ]
        },
        {
          name: "Dumbbell Lateral Raise",
          meta: "Dumbbell · Beginner",
          badge: "12–15 Reps",
          angle: null,
          primary: ["delts"],
          secondary: ["traps"],
          summary: "Isolates the lateral deltoid head for shoulder width without heavy joint load.",
          cues: [
            "Lead with elbows slightly ahead of your torso",
            "Stop around shoulder height to keep tension on side delts",
            "Avoid shrugging traps up toward your ears"
          ]
        }
      ]
    },
    abs: {
      exercises: [
        {
          name: "Cable Crunch",
          meta: "Cable · Beginner",
          badge: "Progressive Load",
          angle: null,
          primary: ["abs"],
          secondary: [],
          summary: "Weighted spinal flexion so you can progressively overload core strength.",
          cues: [
            "Keep hips stationary and curl ribs down toward pelvis",
            "Exhale hard during each contraction",
            "Control the return instead of dropping weight stack"
          ]
        },
        {
          name: "Hanging Leg Raise",
          meta: "Bodyweight · Intermediate",
          badge: "Pelvic Tilt",
          angle: null,
          primary: ["abs"],
          secondary: ["forearms"],
          summary: "Targets lower abs by curling the pelvis upward rather than swinging legs.",
          cues: [
            "Slightly posteriorly tilt pelvis at the top of each rep",
            "Pause briefly at the bottom to stop momentum",
            "Bend knees slightly if hamstrings limit height"
          ]
        },
        {
          name: "Plank",
          meta: "Bodyweight · Beginner",
          badge: "30–60s Hold",
          angle: null,
          primary: ["abs"],
          secondary: ["delts", "glutes"],
          summary: "Anti-extension isometric brace for heavy squat and deadlift stability.",
          cues: [
            "Tuck tailbone and squeeze glutes + quads tight",
            "Push forearms lightly into the floor to protract scapulae",
            "Stop the set if your lower back starts sagging"
          ]
        }
      ]
    }
  };

  let activeMuscle = "chest";
  let activeExIdx = 0;

  const labChips = document.querySelectorAll(".muscle-chip");
  const labExerciseList = document.getElementById("labExerciseList");
  const labDetailCard = document.getElementById("labDetailCard");
  const svgParts = document.querySelectorAll(".muscle-part[data-part]");

  function renderMuscleLab() {
    const group = muscleData[activeMuscle] || muscleData.chest;
    const exercises = group.exercises;
    if (activeExIdx >= exercises.length) activeExIdx = 0;
    const ex = exercises[activeExIdx];

    const primarySet = new Set(ex.primary || []);
    const secondarySet = new Set(ex.secondary || []);

    labChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.muscle === activeMuscle);
    });

    svgParts.forEach((part) => {
      const name = part.dataset.part;
      part.classList.toggle("primary", primarySet.has(name));
      part.classList.toggle("secondary", !primarySet.has(name) && secondarySet.has(name));
    });

    if (labExerciseList) {
      labExerciseList.innerHTML = exercises
        .map(
          (item, idx) => `
            <button class="lab-item ${idx === activeExIdx ? "active" : ""}" type="button" data-ex-idx="${idx}">
              <div>
                <strong>${item.name}</strong>
                <span>${item.meta}</span>
              </div>
              <span class="mono-tag">${item.badge}</span>
            </button>
          `
        )
        .join("");
    }

    if (labDetailCard) {
      const benchHtml =
        typeof ex.angle === "number"
          ? `
            <div class="bench-gauge">
              <svg class="bench-svg" viewBox="0 0 34 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <line x1="3" y1="21" x2="31" y2="21" stroke="var(--muted)" stroke-width="1.5" stroke-linecap="round" />
                <line x1="9" y1="21" x2="9" y2="18" stroke="var(--muted)" stroke-width="1.5" />
                <line x1="23" y1="21" x2="23" y2="18" stroke="var(--muted)" stroke-width="1.5" />
                <line class="bench-backrest" x1="9" y1="18" x2="24" y2="18" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" style="transform: rotate(-${ex.angle}deg)" />
              </svg>
              <span>${ex.badge}</span>
            </div>
          `
          : `<span class="mono-tag">${ex.badge}</span>`;

      labDetailCard.innerHTML = `
        <div class="lab-detail-anim">
          <div class="detail-top">
            <h3>${ex.name}</h3>
            ${benchHtml}
          </div>
          <p>${ex.summary}</p>
          <ul class="cue-list">
            ${ex.cues.map((cue) => `<li>${cue}</li>`).join("")}
          </ul>
        </div>
      `;
    }
  }

  labChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activeMuscle = chip.dataset.muscle;
      activeExIdx = 0;
      renderMuscleLab();
    });
  });

  if (labExerciseList) {
    labExerciseList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ex-idx]");
      if (!btn) return;
      activeExIdx = Number(btn.dataset.exIdx);
      renderMuscleLab();
    });
  }
  renderMuscleLab();

  // ── Pricing Toggle ──
  let billing = "monthly";
  let currency = "INR";

  const billingBtns = document.querySelectorAll("[data-billing]");
  const currencyBtns = document.querySelectorAll("[data-currency]");
  const freePriceEl = document.getElementById("freePrice");
  const proPriceEl = document.getElementById("proPrice");
  const proIntervalEl = document.getElementById("proInterval");
  const proSubNoteEl = document.getElementById("proSubNote");

  function popPrice(el, text) {
    if (!el) return;
    el.textContent = text;
    el.classList.remove("price-pop");
    void el.offsetWidth;
    el.classList.add("price-pop");
  }

  function renderPricing(animate = false) {
    const pricing = cfg.pricing || {
      INR: { symbol: "₹", proMonthly: 299, proYearlyMonthlyEquivalent: 225, proYearlyTotal: 2699 },
      USD: { symbol: "$", proMonthly: 6, proYearlyMonthlyEquivalent: 4.5, proYearlyTotal: 54 }
    };
    const pack = pricing[currency] || pricing.INR;

    if (animate) {
      popPrice(freePriceEl, pack.symbol + "0");
    } else if (freePriceEl) {
      freePriceEl.textContent = pack.symbol + "0";
    }

    const targetPrice =
      billing === "yearly" ? pack.symbol + pack.proYearlyMonthlyEquivalent : pack.symbol + pack.proMonthly;
    if (animate) {
      popPrice(proPriceEl, targetPrice);
    } else if (proPriceEl) {
      proPriceEl.textContent = targetPrice;
    }

    if (proIntervalEl) proIntervalEl.textContent = "/ month";
    if (proSubNoteEl) {
      proSubNoteEl.textContent =
        billing === "yearly" ? `Billed ${pack.symbol}${pack.proYearlyTotal} yearly` : "Cancel anytime";
    }

    billingBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.billing === billing));
    currencyBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.currency === currency));
  }

  billingBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      billing = btn.dataset.billing;
      renderPricing(true);
    });
  });

  currencyBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currency = btn.dataset.currency;
      renderPricing(true);
    });
  });
  renderPricing(false);

  // ── Waitlist Form ──
  const waitlistForm = document.getElementById("waitlistForm");
  const wlStatus = document.getElementById("wlStatus");
  const wlSubmit = document.getElementById("wlSubmit");

  if (waitlistForm) {
    waitlistForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = String(waitlistForm.name.value || "").trim();
      const email = String(waitlistForm.email.value || "").trim();
      const goal = String(waitlistForm.goal.value || "").trim();

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (wlStatus) {
          wlStatus.className = "form-status err";
          wlStatus.textContent = "Please enter your name and a valid email address.";
        }
        return;
      }

      if (wlSubmit) {
        wlSubmit.disabled = true;
        wlSubmit.textContent = "Saving...";
      }

      const payload = {
        name,
        email,
        goal,
        currency,
        billingPreference: billing,
        createdAt: new Date().toISOString()
      };

      try {
        if (cfg.waitlistEndpoint) {
          const res = await fetch(cfg.waitlistEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error("Request failed (" + res.status + ")");
          if (wlStatus) {
            wlStatus.className = "form-status ok";
            wlStatus.textContent = "You are on the early-access list.";
          }
        } else {
          const key = "gravitas_waitlist_demo_v1";
          const existing = JSON.parse(localStorage.getItem(key) || "[]");
          existing.push(payload);
          localStorage.setItem(key, JSON.stringify(existing));
          if (wlStatus) {
            wlStatus.className = "form-status ok";
            wlStatus.textContent = "Saved locally (demo mode). Connect waitlistEndpoint in config.js for AWS.";
          }
        }
        waitlistForm.reset();
      } catch (err) {
        if (wlStatus) {
          wlStatus.className = "form-status err";
          wlStatus.textContent = "Could not submit right now. Please try again.";
        }
      } finally {
        if (wlSubmit) {
          wlSubmit.disabled = false;
          wlSubmit.textContent = "Join Early Access";
        }
      }
    });
  }

  // ── FAQ ──
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });
})();
