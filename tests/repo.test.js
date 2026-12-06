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

test("el README enlaza la captura y esta existe; README trilingüe con bloque BibTeX", () => {
  const readme = read("README.md");
  assert.match(readme, /docs\/screenshot-es\.png/);
  assert.ok(existsSync(new URL("../docs/screenshot-es.png", import.meta.url)));
  for (const h of ["## Español (ES)", "## Français (FR)", "## English (EN)"]) assert.ok(readme.includes(h), h);
  assert.match(readme, /@software\{sordo_duda_unified_field_model_2026/);
  const pkg = JSON.parse(read("package.json"));
  assert.ok(readme.includes(`version = {${pkg.version}}`), "versión del BibTeX = package.json");
});

test("el DOI de Zenodo coincide en CITATION.cff, insignia y BibTeX del README", () => {
  const cff = read("CITATION.cff");
  const readme = read("README.md");
  const doi = cff.match(/^doi: (10\.5281\/zenodo\.\d+)$/m)?.[1];
  assert.ok(doi, "CITATION.cff tiene doi");
  assert.match(cff, /^date-released: \d{4}-\d{2}-\d{2}$/m);
  assert.ok(readme.includes(`https://zenodo.org/badge/DOI/${doi}.svg`), "insignia");
  assert.ok(readme.includes(`doi     = {${doi}}`), "BibTeX");
});
