// ===== Theme (dark/light) =====
const STORAGE_KEY = "yousuf-theme";
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const iconSun = document.getElementById("iconSun");
const iconMoon = document.getElementById("iconMoon");

function applyTheme(theme) {
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme !== "light");
  root.style.colorScheme = theme;
  iconSun.setAttribute("data-show", theme === "light");
  iconMoon.setAttribute("data-show", theme !== "light");
}

function readStoredTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function haptic(duration = 12) {
  try {
    navigator.vibrate?.(duration);
  } catch {
    /* no haptic hardware */
  }
}

applyTheme(readStoredTheme());

themeToggle.addEventListener("click", () => {
  const next = root.classList.contains("light") ? "dark" : "light";
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* private mode */
  }
  applyTheme(next);
  haptic(10);
});

// ===== Clock =====
const clockTime = document.getElementById("clockTime");
const clockDate = document.getElementById("clockDate");

function formatClock(date) {
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
function formatDate(date) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}
function tickClock() {
  const now = new Date();
  clockTime.textContent = formatClock(now);
  clockDate.textContent = formatDate(now);
}
tickClock();
setInterval(tickClock, 1000);

// ===== Toast =====
const toastPill = document.getElementById("toastPill");
const toastMessage = document.getElementById("toastMessage");
let toastHideTimer = null;
let toastLeaveTimer = null;

function showToast(message) {
  if (toastHideTimer) clearTimeout(toastHideTimer);
  if (toastLeaveTimer) clearTimeout(toastLeaveTimer);
  toastPill.classList.remove("leaving");
  toastMessage.textContent = message;
  toastPill.classList.add("visible");
  toastHideTimer = setTimeout(() => {
    toastPill.classList.add("leaving");
    toastLeaveTimer = setTimeout(() => {
      toastPill.classList.remove("visible", "leaving");
    }, 160);
  }, 1800);
}

// ===== Copy link =====
const copyLinkBtn = document.getElementById("copyLinkBtn");
const iconCheck = document.getElementById("iconCheck");
const iconLink = document.getElementById("iconLink");
const copyLinkLabel = document.getElementById("copyLinkLabel");

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }
}

copyLinkBtn.addEventListener("click", async () => {
  haptic(12);
  const ok = await writeClipboard(window.location.href);
  if (ok) {
    iconCheck.setAttribute("data-show", "true");
    iconLink.setAttribute("data-show", "false");
    copyLinkLabel.textContent = "کۆپیکرا";
    showToast("لینک کۆپیکرا");
    setTimeout(() => {
      iconCheck.setAttribute("data-show", "false");
      iconLink.setAttribute("data-show", "true");
      copyLinkLabel.textContent = "کۆپیکردنی لینک";
    }, 1800);
  } else {
    showToast("نەتوانرا لینک کۆپی بکرێت");
  }
});

// ===== Music player (plays a real audio file you provide) =====
// Add your own legally-obtained audio file at: music/salawat.mp3
const track = document.getElementById("track");
const playBtn = document.getElementById("playBtn");
const iconPlay = document.getElementById("iconPlay");
const iconPause = document.getElementById("iconPause");
const wave = document.getElementById("wave");
const progressFill = document.getElementById("progressFill");
const progressTime = document.getElementById("progressTime");

function formatElapsed(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function setPlayingUI(playing) {
  iconPlay.setAttribute("data-show", String(!playing));
  iconPause.setAttribute("data-show", String(playing));
  wave.setAttribute("data-on", String(playing));
  playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
}

// Some MP3 files report an unreliable duration (Infinity or NaN) until the
// browser has scanned the whole file. This forces an accurate duration by
// briefly seeking near the end, then resets playback to where it was.
function fixDuration() {
  if (Number.isFinite(track.duration)) return;
  const resumeTime = track.currentTime;
  const wasPlaying = !track.paused;
  track.currentTime = 1e9;
  const restore = () => {
    track.removeEventListener("timeupdate", restore);
    track.currentTime = resumeTime;
    if (wasPlaying) track.play().catch(() => {});
  };
  track.addEventListener("timeupdate", restore);
}

track.addEventListener("durationchange", fixDuration);
track.addEventListener("loadedmetadata", fixDuration);

track.addEventListener("timeupdate", () => {
  const duration = track.duration;
  const progress = Number.isFinite(duration) && duration > 0
    ? (track.currentTime / duration) * 100
    : 0;
  progressFill.style.width = `${progress}%`;
  progressTime.textContent = formatElapsed(track.currentTime);
});

track.addEventListener("ended", () => setPlayingUI(false));
track.addEventListener("pause", () => setPlayingUI(false));
track.addEventListener("play", () => setPlayingUI(true));

playBtn.addEventListener("click", async () => {
  haptic(10);
  try {
    if (track.paused) {
      await track.play();
    } else {
      track.pause();
    }
  } catch {
    showToast("فایلی گۆرانی زیاد بکە بۆ لێدان");
  }
});

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();
