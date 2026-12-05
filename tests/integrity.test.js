// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
test("SPDX, authorship, trilingual README and footer signature", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const readme = fs.readFileSync("README.md", "utf8");
  assert.match(html, /Pedro Sordo Martínez/);
  assert.match(html, /MagoPredator/);
  assert.match(html, /SPAIN/);
  assert.match(html, /https:\/\/dev\.to\/magopredator/);
  assert.match(readme, /Español/);
  assert.match(readme, /Français/);
  assert.match(readme, /English/);
});
