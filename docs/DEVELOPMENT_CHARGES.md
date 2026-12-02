# Development Charges engine — City of Cape Town

Reverse-engineered from `DC Calculator - Final 4.1 - User version - Aug 2025.xlsm`, pulled
directly from Drive. This is the calculator the City publishes and the one the Cape Town
Industrial model draws its BICL figures from.

**Verdict: this is fully implementable as a live module.** The engine underneath is much simpler
than the spreadsheet looks — six services, one demand factor per land use per service, one rate
per service per financial year. No hidden black box.

> **Correction, 2 December 2026.** The unit costs and totals in sections 2 and 3 are the workbook's
> June 2014 base figures, not 2025/26 rates. Current-year charges multiply those figures by the
> year's factor (2025/26: 1.912; 2026/27: 2.022). Roads has two unit-cost rates: residential A1 to
> A16 and non-residential B1 to E6. PT2 is a separate 5% reduction to both roads trips and the roads
> amount, not a third roads rate. Existing rights are netted across all land uses per service.
> The two roads rates are residential (A1 to A16) and non-residential (B1 to E6), not PT2 rates.
> Existing rights are netted across all land uses per service. Exemptions are: B2 for 3 rooms,
> C1 and C2 for 50 m², and E1 for 34 learners, all only under the City's stated conditions.
> B3 has no exemption threshold. Duplicate codes are summed before one-dwelling and exemption
> calculations. The implementation is tested against the City's spreadsheet with `npm run test:dc`.

## 1. The formula

```
Net demand (per non-roads service) =
  max(0, sum over all land uses of (New Right − Existing Right) × unit demand)

DC (per service) = Additional Demand × Unit Cost (for the applicable financial year)

Roads demand = max(0, sum over all land uses of signed trips)
Roads amount = max(0, sum over all land uses of signed trips × that line's roads rate)

Total bulk services DC = Σ over the six services
Total DC payable      = Total bulk services DC + Link services component + VAT
```

Three things fall out of that which matter commercially:

- **You are charged on the *increase* in demand, not total demand.** Existing development rights
  are credited. A site that already carries rights is materially cheaper to develop, and the
  calculator floors the difference at zero, so you never get a refund for reducing demand.
- **Link services are entered separately** — these are the site-specific connector works, distinct
  from the bulk contribution, and the calculator does not derive them.
- Unit costs escalate **annually on 1 July** by the **CPAF** (the City's adjustment factor), and
  the charge uses the unit costs in force when payment is due — so the financial year is an input,
  not a constant.

## 2. The six services

| Service | Demand unit | Unit cost (Aug 2025) |
|---|---|---|
| Roads | trips/day | R3,559.74 ⚠️ *(see note)* |
| Transport | person-trips/peak period | R685.69 |
| Stormwater | ha × C *(runoff coefficient)* | R135,347.00 |
| Sewerage | kl/day (ADDWF) | R13,761.24 |
| Water | kl/day (AADD) | R1,688.02 |
| Solid Waste | kg/day | R340.58 |

**Roads has two unit-cost tiers.** A1 to A16 use the residential rate of
**R4,840.69/trip**. B1 to E6 use the non-residential rate of **R2,278.79/trip**.
These are not the PT2 reduction: PT2 reduces roads trips and roads amount by a further 5%.

## 3. Demand factors by land use

The calculator carries 30+ land use codes. Selected, with total DC excluding VAT:

### Residential (per dwelling unit)

| Code | Land use | Roads (trips/day) | Sewer (kl/d) | Water (kl/d) | **Total DC** |
|---|---|---|---|---|---|
| A1 | Residential, erf > 1000 m² | 4.000 | 0.500 | 1.000 | **R39,755.09** |
| A2 | Residential, erf > 650 m² | 3.800 | 0.500 | 0.900 | **R36,012.28** |
| A3 | Residential, erf > 350 m² | 3.600 | 0.450 | 0.700 | **R32,142.19** |
| A4 | Residential, erf < 350 m² | 3.500 | 0.400 | 0.500 | **R28,410.59** |
| A5 | State funded housing | 0.375 | 0.350 | 0.400 | **R10,065.14** |
| A6 | GAP / affordable | 0.750 | 0.350 | 0.400 | **R13,514.99** |
| A7 | Group housing, erf > 650 m² | 3.750 | 0.450 | 0.900 | **R35,106.24** |
| A8 | Group housing, erf > 200 m² | 3.188 | 0.400 | 0.500 | **R27,984.44** |
| A9 | Group housing, erf < 200 m² | 2.762 | 0.400 | 0.500 | **R24,698.70** |
| A10 | Flats > 70 m²/unit | 2.750 | 0.300 | 0.320 | **R22,048.15** |
| A11 | Flats < 70 m²/unit | 2.000 | 0.300 | 0.320 | **R17,618.42** |
| A12 | Flats < 30 m²/unit | 1.350 | 0.290 | 0.300 | **R13,997.29** |
| A15 | Affordable rental unit | 0.350 | 0.112 | 0.124 | **R5,627.09** |
| A16 | Rural / undetermined / agricultural | 4.000 | 0.500 | 1.000 | **R39,755.09** |

### Non-residential (per m² GLA unless noted)

| Code | Land use | **Total DC** |
|---|---|---|
| B1 | Hotel (per room) | R14,604.55 |
| B3 | Boarding / student accommodation (per bed) | R4,636.17 |
| C1 | General business | R808.41 /m² |
| C2 | Office | R552.39 /m² |
| C3 | Retail / shop | R1,080.04 /m² |
| D1 | Warehouse | R246.14 /m² |
| D2 | Industrial | R391.36 /m² |
| E2 | Universities / schools (per learner) | R6,008.11 |
| E6 | Open space / public open space | R10.94 /m² |

**The commercial insight worth surfacing to developers:** DC per unit falls by **86%** from a large
erf (A1, R39,755) to an affordable rental unit (A15, R5,627), and by 65% from A1 to a sub-30 m²
flat (A12, R13,997). On a 200-unit scheme that is a swing of over **R5 million** in DCs alone,
driven purely by unit size and typology. Most developers do not price this consciously at concept
stage, and the tool can show it instantly.

Note also that **retail carries nearly double the DC of office** per m² (R1,080 vs R552) and
**4.4× industrial** — worth knowing before choosing a use.

## 4. Modifiers

**PT2 — Public Transport zone.** The calculator asks directly whether the development is in a PT2
zone. When it is, roads trips and the roads amount are both reduced by 5%. It does not change the
two residential/non-residential roads unit-cost rates.

This is a strong connection to the location-intelligence requirement: **transport proximity has
two independent effects** — it changes which product is viable (apartments work where people don't
need cars) *and* it directly reduces the DC the City charges. Both point the same way, and both
can be derived from a map pin.

**Exemptions** applied by the City's calculator:

| Code | Exemption |
|---|---|
| B2 | When one dwelling is present: first 3 guest rooms |
| C1 | When one dwelling is present: first 50 m² |
| C2 | When one dwelling is present: first 50 m² |
| E1 | Always: first 34 learners |

B3 has no exemption threshold; C1 and C2 remain ordinary differences unless the one-dwelling rule
allows their threshold treatment. The `-GLA` land-use lines never receive exemptions.

**VAT** is 15% on each service amount. Link services are entered by the person **excluding VAT**
and VAT is added. This differs on purpose from the City's spreadsheet, which adds the typed figure
to the total as it is (Morné, 2 December 2026). The screen asks for the engineer's value excluding VAT.

## 5. Inputs the module needs

- Erf number(s), suburb/allotment, owner — reporting only, not calculation
- **Erf size (ha)** — required, drives stormwater (ha × C)
- **Date / financial year** — selects the rate column
- **PT2 zone** — yes/no
- **Per land use code: Existing Right quantity and Total New Right quantity**
- Link services amount (manual entry)

## 6. Implementation notes

- The pure calculation and extracted demand/cost data live in `src/lib/server/dc-core.js`, so the
  Node test runner can execute the same calculation without Next.js or browser code.
- The `Unit Cost Escalation` sheet holds rates by financial year to 2029, with a beyond-2029
  fallback column. Seed the table from it and add each year's published rates going forward.
- Store demand factors as data too, keyed by code — the City adds and revises land use codes
  between versions (there is a `RecordOfAmendments` sheet tracking exactly this).
- Version the rate set, so a valuation done today can be reproduced later even after rates change.
  Report output should state which rate year it used.

## 7. Beyond Cape Town

Other municipalities publish their own DC calculators on the same conceptual model (demand factor
× unit rate per service), but with different codes, factors and rates. The module should therefore
be built as **a municipality-agnostic engine plus a per-municipality rate/factor dataset**, not as
a Cape Town calculator with other municipalities bolted on later.

Stellenbosch zoning scheme maps are already in Drive; West Coast (WCDM) rates appear in the
Oliphantskop model. Those are the natural second and third datasets.

## 8. Source file

Stored at `reference/DC-Calculator-4.1-Aug2025.xlsm` (gitignored). Sheets: `Calc Sheet`,
`Unit Demands`, `Additional Demand`, `Unit Cost Escalation`, `CPAF`, `RecordOfAmendments`,
`Admin_`.

## 9. Where to verify the rates (Morné, 2 December 2026)

Check these regularly, and always after 1 July.

- City of Cape Town: https://www.capetown.gov.za/work-and-business/planning-portal/tariffs-and-charges/development-charges/
  Offers the calculator as a zip: https://www.capetown.gov.za/_documents/resource.capetown.gov.za/cityassets/Media%20Centre%20Assets/Development_Charges_Calculator.zip
  The page itself states no version, year or rates, so open the calculator and compare its "Unit Cost Escalation" sheet with `src/lib/server/dc-engine.ts`.
- City of Johannesburg: https://www.joburg.org.za/development-planning/land-use-development-management/legal-administration/
  Development contributions policy (approved 2021): https://www.joburg.org.za/coj_dc_policy_final_30_june_2021-2/
  Calculator spreadsheet: https://www.joburg.org.za/coj_development_calculator-2/
  Johannesburg is NOT built into the website yet.
