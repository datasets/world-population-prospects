// Download the UN World Population Prospects 2024 files this dataset is built from into archive/, unchanged.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Source: United Nations, Department of Economic and Social Affairs (UN DESA), Population Division,
// World Population Prospects 2024 (WPP 2024), keyless bulk CSV downloads. The downloads page
// (https://population.un.org/wpp/downloads) is a JavaScript app; the file list and licence footer
// it shows come from assets/downloads.json, which we archive too.
//
// This is a frozen snapshot. WPP is revised every two years; the next revision (WPP 2026) was
// postponed to July 2027 (release note rev. 1). On a new revision, change the file names here,
// rebuild and rewrite the README.

import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const BASE = "https://population.un.org/wpp/";
const CSV = "assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/";

export const FILES = [
  ["WPP2024_Demographic_Indicators_Medium.csv.gz", BASE + CSV + "WPP2024_Demographic_Indicators_Medium.csv.gz"],
  ["WPP2024_Demographic_Indicators_notes.csv", BASE + CSV + "WPP2024_Demographic_Indicators_notes.csv"],
  ["WPP2024_Locations_notes.csv", BASE + CSV + "WPP2024_Locations_notes.csv"],
  // Interim update of 19 January 2026 (release note rev. 1): corrected Togo medium-variant rows only.
  ["WPP2024_CSV_files_update.zip", BASE + "assets/Excel%20Files/1_Indicator%20(Standard)/WPP2024_CSV_files_update.zip"],
  ["downloads.json", BASE + "assets/downloads.json"],
  ["WPP2024_Release-Note-rev1.pdf", BASE + "assets/Files/WPP2024_Release-Note-rev1.pdf"],
];

const out = { retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files: [] };
for (const [name, url] of FILES) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(join(ARCHIVE, name), buf);
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const lastModified = res.headers.get("last-modified");
  out.files.push({ name, url, bytes: buf.length, sha256, lastModified });
  console.log(`${name}  ${buf.length} bytes  last-modified ${lastModified}  sha256 ${sha256}`);
}
writeFileSync(join(ARCHIVE, "sources.json"), JSON.stringify(out, null, 2) + "\n");
