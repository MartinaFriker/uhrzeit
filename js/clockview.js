// SVG clock with coupled hands: the child turns the minute hand, the hour hand follows.
import { handAngles, angleFromPoint, dragMinute, snap } from "./clockmath.js";

const NS = "http://www.w3.org/2000/svg";
const R = 95;

const el = (name, attrs = {}) => {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

export function createClock(container, { numbers = "all", interactive = true, onChange } = {}) {
  const svg = el("svg", { viewBox: "-100 -100 200 200", class: "clock" + (interactive ? " interactive" : "") });
  svg.setAttribute("role", "img");
  svg.appendChild(el("circle", { r: R, class: "clock-face" }));

  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;
    const a = (i * 6 * Math.PI) / 180;
    const r1 = big ? R - 12 : R - 7;
    svg.appendChild(el("line", {
      x1: Math.sin(a) * r1, y1: -Math.cos(a) * r1,
      x2: Math.sin(a) * (R - 3), y2: -Math.cos(a) * (R - 3),
      class: big ? "tick tick-big" : "tick",
    }));
  }

  const numGroup = el("g", { class: "numbers" });
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 * Math.PI) / 180;
    const t = el("text", { x: Math.sin(a) * 70, y: -Math.cos(a) * 70, "data-n": n, class: "num" });
    t.textContent = n;
    numGroup.appendChild(t);
  }
  svg.appendChild(numGroup);

  const hourHand = el("g", { class: "hand hand-hour" });
  hourHand.appendChild(el("line", { x1: 0, y1: 10, x2: 0, y2: -48 }));
  const minuteHand = el("g", { class: "hand hand-minute" });
  minuteHand.appendChild(el("line", { x1: 0, y1: 12, x2: 0, y2: -78 }));
  minuteHand.appendChild(el("line", { x1: 0, y1: 12, x2: 0, y2: -78, class: "grab" }));
  svg.appendChild(hourHand);
  svg.appendChild(minuteHand);
  svg.appendChild(el("circle", { r: 6, class: "hub" }));
  container.appendChild(svg);

  let value = 0;
  let anim = null;

  function draw(v) {
    const { minute, hour } = handAngles(v);
    minuteHand.setAttribute("transform", `rotate(${minute})`);
    hourHand.setAttribute("transform", `rotate(${hour})`);
  }

  function setNumbers(mode) {
    numGroup.querySelectorAll("text").forEach((t) => {
      const n = Number(t.dataset.n);
      t.style.display = mode === "none" || (mode === "quarters" && n % 3) ? "none" : "";
    });
  }

  function setValue(v, { animate = false } = {}) {
    if (anim) cancelAnimationFrame(anim);
    anim = null;
    if (!animate) {
      value = snap(v);
      draw(value);
      return Promise.resolve();
    }
    // Turn forwards (like a real clock) from the current value to the target.
    const from = value;
    let delta = (((snap(v) - from) % 720) + 720) % 720;
    const duration = 600 + delta * 4;
    const start = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const k = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - k) ** 3;
        draw(from + delta * eased);
        if (k < 1) anim = requestAnimationFrame(step);
        else { value = snap(v); draw(value); anim = null; resolve(); }
      };
      anim = requestAnimationFrame(step);
    });
  }

  // Dragging anywhere on the clock turns the minute hand; movement is relative.
  let drag = null;
  const pointAngle = (e) => {
    const box = svg.getBoundingClientRect();
    return angleFromPoint(box.left + box.width / 2, box.top + box.height / 2, e.clientX, e.clientY);
  };

  if (interactive) {
    svg.addEventListener("pointerdown", (e) => {
      if (anim || svg.classList.contains("locked")) return;
      e.preventDefault();
      drag = { angle: pointAngle(e), raw: value, id: e.pointerId };
      try {
        svg.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic or already released pointers cannot be captured; dragging still works.
      }
      minuteHand.classList.add("active");
    });
    svg.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      // A running reveal animation or a locked clock ignores a finger that is still down.
      if (anim || svg.classList.contains("locked")) return;
      const angle = pointAngle(e);
      drag.raw = dragMinute(drag.raw, drag.angle, angle);
      drag.angle = angle;
      const next = snap(drag.raw);
      if (next !== value) {
        value = next;
        draw(value);
        onChange?.(value);
      }
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      minuteHand.classList.remove("active");
      drag = null;
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
  }

  setNumbers(numbers);
  draw(value);

  return {
    setValue,
    getValue: () => value,
    setNumbers,
    lock: (on) => {
      svg.classList.toggle("locked", on);
      if (on) drag = null;
    },
    destroy: () => { if (anim) cancelAnimationFrame(anim); svg.remove(); },
  };
}
