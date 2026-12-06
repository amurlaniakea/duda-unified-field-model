// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { I18N } from "../js/i18n.js";

test("es, en y fr tienen exactamente las mismas claves", () => {
  const ref = Object.keys(I18N.es).sort();
  for (const lang of ["en", "fr"]) {
    assert.deepEqual(Object.keys(I18N[lang]).sort(), ref, lang);
  }
});

test("ninguna traducción está vacía", () => {
  for (const [lang, dict] of Object.entries(I18N)) {
    for (const [k, v] of Object.entries(dict)) {
      assert.ok(typeof v === "string" && v.trim().length > 0, `${lang}.${k}`);
    }
  }
});

test("toda clave data-i18n del HTML existe en los tres idiomas", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(keys.length > 20);
  for (const k of new Set(keys)) {
    for (const lang of Object.keys(I18N)) assert.ok(k in I18N[lang], `${lang}.${k}`);
  }
});
