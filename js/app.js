// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
import { I18N } from "./i18n.js";
import { LDGSimulator2D, frankPrefactor } from "./ldg-engine.js";

function colormapMagma(t) {
  const x = Math.max(0, Math.min(1, t));
  const r = Math.round(255 * Math.min(1, 1.45 * x + 0.04));
  const g = Math.round(255 * Math.pow(x, 1.85));
  const b = Math.round(255 * (0.12 + 0.72 * Math.sin(Math.PI * Math.pow(x, 0.75))));
  return [r, g, b];
}

function colormapViridis(t) {
  const x = Math.max(0, Math.min(1, t));
  const r = Math.round(255 * Math.max(0, Math.min(1, -0.35 + 1.45 * x * x)));
  const g = Math.round(255 * Math.max(0, Math.min(1, 0.12 + 0.85 * Math.pow(x, 0.75))));
  const b = Math.round(255 * Math.max(0, Math.min(1, 0.52 + 0.35 * Math.sin(Math.PI * x) - 0.55 * x * x)));
  return [r, g, b];
}

function initApp() {
  const sim = new LDGSimulator2D(81, 24.0);
  let currentLang = "es";
  let running = true;
  let stepsPerFrame = 3;
  let frameCores = [];
  let dragSign = 1;

  const fieldCanvas = document.getElementById("fieldCanvas");
  const profileCanvas = document.getElementById("profileCanvas");
  const fCtx = fieldCanvas.getContext("2d");
  const pCtx = profileCanvas.getContext("2d");

  const offscreen = document.createElement("canvas");
  offscreen.width = sim.n;
  offscreen.height = sim.n;
  const offCtx = offscreen.getContext("2d");
  const imgData = offCtx.createImageData(sim.n, sim.n);

  const chargeSelect = document.getElementById("chargeSelect");
  const paramA = document.getElementById("paramA");
  const paramC = document.getElementById("paramC");
  const paramL = document.getElementById("paramL");
  const viewMode = document.getElementById("viewMode");
  const showDirectors = document.getElementById("showDirectors");
  const showSingular = document.getElementById("showSingular");

  function syncCanvasResolution() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [fieldCanvas, profileCanvas].forEach((canvas) => {
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(240, Math.round(rect.width * dpr));
      const targetH = Math.max(240, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    });
  }

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
    updateDynamicTitles();
  }

  function updateDynamicTitles() {
    const dict = I18N[currentLang];
    const mode = viewMode.value;
    const mapTitle = document.getElementById("mapTitle");
    if (mode === "fel") mapTitle.textContent = dict.mapTitleFel;
    else if (mode === "s") mapTitle.textContent = dict.mapTitleS;
    else mapTitle.textContent = dict.mapTitleFtot;

    const toggleRunBtn = document.getElementById("toggleRunBtn");
    toggleRunBtn.textContent = running ? dict.pauseBtn : dict.resumeBtn;

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const themeLabel = document.querySelector("[data-i18n='themeLabel']");
    if (themeLabel) themeLabel.textContent = isDark ? dict.themeLabel : dict.themeLabelDark;
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  document.getElementById("themeToggle").addEventListener("click", () => {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    document.getElementById("themeIcon").textContent = next === "dark" ? "☀️" : "🌙";
    updateDynamicTitles();
  });

  function syncParams(reset = false) {
    sim.charge = parseFloat(chargeSelect.value);
    sim.a = parseFloat(paramA.value);
    sim.c = parseFloat(paramC.value);
    sim.L = parseFloat(paramL.value);
    document.getElementById("valA").textContent = sim.a.toFixed(2);
    document.getElementById("valC").textContent = sim.c.toFixed(2);
    document.getElementById("valL").textContent = sim.L.toFixed(2);
    if (reset) sim.resetField();
    else {
      sim.updateBoundaryOnly();
      sim.computeObservables();
    }
  }

  chargeSelect.addEventListener("change", () => syncParams(true));
  paramA.addEventListener("input", () => syncParams(false));
  paramC.addEventListener("input", () => syncParams(false));
  paramL.addEventListener("input", () => syncParams(false));
  viewMode.addEventListener("change", updateDynamicTitles);

  document.getElementById("toggleRunBtn").addEventListener("click", () => {
    running = !running;
    updateDynamicTitles();
  });
  const paramSpeed = document.getElementById("paramSpeed");
  paramSpeed.addEventListener("input", () => {
    stepsPerFrame = parseInt(paramSpeed.value, 10);
    document.getElementById("valSpeed").textContent = String(stepsPerFrame);
  });
  document.getElementById("displaceBtn").addEventListener("click", () => sim.displaceCore(-4, 3));
  document.getElementById("resetBtn").addEventListener("click", () => sim.resetField());
  document.getElementById("perturbBtn").addEventListener("click", () => sim.perturb(0.28));

  let dragging = false;
  function handlePointer(e) {
    const rect = fieldCanvas.getBoundingClientRect();
    const xNorm = (e.clientX - rect.left) / rect.width;
    const yNorm = (e.clientY - rect.top) / rect.height;
    sim.perturbAt(xNorm, yNorm, 6, 0.45, dragSign);
  }
  fieldCanvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    dragSign = Math.random() < 0.5 ? -1 : 1;
    handlePointer(e);
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
  });
  fieldCanvas.addEventListener("pointermove", (e) => {
    if (dragging) handlePointer(e);
  });

  function renderField() {
    const n = sim.n;
    const w = fieldCanvas.width;
    const h = fieldCanvas.height;
    const mode = viewMode.value;
    const arr = mode === "fel" ? sim.fel : mode === "s" ? sim.sField : sim.ftot;

    let minV = Infinity;
    let maxV = -Infinity;
    for (let k = 0; k < arr.length; k++) {
      if (arr[k] < minV) minV = arr[k];
      if (arr[k] > maxV) maxV = arr[k];
    }
    if (mode === "s") {
      minV = 0;
      maxV = Math.max(sim.sBulk, maxV, 1e-6);
    }
    const span = Math.max(maxV - minV, 1e-8);

    for (let j = 0; j < n; j++) {
      const py = n - 1 - j;
      for (let i = 0; i < n; i++) {
        const val = arr[j * n + i];
        const t = (val - minV) / span;
        const [r, g, b] = mode === "s" ? colormapViridis(t) : colormapMagma(t);
        const pIdx = (py * n + i) * 4;
        imgData.data[pIdx] = r;
        imgData.data[pIdx + 1] = g;
        imgData.data[pIdx + 2] = b;
        imgData.data[pIdx + 3] = 255;
      }
    }
    offCtx.putImageData(imgData, 0, 0);
    fCtx.clearRect(0, 0, w, h);
    fCtx.drawImage(offscreen, 0, 0, w, h);

    if (showDirectors.checked) {
      const step = 4;
      const cellW = w / n;
      const cellH = h / n;
      fCtx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      fCtx.lineWidth = Math.max(1.1, w / 360);
      for (let j = 2; j < n - 2; j += step) {
        const py = (n - 1 - j + 0.5) * cellH;
        for (let i = 2; i < n - 2; i += step) {
          const px = (i + 0.5) * cellW;
          const idx = j * n + i;
          const s = sim.sField[idx];
          if (s < 0.04) continue;
          const phi = 0.5 * Math.atan2(sim.q2[idx], sim.q1[idx]);
          const len = Math.min(w * 0.025, (w / 420) * (4 + 8 * (s / Math.max(sim.sBulk, 0.1))));
          const dx = Math.cos(phi) * len * 0.5;
          const dy = -Math.sin(phi) * len * 0.5;
          fCtx.beginPath();
          fCtx.moveTo(px - dx, py - dy);
          fCtx.lineTo(px + dx, py + dy);
          fCtx.stroke();
        }
      }
    }
    drawCoreMarkers();
  }

  function drawCoreMarkers() {
    const n = sim.n;
    const cellW = fieldCanvas.width / n;
    const cellH = fieldCanvas.height / n;
    const rad = Math.max(7, fieldCanvas.width / 55);
    fCtx.save();
    fCtx.strokeStyle = "rgba(56, 189, 248, 0.95)";
    fCtx.lineWidth = Math.max(1.6, fieldCanvas.width / 300);
    for (const c of frameCores) {
      fCtx.beginPath();
      fCtx.arc((c.i + 0.5) * cellW, (n - 1 - c.j + 0.5) * cellH, rad, 0, 2 * Math.PI);
      fCtx.stroke();
    }
    fCtx.restore();
  }

  function renderProfile() {
    const n = sim.n;
    const w = profileCanvas.width;
    const h = profileCanvas.height;
    const mid = Math.floor(n / 2);

    pCtx.fillStyle = "#050811";
    pCtx.fillRect(0, 0, w, h);

    const pad = Math.round(w * 0.09);
    const plotW = Math.max(20, w - 2 * pad);
    const plotH = Math.max(20, h - 2 * pad);

    pCtx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    pCtx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const gy = pad + (plotH * g) / 4;
      pCtx.beginPath();
      pCtx.moveTo(pad, gy);
      pCtx.lineTo(pad + plotW, gy);
      pCtx.stroke();
    }

    const cx = pad + plotW * 0.5;
    pCtx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    pCtx.beginPath();
    pCtx.moveTo(cx, pad);
    pCtx.lineTo(cx, pad + plotH);
    pCtx.stroke();

    let maxY = Math.max(sim.sBulk * 1.25, 0.8);
    for (let i = 0; i < n; i++) {
      const v = sim.fel[mid * n + i];
      if (v > maxY) maxY = v * 1.15;
    }

    if (showSingular.checked) {
      pCtx.strokeStyle = "#f59e0b";
      pCtx.setLineDash([5, 4]);
      pCtx.lineWidth = Math.max(1.5, w / 280);
      pCtx.beginPath();
      const pref = frankPrefactor(sim.L, sim.sBulk, sim.charge);
      for (let i = 0; i < n; i++) {
        const x = sim.coord(i);
        const r = Math.max(Math.abs(x), 0.22);
        const val = Math.min(pref / (r * r), maxY * 1.05);
        const px = pad + (i / (n - 1)) * plotW;
        const py = pad + plotH - (val / maxY) * plotH;
        if (i === 0) pCtx.moveTo(px, py);
        else pCtx.lineTo(px, py);
      }
      pCtx.stroke();
      pCtx.setLineDash([]);
    }

    pCtx.strokeStyle = "#10b981";
    pCtx.setLineDash([7, 4]);
    pCtx.lineWidth = Math.max(2, w / 210);
    pCtx.beginPath();
    for (let i = 0; i < n; i++) {
      const val = sim.sField[mid * n + i];
      const px = pad + (i / (n - 1)) * plotW;
      const py = pad + plotH - (val / maxY) * plotH;
      if (i === 0) pCtx.moveTo(px, py);
      else pCtx.lineTo(px, py);
    }
    pCtx.stroke();
    pCtx.setLineDash([]);

    pCtx.strokeStyle = "#f43f5e";
    pCtx.lineWidth = Math.max(2.2, w / 190);
    pCtx.beginPath();
    for (let i = 0; i < n; i++) {
      const val = sim.fel[mid * n + i];
      const px = pad + (i / (n - 1)) * plotW;
      const py = pad + plotH - (val / maxY) * plotH;
      if (i === 0) pCtx.moveTo(px, py);
      else pCtx.lineTo(px, py);
    }
    pCtx.stroke();

    pCtx.fillStyle = "#94a3b8";
    pCtx.font = `${Math.max(10, Math.round(w * 0.026))}px "JetBrains Mono", monospace`;
    pCtx.fillText("x = -12", pad, h - Math.round(pad * 0.32));
    pCtx.fillText("x = 0", cx - Math.round(w * 0.035), h - Math.round(pad * 0.32));
    pCtx.fillText("x = +12", pad + plotW - Math.round(w * 0.11), h - Math.round(pad * 0.32));
    pCtx.fillText(maxY.toFixed(2), 6, pad + 6);
    pCtx.fillText("0.00", 6, pad + plotH);
  }

  function updateMetrics() {
    const core = sim.minOrder();
    const cores = frameCores;
    const fmt = (v) => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1);
    const shown = cores.slice(0, 4).map((c) => `(${fmt(c.x)}, ${fmt(c.y)})`).join(" ");
    document.getElementById("metricXi").textContent = sim.xi.toFixed(3);
    document.getElementById("metricSCore").textContent = core.value.toFixed(4);
    document.getElementById("metricSBulk").textContent = sim.sBulk.toFixed(3);
    document.getElementById("metricFelCore").textContent = sim.fel[core.idx].toFixed(4);
    document.getElementById("metricCores").textContent = String(cores.length);
    document.getElementById("metricCoresPos").textContent =
      shown + (cores.length > 4 ? ` +${cores.length - 4}` : "");
    document.getElementById("metricSteps").textContent = `${sim.steps} / ${sim.maxDelta.toExponential(1)}`;
    const warn = document.getElementById("regimeWarning");
    const regime = sim.regime();
    warn.hidden = regime === null;
    warn.textContent = regime === "resolution" ? I18N[currentLang].warnResolution
      : regime === "confinement" ? I18N[currentLang].warnConfinement : "";
  }

  function loop() {
    if (running) sim.step(stepsPerFrame);
    frameCores = sim.findCores();
    syncCanvasResolution();
    renderField();
    renderProfile();
    updateMetrics();
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", () => {
    syncCanvasResolution();
    renderField();
    renderProfile();
  });

  window.onload = () => {
    syncCanvasResolution();
    applyLanguage("es");
    sim.step(60);
    loop();
  };
}

initApp();
