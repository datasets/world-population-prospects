# Fact check: world-population-prospects

Claims (README "What stands out"): in the UN WPP 2024 medium-variant projection world population peaks at about 10.3 billion in 2084 and is about 10.2 billion in 2100; the UN medium-variant projection puts world population at about 8.2 billion in 2024 (the last estimate year is 2023). In 2023, 130 of the 237 countries and areas had a total fertility rate below 2.1, holding 67% of the world's population (computed as their share of the summed population of the 237 countries and areas). World fertility was 2.25 in 2023 and first drops below 2.1 within the 1950-2100 series in 2050 (and stays below through 2100). PACK.md also uses: in the UN WPP 2024 medium-variant projection, 2084 is the first year in the 1950-2100 series when world deaths exceed births.

Recompute (run in the dataset root; Node 18+, no dependencies):

```sh
node -e 'const P=l=>{const m=l.match(/^(\d+),([A-Z]*),("(?:[^"]|"")*"|[^,]*),([^,]*),(.*)$/);const f=m[5].split(",");return {id:m[1],type:m[4],year:+f[0],period:f[1],pop:+f[2],births:+f[3],deaths:+f[4],tfr:+f[6]}}; const R=require("fs").readFileSync("data/population-indicators.csv","utf8").trim().split("\n").slice(1).map(P); const w=R.filter(r=>r.id=="900");const pk=w.reduce((a,b)=>b.pop>a.pop?b:a);const W=y=>w.find(r=>r.year==y); const c23=R.filter(r=>r.type=="Country/Area"&&r.year==2023);const b=c23.filter(r=>r.tfr<2.1); console.log({rows:R.length,worldPeakYear:pk.year,worldPeakPop:pk.pop,peakPeriod:pk.period,world2024:W(2024).pop,world2100:W(2100).pop,worldTfr2023:W(2023).tfr,worldTfrFirstBelow2_1:w.find(r=>r.tfr<2.1).year,worldTfrStaysBelowAfter:w.filter(r=>r.year>=w.find(x=>x.tfr<2.1).year).every(r=>r.tfr<2.1),countries2023:c23.length,below2_1_2023:b.length,shareOfCountryPop2023:(100*b.reduce((s,r)=>s+r.pop,0)/c23.reduce((s,r)=>s+r.pop,0)).toFixed(1),firstYearDeathsExceedBirths:w.find(r=>r.deaths>r.births).year}); '
```

Exact CSV values for reproducibility; values from 2024 onward are UN WPP 2024 medium-variant projections. The stored digits do not indicate predictive certainty.

Output:

```
{
  rows: 44998,
  worldPeakYear: 2084,
  worldPeakPop: 10289315244,
  peakPeriod: 'projection',
  world2024: 8161972572,
  world2100: 10180160751,
  worldTfr2023: 2.2505,
  worldTfrFirstBelow2_1: 2050,
  worldTfrStaysBelowAfter: true,
  countries2023: 237,
  below2_1_2023: 130,
  shareOfCountryPop2023: '67.3',
  firstYearDeathsExceedBirths: 2084
}
```

Things to check:

- The world rows (loc_id 900) against the UN file: `gunzip -c archive/WPP2024_Demographic_Indicators_Medium.csv.gz | grep '^[^,]*,900,'` (TPopulation1July is in thousands: 2084 should read 10289315.244).
- The UN's own summary: WPP 2024 Summary of Results reports a peak of about 10.3 billion in the mid-2080s.
- Togo rows come from the 19 January 2026 interim update, not the main file (see archive/PROVENANCE.md); All selected Togo fields come from the 19 January 2026 interim update. Togo's fertility values agree with the original file when rounded to its four-decimal precision. Aggregates remain unrevised, so the world rows still include the older Togo figures. The correction leaves the reported world-series claims, the 130-country count and the rounded 67% share unchanged.
- Licence quote against the footer in archive/downloads.json (and the live downloads page https://population.un.org/wpp/downloads).
- The licence is recorded as `CC-BY-3.0` with the IGO title and URL, because the checker allowlist has no CC-BY-3.0-IGO entry.
