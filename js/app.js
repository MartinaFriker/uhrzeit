// Screens for the child: choose yourself, choose a level, set the clock, see the medal.
import { h } from "./dom.js";
import { createStore } from "./store.js";
import { LEVELS, isMixed, pickTimes, exampleTimes } from "./levels.js";
import { analogText, digitalText, digitalDigits } from "./timewords.js";
import { isCorrect, startValue } from "./clockmath.js";
import { recordRound } from "./progress.js";
import { createClock } from "./clockview.js";
import { avatarSvg } from "./avatars.js";
import { speak, tone } from "./speak.js";
import { openTeacher } from "./teacher.js";

const store = createStore();
let state = store.load();
const topbar = document.getElementById("topbar");
const main = document.getElementById("main");
let cleanups = [];

export const getState = () => state;
export function setState(next) {
  state = next;
  store.save(state);
}
const profileById = (id) => state.profiles.find((p) => p.id === id);
function updateProfile(p) {
  setState({ profiles: state.profiles.map((x) => (x.id === p.id ? p : x)) });
}

// Stop timers, clocks and speech of the previous screen. Every render* calls this first.
function leaveScreen() {
  cleanups.forEach((f) => f());
  cleanups = [];
  globalThis.speechSynthesis?.cancel();
}

function show(bar, ...content) {
  topbar.replaceChildren(...bar);
  main.replaceChildren(...content);
  window.scrollTo(0, 0);
}

const gearIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`;
const backBtn = (label, onclick) => h("button", { class: "icon-btn", "aria-label": label, onclick }, "‹");
const medalBadge = (medal, big = false) =>
  h("div", { class: `medal ${medal}${big ? " big pop" : ""}`, title: MEDAL_NAME[medal] }, "★");
const MEDAL_NAME = { gold: "Gold", silver: "Silber", bronze: "Bronze" };

const spokenText = (p, v) => (p.settings.speech === "digital" ? digitalText(v) : analogText(v));
const writtenText = (p, v) => (p.settings.speech === "digital" ? digitalDigits(v) : analogText(v));

const teacherApi = {
  getState,
  setState,
  show: (bar, ...content) => { leaveScreen(); show(bar, ...content); },
  done: () => renderStart(),
};

// ---------- Start ----------
export function renderStart() {
  leaveScreen();
  const bar = [
    h("h1", {}, "Uhr stellen"),
    h("button", { class: "icon-btn", "aria-label": "Lehrpersonenmodus", html: gearIcon, onclick: () => openTeacher(teacherApi) }),
  ];
  if (!state.profiles.length) {
    show(bar, h("p", { class: "empty" }, "Noch keine Kinder angelegt.", h("br"), "Die Lehrperson tippt oben rechts auf das Zahnrad."));
    return;
  }
  show(bar, h("div", { class: "kids" },
    state.profiles.map((p) =>
      h("button", { class: "kid", onclick: () => renderLevels(p.id) },
        h("div", { class: "avatar", html: avatarSvg(p.avatar) }),
        h("span", {}, p.name)))));
}

// ---------- Levels ----------
function renderLevels(profileId) {
  leaveScreen();
  const p = profileById(profileId);
  if (!p) return renderStart();
  const bar = [
    backBtn("Zurück", renderStart),
    h("div", { class: "avatar", style: "width:52px;height:52px", html: avatarSvg(p.avatar) }),
    h("h1", {}, p.name),
  ];
  const cards = LEVELS.map((l) => {
    const open = p.settings.open.includes(l.id);
    const examples = exampleTimes(l.id);
    const mini = h("div", { class: "mini" });
    const example = h("div", { class: "example" });
    const clock = createClock(mini, { numbers: p.settings.numbers, interactive: false });
    let i = 0;
    const showExample = () => {
      const v = examples[i % examples.length];
      clock.setValue(v);
      example.textContent = writtenText(p, v);
      i++;
    };
    showExample();
    if (examples.length > 1) {
      const timer = setInterval(showExample, 2500);
      cleanups.push(() => clearInterval(timer));
    }
    const best = p.stats[l.id]?.best;
    return h("button", {
      class: `level${open ? "" : " locked"}${isMixed(l.id) ? " mixed" : ""}`,
      "aria-disabled": open ? null : "true",
      onclick: () => open && renderTask(p.id, l.id),
    },
      h("span", { class: "nr" }, `Niveau ${l.id}`),
      h("span", { class: "title" }, l.title),
      mini, example,
      open ? (best ? medalBadge(best) : null) : h("span", { class: "lock", "aria-label": "gesperrt" }, "🔒"));
  });
  show(bar, h("div", { class: "levels" }, cards));
}

// ---------- Task ----------
function renderTask(profileId, levelId) {
  leaveScreen();
  const p = profileById(profileId);
  const s = p.settings;
  const level = LEVELS.find((l) => l.id === levelId);
  const times = pickTimes(levelId, s.counts[levelId]);
  const marks = times.map(() => null); // "done" | "miss"
  let index = 0;
  let attempt = 1;
  let busy = false;

  const promptText = h("div", { class: "prompt-text" });
  const speakBtn = h("button", { class: "speak-btn", "aria-label": "Nochmals hören", onclick: () => say() }, "🔊");
  const feedback = h("div", { class: "feedback" });
  const dots = h("div", { class: "dots" });
  const done = h("button", { class: "primary", onclick: () => check() }, "Fertig");
  const clockWrap = h("div", { class: "clock-wrap" });
  const clock = createClock(clockWrap, { numbers: s.numbers, onChange: () => { feedback.textContent = ""; } });
  cleanups.push(() => clock.destroy());
  const svg = clockWrap.querySelector("svg");

  const bar = [
    backBtn("Abbrechen", () => renderLevels(p.id)),
    h("h1", {}, `Niveau ${level.id}: ${level.title}`),
  ];
  show(bar, h("div", { class: "task" },
    h("div", { class: "side" }, h("div", { class: "prompt" }, s.sound ? speakBtn : null, promptText), dots, feedback, done),
    clockWrap));

  const target = () => times[index];

  function say() {
    return s.sound ? speak(spokenText(p, target())) : false;
  }

  function drawDots() {
    dots.replaceChildren(...marks.map((m, i) => h("i", { class: [m, i === index ? "now" : ""].filter(Boolean).join(" ") })));
  }

  function setPrompt() {
    const spoke = say();
    // Without sound (setting or no voice) the text is always shown.
    if (s.text || !spoke) {
      promptText.textContent = writtenText(p, target());
      promptText.classList.remove("hidden-text");
    } else {
      promptText.textContent = "Hör gut zu …";
      promptText.classList.add("hidden-text");
    }
  }

  function startTask() {
    attempt = 1;
    busy = false;
    clock.lock(false);
    svg.classList.remove("good", "bad");
    feedback.className = "feedback";
    feedback.textContent = "";
    done.disabled = false;
    clock.setValue(startValue(target()));
    drawDots();
    setPrompt();
  }

  const wait = (ms) => new Promise((r) => { const t = setTimeout(r, ms); cleanups.push(() => clearTimeout(t)); });

  async function check() {
    if (busy) return;
    busy = true;
    if (isCorrect(clock.getValue(), target())) {
      marks[index] = marks[index] ?? "done";
      svg.classList.add("good");
      feedback.className = "feedback good";
      feedback.textContent = attempt === 1 ? "Richtig!" : "Jetzt stimmt's!";
      if (s.sound) tone("good");
      clock.lock(true);
      await wait(1100);
      return next();
    }
    if (s.sound) tone("bad");
    if (attempt === 1) {
      attempt = 2;
      marks[index] = "miss";
      svg.classList.add("bad");
      feedback.className = "feedback bad";
      feedback.textContent = "Noch nicht – probier nochmal!";
      await wait(700);
      svg.classList.remove("bad");
      busy = false;
      return;
    }
    // Second miss: show the right answer.
    clock.lock(true);
    done.disabled = true;
    feedback.className = "feedback bad";
    feedback.textContent = "So wäre es richtig:";
    promptText.textContent = writtenText(p, target());
    promptText.classList.remove("hidden-text");
    await clock.setValue(target(), { animate: true });
    await wait(1800);
    next();
  }

  function next() {
    if (!main.contains(clockWrap)) return; // screen was left meanwhile
    index++;
    if (index < times.length) return startTask();
    const firstTry = marks.filter((m) => m === "done").length;
    const r = recordRound(profileById(p.id), levelId, firstTry, times.length);
    updateProfile(r.profile);
    renderResult(p.id, levelId, r, firstTry, times.length);
  }

  startTask();
}

// ---------- Result ----------
function renderResult(profileId, levelId, r, firstTry, total) {
  leaveScreen();
  const p = profileById(profileId);
  const bar = [backBtn("Zu den Niveaus", () => renderLevels(p.id)), h("h1", {}, p.name)];
  if (p.settings.sound) tone("good");
  show(bar, h("div", { class: "result" },
    medalBadge(r.medal, true),
    h("h2", {}, MEDAL_NAME[r.medal] + "!"),
    h("p", {}, `${firstTry} von ${total} beim ersten Versuch richtig`),
    r.unlocked ? h("div", { class: "unlock pop" }, `🔓 Neues Niveau frei: Niveau ${r.unlocked}`) : null,
    h("div", { class: "row" },
      h("button", { class: "secondary", onclick: () => renderTask(p.id, levelId) }, "Nochmals"),
      h("button", { class: "primary", onclick: () => renderLevels(p.id) }, "Weiter"))));
}

renderStart();
