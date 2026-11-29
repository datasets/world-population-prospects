# Provenance

All files retrieved on 2026-11-29 by `scripts/fetch.mjs` with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`, no key or login. Publisher: United Nations, Department of Economic and Social Affairs (UN DESA), Population Division. `sources.json` lists the same files with byte counts and the server's Last-Modified dates.

| File | URL | Last-Modified | sha256 |
|---|---|---|---|
| `WPP2024_Demographic_Indicators_Medium.csv.gz` | https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Demographic_Indicators_Medium.csv.gz | 2024-12-13 | `286ac36bb1415e2e1ade03acfef0a29f0e4c087e2f78e38c48f50c5df89082bc` |
| `WPP2024_CSV_files_update.zip` | https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/WPP2024_CSV_files_update.zip | 2026-01-22 | `eb7846bf5d937ee15060198e1130e770b885e58c24035b314966681ed929ca9f` |
| `WPP2024_Demographic_Indicators_notes.csv` | https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Demographic_Indicators_notes.csv | 2025-07-03 | `c6063ba18b23e899c02bb7f9c78b6e410f25b30cb9d40b66eda032e1127bea49` |
| `WPP2024_Locations_notes.csv` | https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Locations_notes.csv | 2024-12-13 | `afaf6c08ff4336fe7dd4fded31b197fddb8526fd14746e17d487f39fe131b6d9` |
| `downloads.json` | https://population.un.org/wpp/assets/downloads.json | 2026-06-29 | `5a088f7691f39ad5f1a7e11dccd149b481f88adf77705ffc907a31cada07df1a` |
| `WPP2024_Release-Note-rev1.pdf` | https://population.un.org/wpp/assets/Files/WPP2024_Release-Note-rev1.pdf | 2026-02-10 | `1c1672d2e1f2cf589f10b83e07269bf0cd0977217365d6c8e93041d90215e8dc` |

Notes:

- **Revision.** WPP 2024 is the latest revision on 2026-11-29. The downloads manifest (`downloads.json`, which drives the JavaScript downloads page at https://population.un.org/wpp/downloads) lists no file newer than WPP 2024, and a request for `WPP2026_Demographic_Indicators_Medium.csv.gz` at the same path returned 404. The release note (rev. 1, 19 January 2026) says: "The World Population Prospects 2024 was released on 11 July 2024. The next revision, originally planned for 2026, has been postponed for public release until 11 July 2027."
- **Togo interim update.** The same release note says a double adjustment for census undercount had inflated Togo's population (9.1 million in WPP 2024 for 2022 against an official 8.2 million), and that the interim update "provides revised population and vital event counts for estimates from 1950 to 2023, and medium projections from 2024 to 2100", with "Fertility rates and mortality rates remain unchanged" and "global/regional aggregates have not been revised in this interim update". `scripts/build.mjs` takes `WPP2024_Demographic_Indicators_Medium_Update.csv` from the zip (151 rows, Togo only, 1950-2100) and uses it in place of Togo's rows in the main file. The world and regional aggregates therefore still include the original, higher Togo figures (9,089,738 against the corrected 8,068,616 for 2022: about 1.0 million, roughly 0.01% of the world).
- **Rows kept.** The main file has 555 locations. Kept: the 237 countries and areas and 61 typed aggregates (World; 7 geographic regions; 21 subregions; 9 SDG regions; 7 development groups; 9 income groups; 7 "Special other" LLDC and SIDS subgroups). Dropped: 23 "Ad Hoc groups" (the UN's groups of countries by when their population peaks) and 234 locations with no type (organisational groupings such as ADB regions, the African Union and AUKUS). The year 2101, present in the file for the 1 January population, is dropped.
- **Columns kept.** From the file's 67 columns: `TPopulation1July`, `Births`, `Deaths`, `NetMigrations` (all in thousands; written as persons, x 1,000, rounded), `TFR`, `LEx`, `MedianAgePop` (as published). Definitions from `WPP2024_Demographic_Indicators_notes.csv`: "Total Population, as of 1 July" (thousands); "Births" (thousands); "Total Deaths" (thousands); "Net Number of Migrants" (thousands); "Total Fertility Rate" (live births per woman); "Life Expectancy at Birth, both sexes" (years); "Median Age, as of 1 July" (years).
- **Estimates and projections.** The medium file holds both; WPP 2024 estimates run to 2023 and projections start in 2024 (the "other scenarios" file covers "2024-2100"). The `period` column is set from the year on that basis. Low, high and other scenarios are not included.

## Licence

From the footer of the WPP downloads page (`downloads.json`, field `Footer` of the WPP 2024 entries), quoted verbatim:

> Copyright © 2024 by United Nations, made available under a Creative Commons license CC BY 3.0 IGO: http://creativecommons.org/licenses/by/3.0/igo/
>
> Suggested citation: United Nations, Department of Economic and Social Affairs, Population Division (2024). World Population Prospects 2024, Online Edition.

CC BY 3.0 IGO is the Creative Commons Attribution 3.0 licence adapted for intergovernmental organisations: anyone may share and adapt the material, including commercially, with attribution. `datapackage.json` records it under the allowlist identifier `CC-BY-3.0`, with the IGO title and the IGO licence URL, because the Commons checker's allowlist has no separate IGO entry. This dataset is a derivative (a subset of rows and columns, units converted, the Togo correction applied) and is released under the same terms with the attribution above.
