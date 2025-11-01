import { burstConfetti, burstHeartsArea } from "./confetti.js";

// Hard guard: content will be mounted only after correct code.
// Wrong code means: modal stays open, body remains no-scroll, and nothing is rendered.
document.body.classList.add("no-scroll");

const state = {
  storedHash: "8da0486507980448a02e547557a700318c7675c3311337aca3420fa47c173fbc", // sha256('021108')
  gate: document.getElementById("gate"),
  content: document.getElementById("content"),
  contentTpl: document.getElementById("contentTpl"),
  modalBackdrop: document.getElementById("modalBackdrop"),
  modal: document.getElementById("verifyModal"),
  input: document.getElementById("codeInput"),
  msg: document.getElementById("msg"),
  heartsCanvas: document.getElementById("heartsCanvas"),
  confettiCanvas: document.getElementById("confettiCanvas"),
};

let lastFocused = null;
function openModal() {
  lastFocused = document.activeElement;
  state.modalBackdrop.classList.add("open");
  state.modal.setAttribute("aria-hidden", "false");
  state.input.value = "";
  state.msg.textContent = "";
  state.msg.style.color = "#b91c1c";
  setTimeout(() => state.input.focus(), 100);
}
function closeModal() {
  state.modalBackdrop.classList.remove("open");
  state.modal.setAttribute("aria-hidden", "true");
  if (lastFocused) lastFocused.focus();
}
document.getElementById("openBtn").addEventListener("click", openModal);
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
state.modalBackdrop.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
  }
  if (e.key === "Tab") {
    const focusables = state.modal.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])');
    const first = focusables[0],
      last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

async function sha256Hex(str) {
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
window.__hash = (s) => sha256Hex(s).then(console.log);

function mountContent() {
  // Inject content only after correct code
  const frag = state.contentTpl.content.cloneNode(true);
  state.content.appendChild(frag);
  state.content.classList.remove("hidden");
  document.body.classList.remove("no-scroll");
  initMountedContent();
}

async function verifyCode() {
  const code = state.input.value.trim();
  if (code.length !== 6) {
    state.msg.textContent = "Kode harus 6 karakter.";
    return;
  }
  const hashed = await sha256Hex(code);
  if (hashed === state.storedHash) {
    state.msg.textContent = "✅ Kode benar!";
    state.msg.style.color = "#059669";
    setTimeout(() => {
      closeModal();
      mountContent();
      state.gate.animate(
        [
          { opacity: 1, transform: "scale(1)" },
          { opacity: 0, transform: "scale(.95)" },
        ],
        { duration: 500, easing: "cubic-bezier(.2,.6,.2,1)" }
      ).onfinish = () => {
        state.gate.style.display = "none";
        burstConfetti(state.confettiCanvas);
      };
    }, 800);
  } else {
    state.msg.textContent = "❌ Kode salah. Coba lagi ya 🙂";
    state.msg.style.color = "#b91c1c";
    state.input.classList.add("shake");
    setTimeout(() => state.input.classList.remove("shake"), 400);
  }
}
document.getElementById("verifyBtn").addEventListener("click", verifyCode);
state.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") verifyCode();
});

function startHearts() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;
  const c = state.heartsCanvas,
    ctx = c.getContext("2d");
  function fit() {
    const dpr = Math.max(1, Math.min(2, devicePixelRatio || 1));
    c.width = c.clientWidth * dpr;
    c.height = c.clientHeight * dpr;
    c._dpr = dpr;
  }
  fit();
  addEventListener("resize", fit);
  let hearts = Array.from({ length: 32 }, () => spawn());
  function spawn() {
    return { x: Math.random() * c.width, y: c.height + Math.random() * c.height, s: 8 + Math.random() * 16, v: 0.3 + Math.random() * 0.6, a: Math.random() * Math.PI, hue: 330 + Math.random() * 30, alp: 0.2 + Math.random() * 0.3 };
  }
  function drawHeart(x, y, s, color, ctx) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -0.5);
    ctx.bezierCurveTo(0.5, -1.2, 1.6, -0.1, 0, 1.0);
    ctx.bezierCurveTo(-1.6, -0.1, -0.5, -1.2, 0, -0.5);
    ctx.fill();
    ctx.restore();
  }
  function tick() {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const h of hearts) {
      h.y -= h.v * c._dpr;
      h.x += Math.sin(h.a) * 0.2 * c._dpr;
      h.a += 0.008;
      if (h.y < -50 * c._dpr) Object.assign(h, spawn());
      drawHeart(h.x, h.y, h.s, `hsla(${h.hue},85%,80%,${h.alp})`, ctx);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Everything inside content needs bindings after mount
function initMountedContent() {
  // Canvas love area di bagian 'Menuju Tanggal Spesial'
  const countWrap = document.querySelector(".countwrap");
  const specialSection = countWrap ? countWrap.closest("section") : null;
  const specialHeading = specialSection ? specialSection.querySelector("h2.heading") : null;
  let loveCanvas = document.getElementById("loveCanvas");
  if (specialSection && !loveCanvas) {
    loveCanvas = document.createElement("canvas");
    loveCanvas.id = "loveCanvas";
    loveCanvas.setAttribute("aria-hidden", "true");
    loveCanvas.style.position = "absolute";
    loveCanvas.style.left = "0";
    loveCanvas.style.top = "0";
    loveCanvas.style.pointerEvents = "none";
    loveCanvas.style.zIndex = "5"; // di bawah teks
    specialSection.style.position = "relative";
    if (specialHeading) {
      specialHeading.style.position = "relative";
      specialHeading.style.zIndex = "6";
    }
    if (countWrap) {
      countWrap.style.position = "relative";
      countWrap.style.zIndex = "6";
    }
    specialSection.appendChild(loveCanvas);
  }
  function positionLoveCanvas(){
    if(!loveCanvas || !specialSection) return;
    const secRect = specialSection.getBoundingClientRect();
    const headRect = specialHeading ? specialHeading.getBoundingClientRect() : null;
    const wrapRect = countWrap ? countWrap.getBoundingClientRect() : null;
    // Hitung area gabungan: dari heading hingga countwrap (menutupi tanggal)
    const left = Math.max(0, Math.min(headRect ? headRect.left : secRect.left, wrapRect ? wrapRect.left : secRect.left) - secRect.left);
    const right = Math.max(headRect ? headRect.right : secRect.right, wrapRect ? wrapRect.right : secRect.right) - secRect.left;
    const top = Math.max(0, (headRect ? headRect.top : secRect.top) - secRect.top);
    const bottom = Math.max(headRect ? headRect.bottom : secRect.top, wrapRect ? wrapRect.bottom : secRect.top) - secRect.top;
    loveCanvas.style.left = left + "px";
    loveCanvas.style.top = top + "px";
    loveCanvas.style.width = Math.max(0, right - left) + "px";
    loveCanvas.style.height = Math.max(0, bottom - top) + "px";
  }
  positionLoveCanvas();
  addEventListener("resize", positionLoveCanvas, { passive: true });
  addEventListener("orientationchange", positionLoveCanvas, { passive: true });
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  document.querySelectorAll("[data-lightbox]").forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      lbImg.src = img.currentSrc || img.src;
      lb.classList.add("open");
      document.body.classList.add("no-scroll");
    });
  });
  document.getElementById("lightboxClose").addEventListener("click", () => {
    lb.classList.remove("open");
    document.body.classList.remove("no-scroll");
  });
  lb.addEventListener("click", (e) => {
    if (e.target === lb) {
      lb.classList.remove("open");
      document.body.classList.remove("no-scroll");
    }
  });

  // Countdown
  const dd = document.querySelector("[data-cd-days]");
  const hh = document.querySelector("[data-cd-hours]");
  const mm = document.querySelector("[data-cd-min]");
  const ss = document.querySelector("[data-cd-sec]");
  const params = new URLSearchParams(location.search);
  const previewSpecial = params.has("previewSpecial");
  const targetISO = previewSpecial ? new Date().toISOString() : (document.body.dataset.targetTime || new Date().toISOString());
  let specialTriggered = false;
  function tick() {
    const now = new Date();
    const end = new Date(targetISO);
    const diff = Math.max(0, end - now);
    const s = Math.floor(diff / 1000) % 60;
    const m = Math.floor(diff / 1000 / 60) % 60;
    const h = Math.floor(diff / 1000 / 60 / 60) % 24;
    const d = Math.floor(diff / 1000 / 60 / 60 / 24);

    // Smooth number transitions
    if (dd.textContent !== d.toString()) dd.textContent = d;
    if (hh.textContent !== String(h).padStart(2, "0")) hh.textContent = String(h).padStart(2, "0");
    if (mm.textContent !== String(m).padStart(2, "0")) mm.textContent = String(m).padStart(2, "0");
    if (ss.textContent !== String(s).padStart(2, "0")) ss.textContent = String(s).padStart(2, "0");

    // Trigger efek hati meriah saat sudah hari tanggal spesial
    if (!specialTriggered && diff === 0) {
      specialTriggered = true;
      // Hati besar dan banyak menutupi heading hingga area tanggal (loop terus)
      positionLoveCanvas();
      burstHeartsArea(loveCanvas, { count: 240, size: 3.0, loop: true });
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

window.addEventListener("DOMContentLoaded", () => {
  startHearts();
});

