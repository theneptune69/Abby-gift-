const state = {
  gift1Done: false,
  gift2Done: false,
  answers: { 1: "", 2: "" },
  activeGateGift: null,
  isShowering: false,
};

const screens = {
  intro: document.getElementById("screen-intro"),
  hub: document.getElementById("screen-hub"),
  gift1: document.getElementById("screen-gift-1"),
  gift2: document.getElementById("screen-gift-2"),
};

function showScreen(key) {
  const next = screens[key];
  if (!next) return;

  Object.values(screens).forEach((el) => {
    el.classList.remove("is-visible");
    el.classList.remove("is-active");
  });

  next.classList.add("is-active");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => next.classList.add("is-visible"));
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

requestAnimationFrame(() => screens.intro.classList.add("is-visible"));

document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => showScreen(btn.dataset.go));
});

// Subtle balayage shimmer sparks
(function initShimmer() {
  const layer = document.getElementById("shimmer-layer");
  for (let i = 0; i < 22; i += 1) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.style.width = `${2 + Math.random() * 2.5}px`;
    spark.style.height = `${8 + Math.random() * 10}px`;
    spark.style.left = `${Math.random() * 100}%`;
    spark.style.opacity = `${0.25 + Math.random() * 0.45}`;
    spark.style.animationDuration = `${8 + Math.random() * 9}s`;
    spark.style.animationDelay = `${-Math.random() * 10}s`;
    layer.appendChild(spark);
  }
})();

function handleMediaFallback(imgEl, label) {
  if (imgEl.dataset.fallbackApplied) return;
  imgEl.dataset.fallbackApplied = "true";
  const box = document.createElement("div");
  box.className = "media-fallback";
  box.textContent = `Upload ${label} to the repo root to display this photo.`;
  imgEl.replaceWith(box);
}
window.handleMediaFallback = handleMediaFallback;

function syncHubGlows() {
  const card1 = document.getElementById("gift-card-1");
  const card2 = document.getElementById("gift-card-2");
  const badge1 = document.getElementById("badge-1");
  const badge2 = document.getElementById("badge-2");

  card1.classList.toggle("is-done", state.gift1Done);
  card2.classList.toggle("is-done", state.gift2Done);

  card1.classList.toggle("is-glowing", !state.gift1Done);
  card2.classList.toggle("is-glowing", state.gift1Done && !state.gift2Done);

  badge1.textContent = state.gift1Done ? "Opened" : "Open first";
  badge2.textContent = state.gift2Done
    ? "Opened"
    : state.gift1Done
      ? "Ready for you"
      : "Waiting softly";
}

// Question gate
const overlay = document.getElementById("gate-overlay");
const gateQuestion = document.getElementById("gate-question");
const gateInput = document.getElementById("gate-input");
const gateFeedback = document.getElementById("gate-feedback");
const gateForm = document.getElementById("gate-form");

function openGate(giftNum) {
  state.activeGateGift = giftNum;
  gateFeedback.textContent = "";
  gateInput.value = "";
  gateQuestion.textContent =
    giftNum === 1 ? "What's the panty colour?" : "What's the colour of the bra?";
  overlay.classList.add("is-open");
  setTimeout(() => gateInput.focus(), 60);
}

function closeGate() {
  overlay.classList.remove("is-open");
  state.activeGateGift = null;
}

function unlockGift(giftNum, answerLabel) {
  state.answers[giftNum] = answerLabel;
  closeGate();

  if (giftNum === 1) {
    document.getElementById("answer-note-1").textContent = answerLabel
      ? `Noted: ${answerLabel}`
      : "Kept private — no worries.";
    showScreen("gift1");
  } else {
    document.getElementById("answer-note-2").textContent = answerLabel
      ? `Noted: ${answerLabel}`
      : "Kept private — no worries.";
    showScreen("gift2");
  }
}

document.querySelectorAll("[data-open-gate]").forEach((btn) => {
  btn.addEventListener("click", () => openGate(Number(btn.dataset.openGate)));
});

document.getElementById("gate-close").addEventListener("click", closeGate);
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeGate();
});

gateForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = gateInput.value.trim();
  if (!val) {
    gateFeedback.textContent = "Type anything, or click 'Skip / keep private'.";
    return;
  }
  unlockGift(state.activeGateGift, val);
});

document.getElementById("gate-skip").addEventListener("click", () => {
  if (state.activeGateGift) unlockGift(state.activeGateGift, "");
});

document.querySelectorAll("[data-back-gift]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const giftNum = Number(btn.dataset.backGift);
    if (giftNum === 1) state.gift1Done = true;
    if (giftNum === 2) {
      state.gift2Done = true;
      pauseAudio();
    }
    syncHubGlows();
    showScreen("hub");
  });
});

// Audio player & vinyl
const audio = document.getElementById("abby-audio");
const playToggle = document.getElementById("play-toggle");
const vinylDisc = document.getElementById("vinyl-disc");
const seekSlider = document.getElementById("seek-slider");
const volumeSlider = document.getElementById("volume-slider");
const timeDisplay = document.getElementById("time-display");
const audioStatus = document.getElementById("audio-status");

audio.volume = Number(volumeSlider.value);

function formatTime(sec) {
  if (!Number.isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function pauseAudio() {
  audio.pause();
  vinylDisc.classList.remove("is-spinning");
  playToggle.textContent = "Play";
}

playToggle.addEventListener("click", async () => {
  if (audio.paused) {
    try {
      await audio.play();
      vinylDisc.classList.add("is-spinning");
      playToggle.textContent = "Pause";
      audioStatus.textContent = "";
    } catch {
      audioStatus.textContent = "Add abby-song.mp3 to the repository root to play audio.";
    }
  } else {
    pauseAudio();
  }
});

audio.addEventListener("timeupdate", () => {
  if (audio.duration) {
    seekSlider.value = (audio.currentTime / audio.duration) * 100;
  }
  timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
});

audio.addEventListener("ended", pauseAudio);

seekSlider.addEventListener("input", () => {
  if (audio.duration) {
    audio.currentTime = (Number(seekSlider.value) / 100) * audio.duration;
  }
});

volumeSlider.addEventListener("input", () => {
  audio.volume = Number(volumeSlider.value);
});

// "You're perfect" full-screen shower -> redirect to Intro
const perfectBtn = document.getElementById("perfect-shower-btn");
const perfectLayer = document.getElementById("perfect-layer");

perfectBtn.addEventListener("click", () => {
  if (state.isShowering) return;
  state.isShowering = true;
  pauseAudio();

  const total = 34;
  for (let i = 0; i < total; i += 1) {
    const badge = document.createElement("span");
    badge.className = "perfect-badge";
    badge.textContent = "You're perfect";
    badge.style.left = `${4 + Math.random() * 82}%`;
    badge.style.animationDelay = `${Math.random() * 1.1}s`;
    badge.style.animationDuration = `${2.2 + Math.random() * 1.1}s`;
    perfectLayer.appendChild(badge);
  }

  setTimeout(() => {
    perfectLayer.innerHTML = "";
    state.isShowering = false;
    showScreen("intro");
  }, 3200);
});
