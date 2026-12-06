// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("LICENSE contiene el texto completo de la AGPL-3.0", () => {
  const lic = read("LICENSE");
  assert.match(lic, /GNU AFFERO GENERAL PUBLIC LICENSE/);
  assert.match(lic, /Version 3, 19 November 2007/);
  assert.match(lic, /Remote Network Interaction/);
  assert.ok(lic.length > 30000);
});

test("CITATION.cff, versión y .nojekyll coherentes", () => {
  const cff = read("CITATION.cff");
  const pkg = JSON.parse(read("package.json"));
  assert.match(cff, /family-names: "Sordo Martínez"/);
  assert.match(cff, new RegExp(`version: ${pkg.version.replace(/\./g, "\\.")}`));
  assert.match(cff, /license: AGPL-3\.0-or-later/);
  assert.ok(existsSync(new URL("../.nojekyll", import.meta.url)));
});

test("cabecera SPDX y copyright en el código fuente", () => {
  for (const f of ["js/app.js", "js/i18n.js", "js/ldg-engine.js", "css/styles.css", "index.html"]) {
    const src = read(f);
    assert.match(src, /SPDX-License-Identifier: AGPL-3\.0-or-later/, f);
    assert.match(src, /Pedro Sordo Martínez/, f);
  }
});
