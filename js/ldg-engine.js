// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
export class LDGSimulator2D {
  constructor(n = 81, length = 24.0) {
    this.n = n;
    this.length = length;
    this.h = length / (n - 1);
    this.a = -1.0;
    this.c = 1.0;
    this.L = 1.0;
    this.charge = 1.0;

    const total = n * n;
    this.q1 = new Float64Array(total);
    this.q2 = new Float64Array(total);
    this.q1Bc = new Float64Array(total);
    this.q2Bc = new Float64Array(total);
    this.fel = new Float64Array(total);
    this.ftot = new Float64Array(total);
    this.sField = new Float64Array(total);
    this.steps = 0;
    this.maxDelta = 0;

    this.resetField();
  }

  get sBulk() {
    return Math.sqrt(-this.a / (2.0 * this.c));
  }

  get xi() {
    return Math.sqrt(this.L / Math.abs(this.a));
  }

  coord(i) {
    return -0.5 * this.length + i * this.h;
  }

  resetField() {
    const sEq = this.sBulk;
    const xi = this.xi;
    const n = this.n;
    for (let j = 0; j < n; j++) {
      const y = this.coord(j);
      for (let i = 0; i < n; i++) {
        const x = this.coord(i);
        const idx = j * n + i;
        const r = Math.hypot(x, y);
        const theta = Math.atan2(y, x);
        const phase = 2.0 * this.charge * theta;
        this.q1Bc[idx] = sEq * Math.cos(phase);
        this.q2Bc[idx] = sEq * Math.sin(phase);

        const sInit = sEq * (r / (r + xi));
        this.q1[idx] = sInit * Math.cos(phase);
        this.q2[idx] = sInit * Math.sin(phase);
      }
    }
    this.applyBoundary();
    this.steps = 0;
    this.computeObservables();
  }

  updateBoundaryOnly() {
    const sEq = this.sBulk;
    const n = this.n;
    for (let j = 0; j < n; j++) {
      const y = this.coord(j);
      for (let i = 0; i < n; i++) {
        const x = this.coord(i);
        const idx = j * n + i;
        const theta = Math.atan2(y, x);
        const phase = 2.0 * this.charge * theta;
        this.q1Bc[idx] = sEq * Math.cos(phase);
        this.q2Bc[idx] = sEq * Math.sin(phase);
      }
    }
    this.applyBoundary();
  }

  applyBoundary() {
    const n = this.n;
    for (let i = 0; i < n; i++) {
      const top = i;
      const bot = (n - 1) * n + i;
      const left = i * n;
      const right = i * n + (n - 1);
      this.q1[top] = this.q1Bc[top];
      this.q2[top] = this.q2Bc[top];
      this.q1[bot] = this.q1Bc[bot];
      this.q2[bot] = this.q2Bc[bot];
      this.q1[left] = this.q1Bc[left];
      this.q2[left] = this.q2Bc[left];
      this.q1[right] = this.q1Bc[right];
      this.q2[right] = this.q2Bc[right];
    }
  }

  /**
   * Giro local y suave del tensor Q (ángulo en el plano q1-q2; el director gira
   * la mitad). Conserva |Q| = S y solo mueve la fase, el modo que relaja
   * despacio: a diferencia del ruido blanco, que se amortigua en un frame.
   */
  twistAt(xNorm, yNorm, radiusCells = 6, angle = 0.3) {
    const n = this.n;
    const cx = Math.round(Math.max(0, Math.min(1, xNorm)) * (n - 1));
    const cy = Math.round((1.0 - Math.max(0, Math.min(1, yNorm))) * (n - 1));
    this.twistCells(cx, cy, radiusCells, angle);
    this.computeObservables();
  }

  twistCells(cx, cy, radiusCells, angle) {
    const n = this.n;
    const sigma = 0.5 * radiusCells;
    for (let j = Math.max(1, Math.floor(cy - radiusCells)); j <= Math.min(n - 2, Math.ceil(cy + radiusCells)); j++) {
      for (let i = Math.max(1, Math.floor(cx - radiusCells)); i <= Math.min(n - 2, Math.ceil(cx + radiusCells)); i++) {
        const d2 = (i - cx) * (i - cx) + (j - cy) * (j - cy);
        const a = angle * Math.exp(-d2 / (2.0 * sigma * sigma));
        const c = Math.cos(a);
        const sn = Math.sin(a);
        const idx = j * n + i;
        const x = this.q1[idx];
        const y = this.q2[idx];
        this.q1[idx] = c * x - sn * y;
        this.q2[idx] = sn * x + c * y;
      }
    }
  }

  /** Ruido térmico de gran escala: varios giros gaussianos aleatorios. */
  perturb(amp = 0.25, rng = Math.random) {
    const n = this.n;
    for (let k = 0; k < 8; k++) {
      const cx = 1 + rng() * (n - 3);
      const cy = 1 + rng() * (n - 3);
      const radius = 4 + rng() * 6;
      const sign = rng() < 0.5 ? -1 : 1;
      this.twistCells(cx, cy, radius, sign * amp * 5.0 * (0.5 + rng()));
    }
    this.computeObservables();
  }

  /** Arrastre sobre el mapa: giro local acumulativo (sign = +1 o -1). */
  perturbAt(xNorm, yNorm, radiusCells = 6, amp = 0.45, sign = 1) {
    this.twistAt(xNorm, yNorm, radiusCells, sign * amp * 0.6);
  }

  /**
   * Reinicia con el núcleo desplazado a (x0, y0); el contorno sigue centrado.
   * El defecto es atraído hacia el centro por el contorno fijo.
   */
  displaceCore(x0, y0) {
    this.resetField();
    const n = this.n;
    const sEq = this.sBulk;
    for (let j = 1; j < n - 1; j++) {
      for (let i = 1; i < n - 1; i++) {
        const x = this.coord(i) - x0;
        const y = this.coord(j) - y0;
        const r = Math.hypot(x, y);
        const sInit = sEq * (r / (r + this.xi));
        const phase = 2.0 * this.charge * Math.atan2(y, x);
        const idx = j * n + i;
        this.q1[idx] = sInit * Math.cos(phase);
        this.q2[idx] = sInit * Math.sin(phase);
      }
    }
    this.steps = 0;
    this.computeObservables();
  }

  step(iterations = 12) {
    const n = this.n;
    const invH2 = 1.0 / (this.h * this.h);
    const dt = Math.min((0.18 * (this.h * this.h)) / Math.max(this.L, 0.05), 0.02);
    let maxD = 0;

    for (let it = 0; it < iterations; it++) {
      maxD = 0;
      for (let j = 1; j < n - 1; j++) {
        const row = j * n;
        for (let i = 1; i < n - 1; i++) {
          const idx = row + i;
          const q1c = this.q1[idx];
          const q2c = this.q2[idx];

          const lap1 = (this.q1[idx - 1] + this.q1[idx + 1] + this.q1[idx - n] + this.q1[idx + n] - 4.0 * q1c) * invH2;
          const lap2 = (this.q2[idx - 1] + this.q2[idx + 1] + this.q2[idx - n] + this.q2[idx + n] - 4.0 * q2c) * invH2;

          const trQ2 = 2.0 * (q1c * q1c + q2c * q2c);
          const mu = this.a + this.c * trQ2;

          const dq1 = dt * (this.L * lap1 - mu * q1c);
          const dq2 = dt * (this.L * lap2 - mu * q2c);

          this.q1[idx] = q1c + dq1;
          this.q2[idx] = q2c + dq2;

          const ad = Math.max(Math.abs(dq1), Math.abs(dq2));
          if (ad > maxD) maxD = ad;
        }
      }
      this.applyBoundary();
      this.steps += 1;
    }
    this.maxDelta = maxD;
    this.computeObservables();
  }

  computeObservables() {
    const n = this.n;
    const inv2H = 1.0 / (2.0 * this.h);
    const invH = 1.0 / this.h;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const idx = j * n + i;
        const q1c = this.q1[idx];
        const q2c = this.q2[idx];
        const trQ2 = 2.0 * (q1c * q1c + q2c * q2c);
        this.sField[idx] = Math.hypot(q1c, q2c); // S tal que trQ^2 = 2 S^2 (coherente con S_eq)

        const dq1dx = i === 0
          ? (this.q1[idx + 1] - q1c) * invH
          : i === n - 1
            ? (q1c - this.q1[idx - 1]) * invH
            : (this.q1[idx + 1] - this.q1[idx - 1]) * inv2H;
        const dq1dy = j === 0
          ? (this.q1[idx + n] - q1c) * invH
          : j === n - 1
            ? (q1c - this.q1[idx - n]) * invH
            : (this.q1[idx + n] - this.q1[idx - n]) * inv2H;

        const dq2dx = i === 0
          ? (this.q2[idx + 1] - q2c) * invH
          : i === n - 1
            ? (q2c - this.q2[idx - 1]) * invH
            : (this.q2[idx + 1] - this.q2[idx - 1]) * inv2H;
        const dq2dy = j === 0
          ? (this.q2[idx + n] - q2c) * invH
          : j === n - 1
            ? (q2c - this.q2[idx - n]) * invH
            : (this.q2[idx + n] - this.q2[idx - n]) * inv2H;

        const felVal = this.L * (dq1dx * dq1dx + dq1dy * dq1dy + dq2dx * dq2dx + dq2dy * dq2dy);
        const fbulkVal = 0.5 * this.a * trQ2 + 0.25 * this.c * trQ2 * trQ2;
        this.fel[idx] = felVal;
        this.ftot[idx] = felVal + fbulkVal;
      }
    }
  }

  /** Nodo interior de menor orden S (candidato a núcleo). */
  minOrder() {
    const n = this.n;
    let best = Infinity;
    let bi = 0;
    let bj = 0;
    for (let j = 1; j < n - 1; j++) {
      for (let i = 1; i < n - 1; i++) {
        const v = this.sField[j * n + i];
        if (v < best) {
          best = v;
          bi = i;
          bj = j;
        }
      }
    }
    return { value: best, i: bi, j: bj, idx: bj * n + bi, x: this.coord(bi), y: this.coord(bj) };
  }

  /**
   * Núcleos de defecto detectados: mínimos locales de S por debajo de
   * thresholdFrac * S_eq. Los mínimos a menos de 2 celdas se fusionan.
   */
  findCores(thresholdFrac = 0.5) {
    const n = this.n;
    const limit = thresholdFrac * this.sBulk;
    const found = [];
    for (let j = 1; j < n - 1; j++) {
      for (let i = 1; i < n - 1; i++) {
        const idx = j * n + i;
        const v = this.sField[idx];
        if (v >= limit) continue;
        let isMin = true;
        for (let dj = -1; dj <= 1 && isMin; dj++) {
          for (let di = -1; di <= 1; di++) {
            if ((di || dj) && this.sField[idx + dj * n + di] < v) {
              isMin = false;
              break;
            }
          }
        }
        if (isMin) found.push({ i, j, idx, value: v, x: this.coord(i), y: this.coord(j) });
      }
    }
    found.sort((a, b) => a.value - b.value);
    const cores = [];
    for (const c of found) {
      if (cores.every((k) => Math.hypot(k.i - c.i, k.j - c.j) > 2)) cores.push(c);
    }
    return cores;
  }

  /** Avisa de regímenes donde el modelo numérico deja de ser fiable. */
  regime() {
    if (this.xi / this.h < 1.2) return "resolution";
    if (this.xi > 0.25 * (0.5 * this.length)) return "confinement";
    return null;
  }
}

/** Prefactor de la divergencia de Frank f = K q^2 / r^2 en unidades del modelo:
 *  con Q = S(cos 2qθ, sin 2qθ), |∇Q_components|^2 = 4 q^2 S^2 / r^2. */
export function frankPrefactor(L, sEq, q) {
  return 4.0 * L * sEq * sEq * q * q;
}
