// Teacher mode: maths gate, children list, per-child settings and progress, backup.
import { h } from "./dom.js";
import { makeChallenge } from "./gate.js";
import { normalizeSettings, newProfile, exportState, parseImport } from "./store.js";
import { LEVELS } from "./levels.js";
import { AVATARS, avatarSvg } from "./avatars.js";

const MEDAL_NAME = { gold: "Gold", silver: "Silber", bronze: "Bronze" };

// ---------- Gate ----------
function openGate(onSuccess) {
  let challenge = makeChallenge();
  let entry = "";
  const q = h("div", { class: "gate-q" });
  const input = h("output", { class: "gate-input" });
  const msg = h("div", { class: "gate-msg" });
  const dialog = h("dialog", {});
  const refresh = () => {
    q.textContent = challenge.question;
    input.textContent = entry || " ";
  };
  const submit = () => {
    if (Number(entry) === challenge.answer && entry !== "") {
      dialog.close();
      onSuccess();
      return;
    }
    msg.textContent = "Leider falsch – neue Rechnung.";
    challenge = makeChallenge();
    entry = "";
    refresh();
  };
  const key = (label, fn) => h("button", { type: "button", onclick: fn }, label);
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => key(String(d), () => { if (entry.length < 4) entry += d; refresh(); }));
  dialog.append(
    h("p", { style: "margin:0;text-align:center;font-weight:700" }, "Nur für Lehrpersonen"),
    q, input, msg,
    h("div", { class: "keypad" },
      digits,
      key("⌫", () => { entry = entry.slice(0, -1); refresh(); }),
      key("0", () => { if (entry.length < 4) entry += "0"; refresh(); }),
      key("OK", submit)),
    h("div", { class: "row", style: "margin-top:14px" },
      h("button", { class: "secondary", type: "button", onclick: () => dialog.close() }, "Abbrechen")));
  dialog.addEventListener("close", () => dialog.remove());
  refresh();
  document.body.append(dialog);
  dialog.showModal();
}

// api: { getState, setState, show(bar, ...content), done() }
export function openTeacher(api) {
  openGate(() => renderHome(api));
}

const segmented = (options, current, onPick, disabled = () => false) =>
  h("div", { class: "seg", role: "group" },
    options.map(([value, label]) =>
      h("button", {
        type: "button",
        "aria-pressed": String(value === current),
        disabled: disabled(value),
        onclick: () => onPick(value),
      }, label)));

// ---------- Home ----------
function renderHome(api) {
  const { profiles } = api.getState();
  const bar = [
    h("button", { class: "icon-btn", "aria-label": "Lehrpersonenmodus verlassen", onclick: api.done }, "‹"),
    h("h1", {}, "Lehrpersonenmodus"),
  ];
  const list = profiles.length
    ? profiles.map((p) =>
        h("div", { class: "kid-row" },
          h("div", { class: "avatar", html: avatarSvg(p.avatar) }),
          h("span", { class: "name" }, p.name),
          h("button", { class: "secondary", onclick: () => renderEdit(api, p.id) }, "Bearbeiten"),
          h("button", {
            class: "secondary danger",
            onclick: () => {
              if (!confirm(`${p.name} wirklich löschen? Der Fortschritt geht verloren.`)) return;
              api.setState({ profiles: api.getState().profiles.filter((x) => x.id !== p.id) });
              renderHome(api);
            },
          }, "Löschen")))
    : [h("p", { class: "note" }, "Noch keine Kinder angelegt.")];

  const backupMsg = h("p", { class: "note" });
  const fileInput = h("input", { type: "file", accept: ".json,application/json", class: "hidden" });
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    try {
      const next = parseImport(await file.text());
      if (!confirm(`Sicherung mit ${next.profiles.length} Kind(ern) laden? Die jetzigen Daten werden ersetzt.`)) return;
      api.setState(next);
      renderHome(api);
    } catch (err) {
      backupMsg.className = "error";
      backupMsg.textContent = err.message;
    }
  });

  api.show(bar,
    h("section", { class: "panel" },
      h("h2", {}, "Kinder"),
      list,
      h("div", { class: "row", style: "justify-content:flex-start;margin-top:14px" },
        h("button", { class: "primary", onclick: () => renderEdit(api, null) }, "+ Kind hinzufügen"))),
    h("section", { class: "panel" },
      h("h2", {}, "Sicherung"),
      h("p", { class: "note" }, "Die Daten bleiben auf diesem Gerät. Mit einer Sicherungsdatei können sie auf ein anderes Gerät übertragen werden. Die Datei enthält die Namen der Kinder."),
      h("div", { class: "row", style: "justify-content:flex-start" },
        h("button", { class: "secondary", onclick: () => exportBackup(api.getState()) }, "Sicherung speichern"),
        h("button", { class: "secondary", onclick: () => fileInput.click() }, "Sicherung laden"),
        fileInput),
      backupMsg));
}

async function exportBackup(state) {
  const name = `uhrzeit-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([exportState(state)], name, { type: "application/json" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch {
      // Cancelled or not allowed: fall back to a download.
    }
  }
  const a = h("a", { href: URL.createObjectURL(file), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ---------- Edit one child ----------
function renderEdit(api, profileId) {
  const existing = api.getState().profiles.find((p) => p.id === profileId);
  const draft = existing
    ? structuredClone(existing)
    : { ...newProfile("", AVATARS[0].id) };
  const isNew = !existing;

  const bar = [
    h("button", { class: "icon-btn", "aria-label": "Zurück", onclick: () => renderHome(api) }, "‹"),
    h("h1", {}, isNew ? "Neues Kind" : draft.name),
  ];

  const nameInput = h("input", { class: "text-input", type: "text", maxlength: "30", value: draft.name, placeholder: "Name", autocomplete: "off" });
  nameInput.addEventListener("input", () => { draft.name = nameInput.value; });
  const error = h("p", { class: "error" });

  const avatarGrid = h("div", { class: "avatar-pick" });
  const drawAvatars = () =>
    avatarGrid.replaceChildren(...AVATARS.map((a) =>
      h("button", {
        type: "button", "aria-pressed": String(a.id === draft.avatar), "aria-label": `Figur ${a.id.slice(1)}`,
        html: a.svg, onclick: () => { draft.avatar = a.id; drawAvatars(); },
      })));
  drawAvatars();

  const settingsBox = h("div", {});
  const set = (patch) => {
    draft.settings = normalizeSettings({ ...draft.settings, ...patch });
    drawSettings();
  };

  function drawSettings() {
    const s = draft.settings;
    const allCount = h("input", { type: "number", min: "1", max: "20", value: String(s.counts[1]), style: "width:72px", class: "text-input" });
    const rows = LEVELS.map((l) => {
      const stat = draft.stats[l.id];
      const open = h("input", { type: "checkbox", class: "switch", "aria-label": `Niveau ${l.id} offen` });
      open.checked = s.open.includes(l.id);
      open.disabled = l.id === 1;
      open.addEventListener("change", () =>
        set(open.checked
          ? { open: [...s.open, l.id], locked: s.locked.filter((x) => x !== l.id) }
          : { open: s.open.filter((x) => x !== l.id), locked: [...s.locked, l.id] }));
      const count = h("input", { type: "number", min: "1", max: "20", value: String(s.counts[l.id]), "aria-label": `Aufgaben Niveau ${l.id}` });
      count.addEventListener("change", () => set({ counts: { ...s.counts, [l.id]: Number(count.value) } }));
      return h("tr", {},
        h("td", {}, String(l.id)),
        h("td", {}, l.title),
        h("td", {}, open),
        h("td", {}, count),
        h("td", {}, stat?.best ? MEDAL_NAME[stat.best] : "–"),
        h("td", {}, stat?.tasks ? `${Math.round((100 * stat.firstTry) / stat.tasks)} % von ${stat.tasks}` : "–"));
    });
    settingsBox.replaceChildren(
      h("h3", {}, "Ansage"),
      h("div", { class: "field" },
        segmented([["analog", "analog: «halb elf»"], ["digital", "digital: «zehn Uhr dreissig»"]], s.speech, (v) => set({ speech: v }))),
      h("div", { class: "field" },
        h("label", {}, "Ton"),
        segmented([[true, "ein"], [false, "aus"]], s.sound, (v) => set({ sound: v }), (v) => v === false && !s.text),
        h("label", {}, "Schrift"),
        segmented([[true, "ein"], [false, "aus"]], s.text, (v) => set({ text: v }), (v) => v === false && !s.sound)),
      h("p", { class: "note" }, "Ton und Schrift können nicht beide aus sein."),
      h("h3", {}, "Zahlen auf der Uhr"),
      h("div", { class: "field" },
        segmented([["all", "alle"], ["quarters", "nur 12, 3, 6, 9"], ["none", "keine"]], s.numbers, (v) => set({ numbers: v }))),
      h("h3", {}, "Nächstes Niveau automatisch freischalten ab"),
      h("div", { class: "field" },
        segmented([["bronze", "Bronze"], ["silver", "Silber"], ["gold", "Gold"]], s.unlockMedal, (v) => set({ unlockMedal: v }))),
      h("h3", {}, "Niveaus"),
      h("div", { class: "field" },
        h("label", {}, "Aufgaben für alle Niveaus:"), allCount,
        h("button", {
          class: "secondary", type: "button",
          onclick: () => set({ counts: Object.fromEntries(LEVELS.map((l) => [l.id, Number(allCount.value)])) }),
        }, "übernehmen")),
      h("table", { class: "level-table" },
        h("thead", {}, h("tr", {}, ["Nr.", "Niveau", "offen", "Aufgaben", "Medaille", "beim 1. Versuch richtig"].map((t) => h("th", {}, t)))),
        h("tbody", {}, rows)));
  }
  drawSettings();

  const save = () => {
    const name = draft.name.trim();
    if (!name) {
      error.textContent = "Bitte einen Namen eingeben.";
      nameInput.focus();
      return;
    }
    const profile = { ...draft, name, settings: normalizeSettings(draft.settings) };
    const { profiles } = api.getState();
    api.setState({ profiles: isNew ? [...profiles, profile] : profiles.map((p) => (p.id === profile.id ? profile : p)) });
    renderHome(api);
  };

  api.show(bar,
    h("section", { class: "panel" },
      h("h2", {}, "Name und Figur"),
      h("div", { class: "field" }, nameInput),
      error,
      avatarGrid),
    h("section", { class: "panel" }, h("h2", {}, "Einstellungen"), settingsBox),
    h("div", { class: "row" },
      h("button", { class: "secondary", onclick: () => renderHome(api) }, "Abbrechen"),
      h("button", { class: "primary", onclick: save }, "Speichern")));
}
