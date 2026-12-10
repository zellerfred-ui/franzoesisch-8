/* ==========================================================================
   Französisch 8. Klasse Bayern (F2) – Interaktive Lern-Engine
   Keine externen Bibliotheken, 100 % clientseitig & DSGVO-freundlich
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "fr8_lernstand_v1";

  /* ------------------------------------------------------------------------
     Hilfsfunktionen: Normalisierung & localStorage
     ------------------------------------------------------------------------ */

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveModuleStatus(moduleId, status) {
    try {
      const data = loadProgress();
      data[moduleId] = { status: status, updatedAt: Date.now() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      /* Privater Modus ohne localStorage – still ignorieren */
    }
  }

  function normalizeText(str) {
    return (str || "")
      .trim()
      .replace(/[’`´]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/\s+'/g, "'")
      .replace(/'\s+/g, "'")
      .toLowerCase();
  }

  function stripAccents(str) {
    return normalizeText(str)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/œ/g, "oe")
      .replace(/æ/g, "ae");
  }

  /* ------------------------------------------------------------------------
     Französische Sprachausgabe (Fallback, falls keine MP3 hinterlegt ist)
     ------------------------------------------------------------------------ */

  function getFrenchVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase() === "fr-fr") ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("fr")) ||
      null
    );
  }

  let speechSession = 0;

  function speakFrench(text, rate, onEnd) {
    if (!("speechSynthesis" in window)) {
      if (onEnd) onEnd();
      return false;
    }
    const clean = (text || "").replace(/\s+/g, " ").trim();
    if (!clean) {
      if (onEnd) onEnd();
      return false;
    }

    speechSession += 1;
    const mySession = speechSession;
    window.speechSynthesis.cancel();

    const chunks = clean.match(/[^.!?]+[.!?…]+|[^.!?]+$/g) || [clean];
    const voice = getFrenchVoice();
    let idx = 0;

    function speakNext() {
      if (mySession !== speechSession) return;
      if (idx >= chunks.length) {
        if (onEnd) onEnd();
        return;
      }
      const part = chunks[idx].trim();
      idx += 1;
      if (!part) {
        speakNext();
        return;
      }
      const utter = new SpeechSynthesisUtterance(part);
      utter.lang = "fr-FR";
      utter.rate = rate || 0.92;
      if (voice) utter.voice = voice;
      utter.onend = speakNext;
      utter.onerror = () => {
        if (mySession === speechSession && onEnd) onEnd();
      };
      window.speechSynthesis.speak(utter);
    }

    speakNext();
    return true;
  }

  function stopFrenchSpeech() {
    speechSession += 1;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  /* ------------------------------------------------------------------------
     1. Akzent-Leiste (fügt Sonderzeichen an der Cursor-Position ein)
     ------------------------------------------------------------------------ */

  function initAccentBars() {
    let lastField = null;

    document.addEventListener("focusin", (e) => {
      if (e.target.matches(".gap-input, .transfer-area")) {
        lastField = e.target;
      }
    });

    document.querySelectorAll("[data-accent-bar]").forEach((bar) => {
      let uppercase = false;
      const charBtns = bar.querySelectorAll("[data-char]");
      const shiftBtn = bar.querySelector("[data-accent-shift]");

      function refreshCase() {
        charBtns.forEach((btn) => {
          const base = btn.dataset.char;
          btn.textContent = uppercase ? base.toUpperCase() : base;
        });
        if (shiftBtn) {
          shiftBtn.classList.toggle("is-active", uppercase);
          shiftBtn.setAttribute("aria-pressed", String(uppercase));
        }
      }

      if (shiftBtn) {
        shiftBtn.addEventListener("mousedown", (e) => e.preventDefault());
        shiftBtn.addEventListener("click", () => {
          uppercase = !uppercase;
          refreshCase();
        });
      }

      charBtns.forEach((btn) => {
        btn.addEventListener("mousedown", (e) => e.preventDefault());
        btn.addEventListener("click", () => {
          const ch = uppercase ? btn.dataset.char.toUpperCase() : btn.dataset.char;
          let field = lastField;
          if (!field) {
            field =
              bar.closest("section")?.querySelector(".gap-input, .transfer-area") ||
              document.querySelector(".gap-input, .transfer-area");
          }
          if (!field) return;

          const start = field.selectionStart ?? field.value.length;
          const end = field.selectionEnd ?? field.value.length;
          field.value = field.value.slice(0, start) + ch + field.value.slice(end);
          field.focus();
          const nextPos = start + ch.length;
          field.setSelectionRange(nextPos, nextPos);
          field.dispatchEvent(new Event("input", { bubbles: true }));

          if (uppercase) {
            uppercase = false;
            refreshCase();
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Wortschatz-Aufdeckkarten + Vorlese-Button
     ------------------------------------------------------------------------ */

  function initVocabCards() {
    document.querySelectorAll("[data-vocab-card]").forEach((card) => {
      const frEl = card.querySelector(".vocab-card__fr");
      const frText = card.dataset.fr || "";
      const placeholder = "Klicken zum Aufdecken";

      function render() {
        const revealed = card.classList.contains("is-revealed");
        if (frEl) {
          frEl.textContent = revealed ? frText : placeholder;
        }
        card.setAttribute("aria-expanded", String(revealed));
      }

      render();

      card.addEventListener("click", (e) => {
        if (e.target.closest(".speak-btn")) return;
        card.classList.toggle("is-revealed");
        render();
      });

      const speakBtn = card.querySelector(".speak-btn");
      if (speakBtn) {
        speakBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          card.classList.add("is-revealed");
          render();
          speakFrench(frText, 0.9);
        });
      }
    });

    document.querySelectorAll("[data-vocab-reveal-all]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const scope = btn.closest("section") || document;
        scope.querySelectorAll("[data-vocab-card]").forEach((card) => {
          card.classList.add("is-revealed");
          const frEl = card.querySelector(".vocab-card__fr");
          if (frEl) frEl.textContent = card.dataset.fr || "";
          card.setAttribute("aria-expanded", "true");
        });
      });
    });

    document.querySelectorAll("[data-vocab-hide-all]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const scope = btn.closest("section") || document;
        scope.querySelectorAll("[data-vocab-card]").forEach((card) => {
          card.classList.remove("is-revealed");
          const frEl = card.querySelector(".vocab-card__fr");
          if (frEl) frEl.textContent = "Klicken zum Aufdecken";
          card.setAttribute("aria-expanded", "false");
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Hörverstehen-Panel (MP3 bevorzugt, Browser-Vorlesen als Fallback)
     ------------------------------------------------------------------------ */

  function initAudioPanels() {
    document.querySelectorAll("[data-audio-panel]").forEach((panel) => {
      const mp3Src = (panel.dataset.mp3 || "").trim();
      const audioEl = panel.querySelector("audio");
      const ttsPlayBtn = panel.querySelector("[data-tts-play]");
      const ttsStopBtn = panel.querySelector("[data-tts-stop]");
      const rateBtn = panel.querySelector("[data-audio-rate]");
      const statusEl = panel.querySelector("[data-audio-status]");

      let slowMode = false;
      let usingMp3 = false;

      function getTtsText() {
        if (panel.dataset.ttsText) return panel.dataset.ttsText;
        const transcript = panel.querySelector(".transcript-text");
        if (!transcript) return "";
        const clone = transcript.cloneNode(true);
        clone.querySelectorAll("strong").forEach((el) => {
          if (/:\s*$/.test(el.textContent || "")) {
            el.remove();
          }
        });
        return (clone.textContent || "").replace(/\s+/g, " ").trim();
      }

      function enableTtsFallback() {
        usingMp3 = false;
        if (audioEl) audioEl.hidden = true;
        if (ttsPlayBtn) ttsPlayBtn.hidden = false;
        if (ttsStopBtn) ttsStopBtn.hidden = false;
        if (statusEl) {
          statusEl.textContent =
            "Hinweis: Vorlese-Modus (fr-FR) aktiv. Sobald eine eigene MP3-Datei unter assets/audio/ abgelegt wird, erscheint hier automatisch der Audio-Player.";
        }
      }

      function enableMp3Mode() {
        usingMp3 = true;
        if (audioEl) audioEl.hidden = false;
        if (ttsPlayBtn) ttsPlayBtn.hidden = true;
        if (ttsStopBtn) ttsStopBtn.hidden = true;
        if (statusEl) {
          statusEl.textContent = "Hörtext bereit. Tipp: Erst einmal ganz anhören, dann beim zweiten Mal lösen.";
        }
      }

      if (audioEl && mp3Src) {
        audioEl.src = mp3Src;
        audioEl.addEventListener("canplay", enableMp3Mode, { once: true });
        audioEl.addEventListener("error", enableTtsFallback, { once: true });
        /* Falls lokale Datei nicht existiert, direkt Fallback zeigen bis canplay feuert */
        enableTtsFallback();
      } else {
        enableTtsFallback();
      }

      if (rateBtn) {
        rateBtn.addEventListener("click", () => {
          slowMode = !slowMode;
          rateBtn.textContent = slowMode ? "Tempo: 0,8× (Langsam)" : "Tempo: 1,0× (Normal)";
          if (usingMp3 && audioEl) {
            audioEl.playbackRate = slowMode ? 0.82 : 1.0;
          }
        });
      }

      if (ttsPlayBtn) {
        ttsPlayBtn.addEventListener("click", () => {
          const text = getTtsText();
          if (!text) return;
          const ok = speakFrench(text, slowMode ? 0.78 : 0.96, () => {
            ttsPlayBtn.textContent = "Hörtext abspielen";
          });
          if (ok) {
            ttsPlayBtn.textContent = "Wird vorgelesen …";
          } else if (statusEl) {
            statusEl.textContent =
              "Dein Browser unterstützt keine Sprachausgabe. Nutze unten das Transkript oder eine hinterlegte MP3-Datei.";
          }
        });
      }

      if (ttsStopBtn) {
        ttsStopBtn.addEventListener("click", () => {
          stopFrenchSpeech();
          if (ttsPlayBtn) ttsPlayBtn.textContent = "Hörtext abspielen";
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Multiple-Choice-Aufgaben
     ------------------------------------------------------------------------ */

  function initMultipleChoice() {
    document.querySelectorAll("[data-mc-item]").forEach((item) => {
      const options = item.querySelectorAll(".mc-opt");
      const feedback = item.querySelector(".item-feedback");

      options.forEach((btn) => {
        btn.addEventListener("click", () => {
          options.forEach((o) => o.classList.remove("is-correct", "is-wrong"));
          const isCorrect = btn.dataset.correct === "true";
          btn.classList.add(isCorrect ? "is-correct" : "is-wrong");

          if (feedback) {
            feedback.className = "item-feedback " + (isCorrect ? "is-ok" : "is-err");
            feedback.textContent =
              btn.dataset.feedback ||
              (isCorrect ? "Richtig!" : "Noch nicht ganz – versuche es noch einmal.");
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Zuordnungs-Übung (Antippen links + rechts)
     ------------------------------------------------------------------------ */

  function initMatchExercises() {
    document.querySelectorAll("[data-match-exercise]").forEach((box) => {
      const leftBtns = Array.from(box.querySelectorAll("[data-match-left]"));
      const rightBtns = Array.from(box.querySelectorAll("[data-match-right]"));
      const statusEl = box.querySelector("[data-match-status]");
      const resetBtn = box.querySelector("[data-match-reset]");

      let selectedLeft = null;
      let selectedRight = null;
      let solvedCount = 0;

      function updateStatus(msg, cls) {
        if (!statusEl) return;
        statusEl.textContent = msg;
        statusEl.className = "item-feedback " + (cls || "");
      }

      function tryPair() {
        if (!selectedLeft || !selectedRight) return;
        const leftId = selectedLeft.dataset.matchLeft;
        const rightId = selectedRight.dataset.matchRight;

        if (leftId === rightId) {
          selectedLeft.classList.remove("is-selected");
          selectedRight.classList.remove("is-selected");
          selectedLeft.classList.add("is-solved");
          selectedRight.classList.add("is-solved");
          selectedLeft.disabled = true;
          selectedRight.disabled = true;
          solvedCount += 1;

          if (solvedCount === leftBtns.length) {
            updateStatus("Super! Alle Paare richtig zugeordnet.", "is-ok");
          } else {
            updateStatus(
              `Passt! (${solvedCount} von ${leftBtns.length} Paaren gefunden)`,
              "is-ok"
            );
          }
        } else {
          const a = selectedLeft;
          const b = selectedRight;
          a.classList.remove("is-selected");
          b.classList.remove("is-selected");
          a.classList.add("is-shake");
          b.classList.add("is-shake");
          updateStatus("Diese beiden passen nicht zusammen – probiere eine andere Kombination.", "is-err");
          setTimeout(() => {
            a.classList.remove("is-shake");
            b.classList.remove("is-shake");
          }, 650);
        }

        selectedLeft = null;
        selectedRight = null;
      }

      leftBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.disabled) return;
          leftBtns.forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          selectedLeft = btn;
          tryPair();
        });
      });

      rightBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.disabled) return;
          rightBtns.forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          selectedRight = btn;
          tryPair();
        });
      });

      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          solvedCount = 0;
          selectedLeft = null;
          selectedRight = null;
          [...leftBtns, ...rightBtns].forEach((b) => {
            b.disabled = false;
            b.classList.remove("is-selected", "is-solved", "is-shake");
          });
          updateStatus("", "");
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Lückentext-Übungen (mit intelligenter Akzent-Prüfung)
     ------------------------------------------------------------------------ */

  function initGapExercises() {
    document.querySelectorAll("[data-gap-exercise]").forEach((box) => {
      const inputs = Array.from(box.querySelectorAll(".gap-input"));
      const checkBtn = box.querySelector("[data-gap-check]");
      const solveBtn = box.querySelector("[data-gap-solve]");
      const resetBtn = box.querySelector("[data-gap-reset]");
      const summaryEl = box.querySelector("[data-gap-summary]");

      function evaluate() {
        let correctCount = 0;
        let accentWarnCount = 0;
        const containerFeedback = new Map();

        inputs.forEach((input) => {
          const accepted = (input.dataset.answer || "")
            .split("|")
            .map((a) => a.trim())
            .filter(Boolean);
          const userVal = input.value;
          const normUser = normalizeText(userVal);
          const strippedUser = stripAccents(userVal);
          const parentItem = input.closest("li, p, .gap-row");
          const hintEl = parentItem ? parentItem.querySelector(".gap-hint") : null;

          if (hintEl && !containerFeedback.has(hintEl)) {
            containerFeedback.set(hintEl, { msgs: [], states: [] });
          }

          input.classList.remove("is-correct", "is-accent-warn", "is-wrong");

          if (!normUser) {
            if (hintEl) containerFeedback.get(hintEl).states.push("empty");
            return;
          }

          const exactMatch = accepted.some((a) => normalizeText(a) === normUser);
          const accentOnlyDiff =
            !exactMatch && accepted.some((a) => stripAccents(a) === strippedUser);

          if (exactMatch) {
            correctCount += 1;
            input.classList.add("is-correct");
            if (hintEl) containerFeedback.get(hintEl).states.push("ok");
          } else if (accentOnlyDiff) {
            accentWarnCount += 1;
            input.classList.add("is-accent-warn");
            if (hintEl) {
              const entry = containerFeedback.get(hintEl);
              entry.states.push("warn");
              entry.msgs.push("Fast richtig! Überprüfe noch Akzente/Sonderzeichen.");
            }
          } else {
            input.classList.add("is-wrong");
            if (hintEl) {
              const entry = containerFeedback.get(hintEl);
              entry.states.push("err");
              entry.msgs.push(
                input.dataset.hint
                  ? "Tipp: " + input.dataset.hint
                  : "Noch nicht ganz richtig – schau noch einmal in die Regelbox."
              );
            }
          }
        });

        containerFeedback.forEach((entry, hintEl) => {
          if (entry.states.every((s) => s === "empty")) {
            hintEl.textContent = "";
            hintEl.className = "gap-hint";
          } else if (entry.states.every((s) => s === "ok")) {
            hintEl.textContent = "Richtig!";
            hintEl.className = "gap-hint item-feedback is-ok";
          } else if (entry.msgs.length > 0) {
            hintEl.textContent = entry.msgs.join(" · ");
            const hasErr = entry.states.includes("err");
            hintEl.className = "gap-hint item-feedback " + (hasErr ? "is-err" : "is-warn");
          } else {
            hintEl.textContent = "Bisher richtig – ergänze noch die offene Lücke.";
            hintEl.className = "gap-hint item-feedback is-ok";
          }
        });

        if (summaryEl) {
          let msg = `${correctCount} von ${inputs.length} richtig`;
          if (accentWarnCount > 0) {
            msg += ` (${accentWarnCount}× nur Akzent prüfen)`;
          }
          summaryEl.textContent = msg;
        }
      }

      if (checkBtn) checkBtn.addEventListener("click", evaluate);

      inputs.forEach((inp) => {
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            evaluate();
          }
        });
      });

      if (solveBtn) {
        solveBtn.addEventListener("click", () => {
          inputs.forEach((input) => {
            const firstAnswer = (input.dataset.answer || "").split("|")[0].trim();
            input.value = firstAnswer;
            input.classList.remove("is-wrong", "is-accent-warn");
            input.classList.add("is-correct");
            const hintEl = input.closest("li, p, div")?.querySelector(".gap-hint");
            if (hintEl) {
              hintEl.textContent = "Musterlösung eingesetzt.";
              hintEl.className = "gap-hint item-feedback is-ok";
            }
          });
          if (summaryEl) summaryEl.textContent = "Alle Lösungen eingeblendet.";
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          inputs.forEach((input) => {
            input.value = "";
            input.classList.remove("is-correct", "is-accent-warn", "is-wrong");
            const hintEl = input.closest("li, p, div")?.querySelector(".gap-hint");
            if (hintEl) {
              hintEl.textContent = "";
              hintEl.className = "gap-hint";
            }
          });
          if (summaryEl) summaryEl.textContent = "";
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Persönlicher Ampel-Check (localStorage pro Modul)
     ------------------------------------------------------------------------ */

  function initAmpel() {
    const moduleId = document.body.dataset.moduleId;
    const group = document.querySelector("[data-ampel]");
    if (!moduleId || !group) return;

    const buttons = group.querySelectorAll(".ampel-btn");
    const savedEl = document.querySelector("[data-ampel-saved]");
    const labels = {
      green: "Gespeichert: Sitzt sicher! (Nur lokal auf deinem Gerät gespeichert.)",
      yellow: "Gespeichert: Noch einmal üben – schau in 2–3 Tagen kurz wieder rein.",
      red: "Gespeichert: Für die nächste Nachhilfestunde vorgemerkt."
    };

    function applyStatus(status, showMsg) {
      buttons.forEach((btn) => {
        const active = btn.dataset.status === status;
        btn.classList.toggle("is-selected", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      if (savedEl && showMsg && labels[status]) {
        savedEl.textContent = labels[status];
      }
    }

    const existing = loadProgress()[moduleId];
    if (existing && existing.status) {
      applyStatus(existing.status, true);
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const status = btn.dataset.status;
        saveModuleStatus(moduleId, status);
        applyStatus(status, true);
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Startseite (index.html): Filter, Suche & gespeicherter Lernstand
     ------------------------------------------------------------------------ */

  function initHomeLibrary() {
    const filterTabs = document.querySelectorAll("[data-filter]");
    const searchInput = document.querySelector("[data-search]");
    const groups = document.querySelectorAll("[data-group]");
    const cards = document.querySelectorAll("[data-module-card]");

    if (!cards.length) return;

    /* Gespeicherten Ampel-Status auf den Modulkarten anzeigen */
    const progress = loadProgress();
    const statusText = {
      green: "Sitzt sicher",
      yellow: "Noch üben",
      red: "Frage offen"
    };

    cards.forEach((card) => {
      const id = card.dataset.moduleCard;
      const entry = progress[id];
      const slot = card.querySelector("[data-progress-slot]");
      if (entry && entry.status && slot) {
        slot.textContent = statusText[entry.status] || "";
        slot.className = "status-tag status-tag--" + entry.status;
      }
    });

    let activeFilter = "all";

    function applyFilter() {
      const q = normalizeText(searchInput ? searchInput.value : "");

      groups.forEach((group) => {
        const groupKey = group.dataset.group;
        const groupCards = group.querySelectorAll("[data-module-card]");
        let visibleInGroup = 0;

        groupCards.forEach((card) => {
          const matchesCat = activeFilter === "all" || activeFilter === groupKey;
          const matchesQuery = !q || normalizeText(card.textContent).includes(q);
          const show = matchesCat && matchesQuery;
          card.hidden = !show;
          if (show) visibleInGroup += 1;
        });

        group.hidden = visibleInGroup === 0;
      });
    }

    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        filterTabs.forEach((t) => t.classList.remove("is-active"));
        tab.classList.add("is-active");
        activeFilter = tab.dataset.filter;
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }
  }

  /* ------------------------------------------------------------------------
     Initialisierung
     ------------------------------------------------------------------------ */

  document.addEventListener("DOMContentLoaded", () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
    initAccentBars();
    initVocabCards();
    initAudioPanels();
    initMultipleChoice();
    initMatchExercises();
    initGapExercises();
    initAmpel();
    initHomeLibrary();
  });
})();
