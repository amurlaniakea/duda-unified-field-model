// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
import test from "node:test";
import assert from "node:assert/strict";
import { LDGSimulator2D, frankPrefactor } from "../js/ldg-engine.js";

function relax(q, { a = -1, c = 1, L = 1, maxSteps = 20000, seed = false } = {}) {
  const sim = new LDGSimulator2D(81, 24);
  sim.charge = q;
  sim.a = a;
  sim.c = c;
  sim.L = L;
  sim.resetField();
  if (seed) {
    // Perturbación determinista mínima: no depende del redondeo de la plataforma.
    sim.q1[40 * 81 + 41] += 1e-6;
    sim.q2[41 * 81 + 40] -= 1e-6;
  }
  while (sim.steps < maxSteps && !(sim.steps > 1000 && sim.maxDelta < 1e-9)) sim.step(100);
  return sim;
}

// Winding de la fase de (q1, q2) sobre un anillo cuadrado de radio `ring` celdas.
function winding(sim, ring) {
  const n = sim.n;
  const mid = (n - 1) / 2;
  const pts = [];
  for (let i = -ring; i <= ring; i++) pts.push([i, -ring]);
  for (let j = -ring + 1; j <= ring; j++) pts.push([ring, j]);
  for (let i = ring - 1; i >= -ring; i--) pts.push([i, ring]);
  for (let j = ring - 1; j > -ring; j--) pts.push([-ring, j]);
  pts.push(pts[0]);
  let total = 0;
  let prev = null;
  for (const [i, j] of pts) {
    const idx = (mid + j) * n + mid + i;
    const ph = Math.atan2(sim.q2[idx], sim.q1[idx]);
    if (prev !== null) {
      let d = ph - prev;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      total += d;
    }
    prev = ph;
  }
  return total / (2 * Math.PI);
}

test("el winding de Q es 2q para q = ±1/2, ±1", () => {
  for (const q of [0.5, -0.5, 1, -1]) {
    const sim = relax(q, { seed: Math.abs(q) === 1 });
    assert.ok(Math.abs(winding(sim, 30) - 2 * q) < 0.01, `q=${q}`);
  }
});

test("S está normalizada: lejos del núcleo S ≈ S_eq (trQ² = 2S²)", () => {
  const sim = relax(0.5);
  const idx = 40 * 81 + 60; // r = 6
  assert.ok(Math.abs(sim.sField[idx] / sim.sBulk - 1) < 0.03, `S/S_eq=${sim.sField[idx] / sim.sBulk}`);
});

test("q = ±1/2: un único núcleo fundido en el centro con f_el finita", () => {
  for (const q of [0.5, -0.5]) {
    const sim = relax(q);
    const cores = sim.findCores();
    assert.equal(cores.length, 1);
    assert.ok(Math.abs(cores[0].x) < 1e-9 && Math.abs(cores[0].y) < 1e-9);
    assert.ok(sim.minOrder().value < 1e-3);
    const fel0 = sim.fel[40 * 81 + 40];
    assert.ok(Number.isFinite(fel0) && fel0 > 0 && fel0 < 1);
  }
});

test("q = ±1: el defecto es inestable y se parte en dos núcleos ±1/2", () => {
  for (const q of [1, -1]) {
    const sim = relax(q, { seed: true, maxSteps: 30000 });
    assert.equal(sim.findCores().length, 2, `q=${q}`);
    assert.ok(sim.sField[40 * 81 + 40] > 0.8 * sim.sBulk, "el centro recupera el orden");
    assert.ok(Math.abs(winding(sim, 30) - 2 * q) < 0.01, "la carga total se conserva");
  }
});

test("lejos del núcleo f_el coincide con la divergencia de Frank 4 L S² q² / r²", () => {
  const sim = relax(0.5);
  const pref = frankPrefactor(sim.L, sim.sBulk, sim.charge);
  for (const i of [58, 60, 62]) {
    const r = Math.abs(sim.coord(i));
    const ratio = sim.fel[40 * 81 + i] / (pref / (r * r));
    assert.ok(Math.abs(ratio - 1) < 0.08, `r=${r.toFixed(1)} ratio=${ratio.toFixed(3)}`);
  }
});

test("el tamaño del núcleo escala como ξ = √(L/|a|)", () => {
  const radius = (L) => {
    const sim = relax(0.5, { L });
    for (let i = 40; i < 81; i++) {
      if (sim.sField[40 * 81 + i] >= 0.9 * sim.sBulk) return sim.coord(i);
    }
    return NaN;
  };
  const ratio = radius(2) / radius(0.5);
  assert.ok(Math.abs(ratio - 2) < 0.3, `ratio=${ratio}`);
});

test("regime() avisa de núcleo sin resolver y de confinamiento", () => {
  const sim = new LDGSimulator2D(81, 24);
  assert.equal(sim.regime(), null);
  sim.a = -2.5;
  sim.L = 0.2;
  assert.equal(sim.regime(), "resolution");
  sim.a = -0.2;
  sim.L = 3;
  assert.equal(sim.regime(), "confinement");
});

// ---- Dinámica visible (ruido suave, giros locales, núcleo desplazado) ----

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function maxDev(sim, ref) {
  let m = 0;
  for (let k = 0; k < sim.q1.length; k++) m = Math.max(m, Math.abs(sim.q1[k] - ref[k]));
  return m;
}

test("twistAt conserva |Q| = S y no toca el contorno", () => {
  const sim = relax(0.5);
  const before = Float64Array.from(sim.sField);
  const bc = Float64Array.from(sim.q1);
  sim.twistAt(0.7, 0.4, 6, 1.2);
  for (let k = 0; k < before.length; k++) assert.ok(Math.abs(sim.sField[k] - before[k]) < 1e-12);
  const n = sim.n;
  for (let i = 0; i < n; i++) {
    assert.equal(sim.q1[i], bc[i]);
    assert.equal(sim.q1[(n - 1) * n + i], bc[(n - 1) * n + i]);
  }
});

test("el ruido térmico persiste cientos de pasos (el ruido blanco moría en uno) y se cura", () => {
  const sim = relax(0.5);
  const ref = Float64Array.from(sim.q1);
  sim.perturb(0.28, lcg(7));
  assert.ok(maxDev(sim, ref) > 0.2);
  sim.step(100);
  assert.ok(maxDev(sim, ref) > 0.05, `dev tras 100 pasos = ${maxDev(sim, ref)}`);
  for (let i = 0; i < 60; i++) sim.step(100);
  assert.ok(maxDev(sim, ref) < 0.02, `dev tras 6000 pasos = ${maxDev(sim, ref)}`);
  assert.equal(sim.findCores().length, 1);
});

test("displaceCore coloca el núcleo en (x0, y0) y el contorno lo atrae hacia el centro", () => {
  const sim = new LDGSimulator2D(81, 24);
  sim.charge = 0.5;
  sim.displaceCore(-4, 3);
  const c0 = sim.findCores();
  assert.equal(c0.length, 1);
  assert.ok(Math.hypot(c0[0].x + 4, c0[0].y - 3) < 0.6);
  assert.ok(Math.abs(winding(sim, 30) - 1) < 0.01);
  for (let i = 0; i < 80; i++) sim.step(100);
  const c1 = sim.findCores();
  assert.equal(c1.length, 1);
  assert.ok(Math.hypot(c1[0].x, c1[0].y) < Math.hypot(c0[0].x, c0[0].y) - 1, "se acerca al centro");
});
