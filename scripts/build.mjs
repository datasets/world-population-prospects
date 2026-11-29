// Build data/population-indicators.csv and data/locations.csv from the UN WPP 2024 files in archive/.
// Plain Node (18+), no npm dependencies; uses the system `unzip` to read the interim-update zip.
// Deterministic: same archive in, same CSVs out.
//
// Sources (see archive/PROVENANCE.md for URLs, retrieval date and sha256):
//   archive/WPP2024_Demographic_Indicators_Medium.csv.gz   estimates 1950-2023 and medium-variant
//                                                          projection 2024-2100, 555 locations
//   archive/WPP2024_CSV_files_update.zip                   interim update (19 Jan 2026): Togo rows,
//     -> WPP2024_Demographic_Indicators_Medium_Update.csv  which replace Togo's rows in the file above
// Licence: CC BY 3.0 IGO, United Nations (see archive/downloads.json footer).
//
// Run from the dataset root: node scripts/build.mjs

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const MAIN = "archive/WPP2024_Demographic_Indicators_Medium.csv.gz";
const UPDATE_ZIP = "archive/WPP2024_CSV_files_update.zip";
const UPDATE_CSV = "WPP2024_Demographic_Indicators_Medium_Update.csv";
const LAST_ESTIMATE_YEAR = 2023; // WPP 2024: estimates to 2023, projections from 2024
const FIRST_YEAR = 1950, LAST_YEAR = 2100; // the files also carry 2101 (for 1 January stocks): dropped

// Location types kept. Dropped: the 23 "Ad Hoc groups" (the UN's groupings of countries by when
// their population peaks) and the 234 rows with no type (organisational groupings such as ADB
// regions, the African Union or AUKUS).
const KEEP_TYPES = new Set(["World", "Geographic region", "Subregion", "SDG region", "Development group", "Income group", "Special other", "Country/Area"]);

// Output columns: [name, WPP column, kind]. "count" = thousands in WPP, written as persons.
const COLS = [
  ["population", "TPopulation1July", "count"],
  ["births", "Births", "count"],
  ["deaths", "Deaths", "count"],
  ["net_migration", "NetMigrations", "count"],
  ["fertility_rate", "TFR", "rate"],
  ["life_expectancy", "LEx", "rate"],
  ["median_age", "MedianAgePop", "rate"],
];

function parseCsv(text) {
  text = text.replace(/^﻿/, "");
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (line === "") continue;
    const out = [];
    let i = 0;
    while (i <= line.length) {
      if (line[i] === '"') {
        let v = "";
        i++;
        while (true) {
          if (line[i] === '"' && line[i + 1] === '"') { v += '"'; i += 2; }
          else if (line[i] === '"') { i++; break; }
          else if (i >= line.length) throw new Error(`unterminated quote: ${line.slice(0, 80)}`);
          else v += line[i++];
        }
        out.push(v);
        if (i < line.length && line[i] !== ",") throw new Error(`bad quoting: ${line.slice(0, 80)}`);
        i++;
      } else {
        const j = line.indexOf(",", i);
        const end = j === -1 ? line.length : j;
        out.push(line.slice(i, end));
        i = end + 1;
      }
    }
    rows.push(out);
  }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, k) => [h, r[k] ?? ""])));
}

const main = parseCsv(gunzipSync(readFileSync(MAIN)).toString("utf8"));
const update = parseCsv(execFileSync("unzip", ["-p", UPDATE_ZIP, UPDATE_CSV], { maxBuffer: 1 << 26 }).toString("utf8"));

const updLocs = new Set(update.map((r) => r.LocID));
if (updLocs.size !== 1 || !updLocs.has("768")) throw new Error(`interim update expected to cover Togo (768) only: ${[...updLocs]}`);
for (const r of [...main, ...update]) if (r.Variant !== "Medium") throw new Error(`unexpected variant ${r.Variant}`);

const rows = [...main.filter((r) => r.LocID !== "768"), ...update];

function count(v, ctx) {
  if (v === "") return "";
  if (!/^-?\d+(\.\d+)?$/.test(v)) throw new Error(`${ctx}: bad number ${v}`);
  return String(Math.round(Number(v) * 1000)); // thousands -> persons (values have at most 3 decimals)
}
function rate(v, ctx) {
  if (v === "") return "";
  if (!/^-?\d+(\.\d+)?$/.test(v)) throw new Error(`${ctx}: bad number ${v}`);
  return String(Number(v));
}
function q(s) { return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }

const locations = new Map();
const seen = new Set();
const out = [];
for (const r of rows) {
  if (!KEEP_TYPES.has(r.LocTypeName)) continue;
  const year = Number(r.Time);
  if (year < FIRST_YEAR || year > LAST_YEAR) continue;
  const key = `${r.LocID}|${year}`;
  if (seen.has(key)) throw new Error(`duplicate ${key}`);
  seen.add(key);
  if (r.LocTypeName === "Country/Area" && !/^[A-Z]{3}$/.test(r.ISO3_code)) throw new Error(`${r.Location}: no ISO3`);
  if (!locations.has(r.LocID)) {
    locations.set(r.LocID, {
      loc_id: r.LocID, location: r.Location, loc_type: r.LocTypeName, iso3: r.ISO3_code, iso2: r.ISO2_code,
      sdmx_code: r.SDMX_code, parent_id: r.ParentID === "0" ? "" : r.ParentID, sort_order: Number(r.SortOrder),
    });
  }
  const ctx = `${r.Location} ${year}`;
  out.push({
    loc_id: r.LocID, iso3: r.ISO3_code, location: r.Location, loc_type: r.LocTypeName, year,
    period: year <= LAST_ESTIMATE_YEAR ? "estimate" : "projection",
    ...Object.fromEntries(COLS.map(([name, src, kind]) => [name, (kind === "count" ? count : rate)(r[src], `${ctx} ${src}`)])),
  });
}

// Every kept location must have every year.
const nYears = LAST_YEAR - FIRST_YEAR + 1;
for (const id of locations.keys()) {
  const n = out.filter((r) => r.loc_id === id).length;
  if (n !== nYears) throw new Error(`${locations.get(id).location}: ${n} years, expected ${nYears}`);
}

// Order: the UN's own order (SortOrder: World, regions, then countries within them), then year.
out.sort((a, b) => locations.get(a.loc_id).sort_order - locations.get(b.loc_id).sort_order || a.year - b.year);
const locList = [...locations.values()].sort((a, b) => a.sort_order - b.sort_order);

const head = ["loc_id", "iso3", "location", "loc_type", "year", "period", ...COLS.map((c) => c[0])];
writeFileSync("data/population-indicators.csv", [head.join(","), ...out.map((r) => head.map((h) => q(String(r[h]))).join(","))].join("\n") + "\n");

const lhead = ["loc_id", "location", "loc_type", "is_aggregate", "iso3", "iso2", "sdmx_code", "parent_id"];
writeFileSync("data/locations.csv", [lhead.join(","), ...locList.map((l) => lhead.map((h) => q(h === "is_aggregate" ? String(l.loc_type !== "Country/Area") : String(l[h]))).join(","))].join("\n") + "\n");

const byType = {};
for (const l of locList) byType[l.loc_type] = (byType[l.loc_type] ?? 0) + 1;
console.log(`population-indicators.csv: ${out.length} rows; locations.csv: ${locList.length} rows`, byType);
