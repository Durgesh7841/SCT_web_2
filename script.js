(() => {
  "use strict";

  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const millisEl = document.getElementById("millis");

  const startPauseBtn = document.getElementById("startPauseBtn");
  const lapBtn = document.getElementById("lapBtn");
  const resetBtn = document.getElementById("resetBtn");
  const clearLapsBtn = document.getElementById("clearLapsBtn");
  const lapsBody = document.getElementById("lapsBody");

  let isRunning = false;
  let animationFrameId = null;
  let startTimestampMs = 0; // timestamp when (re)started
  let accumulatedElapsedMs = 0; // total while paused + previous runs

  // Laps
  /** @type {number[]} */
  let lapTimestampsMs = []; // absolute elapsed times when lap recorded

  function formatTime(ms) {
    const totalMs = Math.max(0, Math.floor(ms));
    const hours = Math.floor(totalMs / 3600000);
    const minutes = Math.floor((totalMs % 3600000) / 60000);
    const seconds = Math.floor((totalMs % 60000) / 1000);
    const millis = totalMs % 1000;
    return {
      hours,
      minutes,
      seconds,
      millis,
      hStr: String(hours).padStart(2, "0"),
      mStr: String(minutes).padStart(2, "0"),
      sStr: String(seconds).padStart(2, "0"),
      msStr: String(millis).padStart(3, "0"),
    };
  }

  function updateDisplayFrom(ms) {
    const t = formatTime(ms);
    hoursEl.textContent = t.hStr;
    minutesEl.textContent = t.mStr;
    secondsEl.textContent = t.sStr;
    millisEl.textContent = t.msStr;
  }

  function getElapsedNowMs() {
    if (!isRunning) return accumulatedElapsedMs;
    const now = performance.now();
    return accumulatedElapsedMs + (now - startTimestampMs);
  }

  function tick() {
    updateDisplayFrom(getElapsedNowMs());
    animationFrameId = requestAnimationFrame(tick);
  }

  function start() {
    if (isRunning) return;
    isRunning = true;
    startTimestampMs = performance.now();
    startPauseBtn.textContent = "Pause";
    startPauseBtn.setAttribute("aria-pressed", "true");
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    clearLapsBtn.disabled = lapTimestampsMs.length === 0;
    animationFrameId = requestAnimationFrame(tick);
  }

  function pause() {
    if (!isRunning) return;
    isRunning = false;
    accumulatedElapsedMs += performance.now() - startTimestampMs;
    startPauseBtn.textContent = "Start";
    startPauseBtn.setAttribute("aria-pressed", "false");
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
    updateDisplayFrom(accumulatedElapsedMs);
  }

  function reset() {
    isRunning = false;
    accumulatedElapsedMs = 0;
    startTimestampMs = 0;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
    startPauseBtn.textContent = "Start";
    startPauseBtn.setAttribute("aria-pressed", "false");
    updateDisplayFrom(0);
    lapBtn.disabled = true;
    resetBtn.disabled = true;
  }

  function toggleStartPause() {
    if (isRunning) pause(); else start();
  }

  // Laps rendering and logic
  function renderLaps() {
    lapsBody.innerHTML = "";
    if (lapTimestampsMs.length === 0) return;

    const totals = lapTimestampsMs;
    const deltas = totals.map((t, i) => i === 0 ? t : t - totals[i - 1]);

    for (let i = totals.length - 1; i >= 0; i--) {
      const lapNumber = i + 1;
      const total = totals[i];
      const delta = deltas[i];
      const tTotal = formatTime(total);
      const tDelta = formatTime(delta);

      const tr = document.createElement("tr");

      const c1 = document.createElement("td");
      const c2 = document.createElement("td");
      const c3 = document.createElement("td");

      c1.textContent = String(lapNumber);
      c2.textContent = `${tDelta.hStr}:${tDelta.mStr}:${tDelta.sStr}.${tDelta.msStr}`;
      c3.textContent = `${tTotal.hStr}:${tTotal.mStr}:${tTotal.sStr}.${tTotal.msStr}`;

      tr.appendChild(c1);
      tr.appendChild(c2);
      tr.appendChild(c3);
      lapsBody.appendChild(tr);
    }
  }

  function recordLap() {
    const elapsed = getElapsedNowMs();
    if (elapsed <= 0) return;
    lapTimestampsMs.push(elapsed);
    renderLaps();
    clearLapsBtn.disabled = lapTimestampsMs.length === 0;
  }

  function clearLaps() {
    lapTimestampsMs = [];
    renderLaps();
    clearLapsBtn.disabled = true;
  }

  // Event bindings
  startPauseBtn.addEventListener("click", toggleStartPause);
  resetBtn.addEventListener("click", () => {
    reset();
  });
  lapBtn.addEventListener("click", () => {
    recordLap();
  });
  clearLapsBtn.addEventListener("click", () => {
    clearLaps();
  });

  // Keyboard shortcuts: Space toggle, L lap, R reset, C clear laps
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.altKey || e.ctrlKey || e.metaKey) return;

    if (e.code === "Space") {
      e.preventDefault();
      toggleStartPause();
    } else if (e.key.toLowerCase() === "l") {
      e.preventDefault();
      if (!lapBtn.disabled) recordLap();
    } else if (e.key.toLowerCase() === "r") {
      e.preventDefault();
      reset();
    } else if (e.key.toLowerCase() === "c") {
      e.preventDefault();
      if (!clearLapsBtn.disabled) clearLaps();
    }
  });

  // Initialize
  updateDisplayFrom(0);
})();


