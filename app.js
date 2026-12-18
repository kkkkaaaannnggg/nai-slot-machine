// State
let mode = "danbooru"; // "danbooru" | "normal" | "chaos"
let selectedGender = "RANDOM";
let maleFilterActive = false;
let lastRolledGender = "1girl, solo";
let soundEnabled = true;
let isSpinning = false;
let audioCtx = null;

// Active reels (14 base reels + optional custom CSV reel)
let reels = REEL_DEFINITIONS.map((def) => ({
  ...def,
  locked: false,
  disabled: false,
  current: null
}));

let customCsvTags = [];
let historyItems = [];
let currentStyleVibe = null;

// Clean SVG Icons
const ICONS = {
  reroll: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  locked: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  unlocked: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`,
  eye: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
};

// DOM Elements
const appearanceGrid = document.getElementById("appearanceGrid");
const sceneGrid = document.getElementById("sceneGrid");
const customGrid = document.getElementById("customGrid");
const customCsvSection = document.getElementById("customCsvSection");
const baseTagsInput = document.getElementById("baseTags");
const outputPrompt = document.getElementById("outputPrompt");
const tagCountEl = document.getElementById("tagCount");
const spinBtn = document.getElementById("spinBtn");
const unlockAllBtn = document.getElementById("unlockAllBtn");
const resetAllBtn = document.getElementById("resetAllBtn");
const copyBtn = document.getElementById("copyBtn");
const themeToggle = document.getElementById("themeToggle");
const soundToggle = document.getElementById("soundToggle");
const modeDanbooruBtn = document.getElementById("modeDanbooru");
const modeNormalBtn = document.getElementById("modeNormal");
const modeChaosBtn = document.getElementById("modeChaos");
const machineShell = document.querySelector(".machine-shell");
const popularityFilter = document.getElementById("popularityFilter");
const includeArtistVibe = document.getElementById("includeArtistVibe");
const randomEmphasis = document.getElementById("randomEmphasis");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const csvInput = document.getElementById("csvInput");
const customCsvStatus = document.getElementById("customCsvStatus");
const clearCsvBtn = document.getElementById("clearCsvBtn");
const toastEl = document.getElementById("toast");

const SETTINGS_KEY = "nai_slot_settings_v1";

function saveSettings() {
  try {
    const reelStates = {};
    reels.forEach((r) => {
      if (r.id === "custom_csv") return;
      reelStates[r.id] = {
        disabled: !!r.disabled,
        locked: !!r.locked,
        current: r.locked ? r.current : null
      };
    });

    const data = {
      mode,
      selectedGender,
      maleFilterActive,
      baseTags: baseTagsInput.value,
      popularity: popularityFilter.value,
      includeArtistVibe: includeArtistVibe.checked,
      randomEmphasis: randomEmphasis.checked,
      soundEnabled,
      reelStates
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors (e.g. private mode / quota)
  }
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return;

    if (["danbooru", "normal", "chaos"].includes(data.mode)) {
      mode = data.mode;
    }
    modeDanbooruBtn.classList.toggle("active", mode === "danbooru");
    modeNormalBtn.classList.toggle("active", mode === "normal");
    modeChaosBtn.classList.toggle("active", mode === "chaos");
    machineShell.classList.toggle("chaos-active", mode === "chaos");
    popularityFilter.style.display = mode === "danbooru" ? "inline-block" : "none";

    if (typeof data.selectedGender === "string") {
      selectedGender = data.selectedGender;
      maleFilterActive = !!data.maleFilterActive;
      document.querySelectorAll(".pill-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.gender === selectedGender);
      });
    }

    if (typeof data.baseTags === "string") {
      baseTagsInput.value = data.baseTags;
    }

    if (["all", "major", "rare"].includes(data.popularity)) {
      popularityFilter.value = data.popularity;
    }

    if (typeof data.includeArtistVibe === "boolean") {
      includeArtistVibe.checked = data.includeArtistVibe;
    }

    if (typeof data.randomEmphasis === "boolean") {
      randomEmphasis.checked = data.randomEmphasis;
    }

    if (typeof data.soundEnabled === "boolean") {
      soundEnabled = data.soundEnabled;
      soundToggle.classList.toggle("active", soundEnabled);
      const label = soundToggle.querySelector(".btn-label");
      if (label) label.textContent = soundEnabled ? "효과음" : "음소거";
    }

    if (data.reelStates && typeof data.reelStates === "object") {
      reels.forEach((r) => {
        const saved = data.reelStates[r.id];
        if (!saved) return;
        r.disabled = !!saved.disabled;
        r.locked = !!saved.locked;
        if (r.locked && saved.current && saved.current.en) {
          r.current = saved.current;
        }
      });
    }
  } catch {
    // Ignore invalid stored settings
  }
}

// --- Web Audio Synth ---
function ensureAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playTick(freq = 520, duration = 0.025) {
  if (!soundEnabled) return;
  ensureAudio();
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playJackpot() {
  if (!soundEnabled) return;
  ensureAudio();
  if (!audioCtx) return;
  const notes =
    mode === "chaos"
      ? [523.25, 659.25, 783.99, 1046.5]
      : mode === "danbooru"
      ? [493.88, 622.25, 739.99, 987.77]
      : [440, 554.37, 659.25, 880];
  notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    const t = audioCtx.currentTime + idx * 0.05;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  });
}

// --- Helpers ---
const recentHistoryByReel = {};
const recentNounByReel = {};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getTagBaseNoun(enStr) {
  const words = enStr.toLowerCase().trim().split(/[\s,]+/);
  return words[words.length - 1] || enStr;
}

function pickFreshForReel(reelId, arr) {
  if (!arr || arr.length === 0) return null;
  if (arr.length <= 2) return pickRandom(arr);

  if (!recentHistoryByReel[reelId]) recentHistoryByReel[reelId] = [];
  if (!recentNounByReel[reelId]) recentNounByReel[reelId] = [];

  const recent = recentHistoryByReel[reelId];
  const recentNouns = recentNounByReel[reelId];
  const maxRemember = Math.min(120, Math.floor(arr.length * 0.65));
  const checkNoun = ["accessory", "outfit", "prop"].includes(reelId);

  let candidates = arr.filter((item) => {
    if (recent.includes(item.en)) return false;
    if (checkNoun && recentNouns.includes(getTagBaseNoun(item.en))) return false;
    return true;
  });
  if (candidates.length === 0) {
    candidates = arr.filter((item) => !recent.includes(item.en));
  }
  const picked = candidates.length > 0 ? pickRandom(candidates) : pickRandom(arr);

  recent.push(picked.en);
  if (recent.length > maxRemember) recent.shift();

  if (checkNoun) {
    recentNouns.push(getTagBaseNoun(picked.en));
    if (recentNouns.length > 25) recentNouns.shift();
  }
  return picked;
}

function formatPostCount(pc) {
  if (!pc) return "";
  if (pc >= 1000000) return `${(pc / 1000000).toFixed(1)}M`;
  if (pc >= 1000) return `${Math.round(pc / 1000)}k`;
  return String(pc);
}

function getPoolForReel(reel) {
  if (reel.id === "custom_csv") {
    return customCsvTags;
  }

  let pool = [];
  if (mode === "danbooru" && typeof DANBOORU_POOLS !== "undefined" && DANBOORU_POOLS[reel.id]) {
    const raw = DANBOORU_POOLS[reel.id];
    const pop = popularityFilter.value;
    if (raw.length <= 24 || pop === "all") {
      pool = raw;
    } else if (pop === "major") {
      pool = raw.slice(0, Math.max(20, Math.floor(raw.length * 0.42)));
    } else if (pop === "rare") {
      pool = raw.slice(Math.floor(raw.length * 0.42));
    }
  } else if (mode === "chaos") {
    if (Math.random() < 0.25 || typeof DANBOORU_POOLS === "undefined" || !DANBOORU_POOLS[reel.id]) {
      pool = reel.chaos;
    } else {
      pool = DANBOORU_POOLS[reel.id];
    }
  } else {
    pool = reel.normal;
  }

  if (maleFilterActive && mode !== "chaos") {
    const filtered = pool.filter((item) => !item.fem);
    if (filtered.length > 0) pool = filtered;
  }

  return pool;
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 1900);
}

function getReelElement(reelId) {
  return document.querySelector(`.reel-card[data-id="${reelId}"]`);
}

function updateSectionActionButtons() {
  ["appearance", "scene"].forEach((sec) => {
    const secReels = reels.filter((r) => r.section === sec);
    const allLocked = secReels.length > 0 && secReels.every((r) => r.locked);
    const allDisabled = secReels.length > 0 && secReels.every((r) => r.disabled);

    const lockBtn = document.querySelector(`.sec-btn[data-sec="${sec}"][data-sec-action="lock"]`);
    const toggleBtn = document.querySelector(`.sec-btn[data-sec="${sec}"][data-sec-action="toggle"]`);

    if (lockBtn) {
      lockBtn.textContent = allLocked ? "잠금 해제" : "전체 잠금";
      lockBtn.classList.toggle("is-active", allLocked);
    }
    if (toggleBtn) {
      toggleBtn.textContent = allDisabled ? "켜기" : "끄기";
      toggleBtn.classList.toggle("is-off", allDisabled);
    }
  });
}

// --- Render Reels ---
function createReelCard(reel) {
  const card = document.createElement("div");
  card.className = "reel-card";
  card.dataset.id = reel.id;
  if (reel.locked) card.classList.add("locked");
  if (reel.disabled) card.classList.add("disabled");

  const koText = reel.disabled
    ? "꺼짐"
    : reel.current
    ? reel.current.ko
    : "준비됨";
  const enText = reel.disabled
    ? "disabled"
    : reel.current
    ? reel.current.en
    : "ready";
  const pcText =
    !reel.disabled && reel.current && reel.current.pc
      ? formatPostCount(reel.current.pc)
      : "";

  const holdBadge = reel.locked ? `<span class="hold-badge">★ HOLD</span>` : "";

  card.innerHTML = `
    <div class="reel-header">
      <div class="reel-title-wrap">
        <span class="reel-led" aria-hidden="true"></span>
        <div class="reel-title">${reel.title}</div>
        ${holdBadge}
      </div>
      <div class="reel-actions">
        <button class="reel-mini-btn reroll-one" title="이 칸만 리롤">${ICONS.reroll}</button>
        <button class="reel-mini-btn lock-btn ${reel.locked ? "lock-active" : ""}" title="${reel.locked ? "잠금 해제" : "잠금 (HOLD)"}">${reel.locked ? ICONS.locked : ICONS.unlocked}</button>
        <button class="reel-mini-btn toggle-btn ${reel.disabled ? "off-active" : ""}" title="${reel.disabled ? "이 칸 켜기" : "이 칸 끄기"}">${reel.disabled ? ICONS.eyeOff : ICONS.eye}</button>
      </div>
    </div>
    <div class="reel-window" title="${reel.disabled ? "꺼진 상태" : "클릭해서 이 칸만 리롤"}">
      <div class="reel-value-ko">${koText}</div>
      <div class="reel-meta-row">
        <div class="reel-value-en">${enText}</div>
        <span class="reel-pc">${pcText}</span>
      </div>
    </div>
  `;

  const triggerSingleReroll = () => {
    if (isSpinning || reel.disabled) return;
    reel.locked = false;
    saveSettings();
    renderReels();
    spinReels([reel]);
  };

  card.querySelector(".reroll-one").addEventListener("click", (e) => {
    e.stopPropagation();
    triggerSingleReroll();
  });

  card.querySelector(".reel-window").addEventListener("click", triggerSingleReroll);

  card.querySelector(".lock-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    reel.locked = !reel.locked;
    playTick(reel.locked ? 740 : 420, 0.035);
    saveSettings();
    renderReels();
  });

  card.querySelector(".toggle-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    reel.disabled = !reel.disabled;
    playTick(reel.disabled ? 300 : 600, 0.035);
    saveSettings();
    renderReels();
    buildPrompt(false);
  });

  return card;
}

function renderReels() {
  appearanceGrid.innerHTML = "";
  sceneGrid.innerHTML = "";
  customGrid.innerHTML = "";

  reels.forEach((reel) => {
    const card = createReelCard(reel);
    if (reel.section === "appearance") {
      appearanceGrid.appendChild(card);
    } else if (reel.section === "custom") {
      customGrid.appendChild(card);
    } else {
      sceneGrid.appendChild(card);
    }
  });

  updateSectionActionButtons();
}

// --- Spin Logic ---
function rollGenderIfRandom() {
  if (selectedGender === "RANDOM") {
    const picked = pickRandom(RANDOM_GENDER_POOL);
    lastRolledGender = picked.label;
    maleFilterActive = picked.maleFilter;
  } else {
    lastRolledGender = selectedGender;
  }
}

function spinReels(targetReels, isFullSpin = false) {
  if (isSpinning) return;
  const activeReels = targetReels.filter((r) => !r.locked && !r.disabled);
  if (activeReels.length === 0) {
    showToast("돌릴 수 있는 칸이 없습니다 (잠금 또는 꺼짐 확인)");
    return;
  }

  if (isFullSpin) {
    rollGenderIfRandom();
    currentStyleVibe = pickRandom(VIBE_STYLE_TAGS);
  }

  isSpinning = true;
  spinBtn.disabled = true;
  machineShell.classList.add("is-spinning");

  activeReels.forEach((r) => {
    const el = getReelElement(r.id);
    if (el) el.classList.add("spinning");
  });

  // Single clean tick timer instead of per-reel audio spam
  const tickTimer = setInterval(() => {
    playTick(380 + Math.random() * 200, 0.018);
  }, 75);

  const stepMs = activeReels.length > 8 ? 48 : 78;
  activeReels.forEach((reel, index) => {
    const el = getReelElement(reel.id);
    const koEl = el?.querySelector(".reel-value-ko");
    const enEl = el?.querySelector(".reel-value-en");
    const pcEl = el?.querySelector(".reel-pc");

    const timer = setInterval(() => {
      const sample = pickRandom(getPoolForReel(reel));
      if (koEl) koEl.textContent = sample.ko;
      if (enEl) enEl.textContent = sample.en;
    }, 60);

    const stopDelay = 220 + index * stepMs;
    setTimeout(() => {
      clearInterval(timer);
      reel.current = pickFreshForReel(reel.id, getPoolForReel(reel));
      if (el) {
        el.classList.remove("spinning");
        el.classList.add("just-landed");
        setTimeout(() => el.classList.remove("just-landed"), 240);
        if (koEl) koEl.textContent = reel.current.ko;
        if (enEl) enEl.textContent = reel.current.en;
        if (pcEl) {
          pcEl.textContent = reel.current.pc ? formatPostCount(reel.current.pc) : "";
        }
      }
      playTick(620 + index * 24, 0.035);

      if (index === activeReels.length - 1) {
        clearInterval(tickTimer);
        isSpinning = false;
        spinBtn.disabled = false;
        machineShell.classList.remove("is-spinning");
        playJackpot();
        buildPrompt(true);
      }
    }, stopDelay);
  });
}

function spinAll() {
  spinReels(reels, true);
}

// --- Build NAI Prompt ---
function maybeWrapEmphasis(tagStr) {
  if (!randomEmphasis.checked) return tagStr;
  const roll = Math.random();
  if (roll < 0.25) return `{${tagStr}}`;
  if (roll < 0.35) return `{{${tagStr}}}`;
  return tagStr;
}

function buildPrompt(saveToHistory = false) {
  const parts = [];
  const genderTag = selectedGender === "RANDOM" ? lastRolledGender : selectedGender;
  if (genderTag) parts.push(genderTag);

  const base = baseTagsInput.value.trim();
  if (base) parts.push(base);

  const summaryBits = [];
  if (genderTag) summaryBits.push(genderTag.split(",")[0]);

  reels.forEach((reel) => {
    if (!reel.disabled && reel.current) {
      parts.push(maybeWrapEmphasis(reel.current.en));
      if (["hair_color", "hair_style", "eye_color", "outfit", "background"].includes(reel.id)) {
        summaryBits.push(reel.current.ko);
      }
    }
  });

  if (includeArtistVibe.checked && currentStyleVibe) {
    parts.push(currentStyleVibe.en);
  }

  const finalPrompt = parts
    .join(", ")
    .replace(/,\s*,+/g, ", ")
    .replace(/^,\s*|\s*,$/g, "");

  outputPrompt.value = finalPrompt;
  updateTagCount();

  if (saveToHistory && finalPrompt) {
    historyItems.unshift({
      summary: summaryBits.slice(0, 6).join(" · "),
      prompt: finalPrompt,
      mode
    });
    if (historyItems.length > 25) historyItems.pop();
    renderHistory();
  }
}

function updateTagCount() {
  const count = outputPrompt.value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean).length;
  tagCountEl.textContent = `${count} tags`;
}

function renderHistory() {
  if (historyItems.length === 0) {
    historyList.innerHTML = `<div class="empty-history">Space를 눌러 첫 조합을 뽑아보세요.</div>`;
    return;
  }
  historyList.innerHTML = "";
  historyItems.forEach((item) => {
    const modeLabel = item.mode === "chaos" ? "[혼돈] " : item.mode === "normal" ? "[감성] " : "";
    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `
      <div class="history-summary">${modeLabel}${item.summary}</div>
      <div class="history-prompt">${item.prompt}</div>
    `;
    div.addEventListener("click", () => {
      copyText(item.prompt, "기록 프롬프트 복사 완료");
      outputPrompt.value = item.prompt;
      updateTagCount();
    });
    historyList.appendChild(div);
  });
}

async function copyText(text, toastMsg = "프롬프트 복사 완료") {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast(toastMsg);
  } catch {
    outputPrompt.select();
    document.execCommand("copy");
    showToast(toastMsg);
  }
}

// --- Section Quick Controls ---
document.querySelectorAll(".sec-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const sec = btn.dataset.sec;
    const action = btn.dataset.secAction;
    const secReels = reels.filter((r) => r.section === sec);

    if (action === "reroll") {
      spinReels(secReels, false);
    } else if (action === "lock") {
      const allLocked = secReels.every((r) => r.locked);
      secReels.forEach((r) => (r.locked = !allLocked));
      playTick(allLocked ? 420 : 720, 0.035);
      saveSettings();
      renderReels();
      showToast(allLocked ? "섹션 잠금 해제" : "섹션 전체 잠금");
    } else if (action === "toggle") {
      const allDisabled = secReels.every((r) => r.disabled);
      secReels.forEach((r) => (r.disabled = !allDisabled));
      playTick(allDisabled ? 640 : 320, 0.035);
      saveSettings();
      renderReels();
      buildPrompt(false);
      showToast(allDisabled ? "섹션 켜짐" : "섹션 꺼짐");
    }
  });
});

// --- CSV / TXT Upload Handler ---
csvInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const raw = ev.target.result;
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsed = [];

    for (const line of lines) {
      const firstCol = line.split(",")[0].replace(/^"|"$/g, "").trim();
      if (!firstCol || firstCol.toLowerCase() === "tag" || firstCol.toLowerCase() === "name") {
        continue;
      }
      const cleanTag = firstCol.replace(/_/g, " ");
      parsed.push({ ko: "커스텀 태그", en: cleanTag });
    }

    if (parsed.length === 0) {
      showToast("읽을 수 있는 태그가 없습니다");
      return;
    }

    customCsvTags = parsed;
    const existing = reels.find((r) => r.id === "custom_csv");
    if (!existing) {
      reels.push({
        id: "custom_csv",
        section: "custom",
        icon: "",
        title: `커스텀 (${file.name.slice(0, 12)})`,
        locked: false,
        disabled: false,
        current: pickRandom(customCsvTags)
      });
    } else {
      existing.title = `커스텀 (${file.name.slice(0, 12)})`;
      existing.current = pickRandom(customCsvTags);
    }

    customCsvStatus.textContent = `${file.name} (${parsed.length.toLocaleString()}개 태그)`;
    customCsvSection.classList.remove("hidden");
    renderReels();
    buildPrompt(false);
    showToast(`${parsed.length.toLocaleString()}개 커스텀 태그 로드됨`);
  };
  reader.readAsText(file, "UTF-8");
  csvInput.value = "";
});

clearCsvBtn.addEventListener("click", () => {
  customCsvTags = [];
  reels = reels.filter((r) => r.id !== "custom_csv");
  customCsvSection.classList.add("hidden");
  renderReels();
  buildPrompt(false);
  showToast("커스텀 릴 제거됨");
});

// --- Event Listeners ---
spinBtn.addEventListener("click", spinAll);

unlockAllBtn.addEventListener("click", () => {
  reels.forEach((r) => {
    r.locked = false;
  });
  playTick(600, 0.035);
  saveSettings();
  renderReels();
  showToast("잠금 모두 해제됨");
});

resetAllBtn.addEventListener("click", () => {
  reels.forEach((r) => {
    r.locked = false;
    r.disabled = false;
  });
  playTick(640, 0.035);
  saveSettings();
  renderReels();
  buildPrompt(false);
  showToast("모든 슬롯 초기화됨");
});

copyBtn.addEventListener("click", () => copyText(outputPrompt.value));

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggle.classList.toggle("active", soundEnabled);
  const label = soundToggle.querySelector(".btn-label");
  if (label) label.textContent = soundEnabled ? "효과음" : "음소거";
  saveSettings();
});

function applyTheme(theme) {
  const isDark = theme === "dark";
  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  const label = themeToggle.querySelector(".btn-label");
  if (label) label.textContent = isDark ? "라이트" : "다크";
}

themeToggle.addEventListener("click", () => {
  const isCurrentlyDark = document.documentElement.getAttribute("data-theme") === "dark";
  const nextTheme = isCurrentlyDark ? "light" : "dark";
  localStorage.setItem("nai_slot_theme", nextTheme);
  applyTheme(nextTheme);
  playTick(nextTheme === "light" ? 700 : 480, 0.03);
});

document.querySelectorAll(".pill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedGender = btn.dataset.gender;
    maleFilterActive = btn.dataset.maleFilter === "true";
    if (selectedGender === "RANDOM") {
      rollGenderIfRandom();
      showToast(`랜덤 성별 (현재: ${lastRolledGender})`);
    } else if (maleFilterActive) {
      showToast("남자 모드 · 여성 전용 태그 필터링");
    }
    playTick(620, 0.03);
    saveSettings();
    buildPrompt(false);
  });
});

function setMode(newMode) {
  mode = newMode;
  modeDanbooruBtn.classList.toggle("active", mode === "danbooru");
  modeNormalBtn.classList.toggle("active", mode === "normal");
  modeChaosBtn.classList.toggle("active", mode === "chaos");
  machineShell.classList.toggle("chaos-active", mode === "chaos");
  popularityFilter.style.display = mode === "danbooru" ? "inline-block" : "none";
  playTick(mode === "chaos" ? 800 : 560, 0.035);
  saveSettings();
  if (mode === "chaos") {
    showToast("혼돈 모드 활성화 · 성별 필터 해제");
  }
}

modeDanbooruBtn.addEventListener("click", () => setMode("danbooru"));
modeNormalBtn.addEventListener("click", () => setMode("normal"));
modeChaosBtn.addEventListener("click", () => setMode("chaos"));

popularityFilter.addEventListener("change", () => saveSettings());

[includeArtistVibe, randomEmphasis].forEach((el) => {
  el.addEventListener("change", () => {
    saveSettings();
    buildPrompt(false);
  });
});

baseTagsInput.addEventListener("input", () => {
  saveSettings();
  buildPrompt(false);
});
outputPrompt.addEventListener("input", updateTagCount);

document.querySelectorAll(".chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    baseTagsInput.value = btn.dataset.preset;
    saveSettings();
    buildPrompt(false);
  });
});

clearHistoryBtn.addEventListener("click", () => {
  historyItems = [];
  renderHistory();
});

window.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if (e.code === "Space") {
    e.preventDefault();
    spinAll();
  } else if (e.key === "c" && !e.ctrlKey && !e.metaKey && !e.altKey) {
    copyText(outputPrompt.value);
  }
});

// Init
applyTheme(localStorage.getItem("nai_slot_theme") === "dark" ? "dark" : "light");
loadSettings();
rollGenderIfRandom();
reels.forEach((r) => {
  if (!r.current) {
    r.current = pickFreshForReel(r.id, getPoolForReel(r));
  }
});
currentStyleVibe = pickRandom(VIBE_STYLE_TAGS);
renderReels();
buildPrompt(false);
