import "server-only";

/**
 * Development charges engine.
 *
 * Reverse-engineered from the City of Cape Town's published DC Calculator
 * (v4.1, Aug 2025) — see `docs/DEVELOPMENT_CHARGES.md` for the full derivation.
 * The engine is municipality-agnostic; Cape Town is simply the first rate set
 * extracted, because it is the only one whose calculator has been obtained.
 *
 * Server-only for the same reason as the valuation engine: the demand factors
 * are the product of reading a spreadsheet nobody else has bothered to read,
 * and shipping the table to the browser gives that away for free.
 *
 * The formula, in full:
 *
 *   Additional demand = max(0, new right − existing right)
 *   Charge per service = additional demand × unit cost for the financial year
 *   Total = Σ six services + link services + VAT
 *
 * You are charged on the *increase* in demand. Existing rights are credited and
 * the result is floored at zero, so reducing demand earns nothing back.
 */

export type MunicipalityCode = "CPT";

/** One row of the land-use table. Demand is per unit of whatever `per` says. */
interface LandUse {
  code: string;
  label: string;
  /** What one "unit" of this land use is. Drives the input label. */
  per: "unit" | "m2" | "room" | "bed" | "learner";
  category: "Residential" | "Business" | "Industrial" | "Institutional" | "Other";
  /**
   * Cost per unit for each of the six services, excluding VAT, at the source
   * workbook's BASE unit costs (June 2014), in the order of `SERVICES`.
   * Multiply by the rate year's factor; never show these as current figures.
   */
  baseCosts: number[];
}

/**
 * Cape Town land uses, excluding VAT, at the base unit costs (see RATE_YEARS).
 *
 * Only the codes a land estimate actually reaches for are carried. The full
 * calculator has 30+; the rest are added when someone needs them, since each
 * one has to be checked against the workbook rather than guessed.
 */
const CPT_LAND_USES: LandUse[] = [
  { code: "A1", label: "Residential, erf over 1 000 m²", per: "unit", category: "Residential", baseCosts: [19362.76, 89.1397, 9135.9225, 6880.62, 1688.02, 2598.6254] },
  { code: "A2", label: "Residential, erf over 650 m²", per: "unit", category: "Residential", baseCosts: [18394.622, 89.1397, 6598.1663, 6880.62, 1519.218, 2530.5094] },
  { code: "A3", label: "Residential, erf over 350 m²", per: "unit", category: "Residential", baseCosts: [17426.484, 377.1295, 4716.5723, 6192.558, 1181.614, 2247.828] },
  { code: "A4", label: "Residential, erf under 350 m²", per: "unit", category: "Residential", baseCosts: [16942.415, 377.1295, 2494.7159, 5504.496, 844.01, 2247.828] },
  { code: "A5", label: "State funded housing", per: "unit", category: "Residential", baseCosts: [1815.2588, 459.4123, 1055.7066, 4816.434, 675.208, 1243.117] },
  { code: "A6", label: "GAP / affordable housing", per: "unit", category: "Residential", baseCosts: [3630.5175, 829.6849, 1979.4499, 4816.434, 675.208, 1583.697] },
  { code: "A7", label: "Group housing, erf over 650 m²", per: "unit", category: "Residential", baseCosts: [18152.5875, 377.1295, 6334.2396, 6192.558, 1519.218, 2530.5094] },
  { code: "A8", label: "Group housing, erf over 200 m²", per: "unit", category: "Residential", baseCosts: [15429.6994, 377.1295, 3581.2816, 5504.496, 844.01, 2247.828] },
  { code: "A9", label: "Group housing, erf under 200 m²", per: "unit", category: "Residential", baseCosts: [13372.4061, 829.6849, 1900.2719, 5504.496, 844.01, 2247.828] },
  { code: "A10", label: "Flats over 70 m² per unit", per: "unit", category: "Residential", baseCosts: [13311.8975, 377.1295, 1282.6835, 4128.372, 540.1664, 2407.9006] },
  { code: "A11", label: "Flats under 70 m² per unit", per: "unit", category: "Residential", baseCosts: [9681.38, 829.6849, 855.1223, 4128.372, 540.1664, 1583.697] },
  { code: "A12", label: "Flats under 30 m² per unit", per: "unit", category: "Residential", baseCosts: [6534.9315, 994.2505, 676.735, 3990.7596, 506.406, 1294.204] },
  { code: "A15", label: "Affordable rental unit", per: "unit", category: "Residential", baseCosts: [1694.2415, 857.1125, 473.7145, 1541.2589, 209.3145, 851.45] },
  { code: "A16", label: "Rural / agricultural / undetermined", per: "unit", category: "Residential", baseCosts: [19362.76, 89.1397, 9135.9225, 6880.62, 1688.02, 2598.6254] },
  { code: "B1", label: "Hotel", per: "room", category: "Business", baseCosts: [11799.1819, 150.8518, 274.4837, 1857.7674, 253.203, 269.0582] },
  { code: "B3", label: "Boarding / student accommodation", per: "bed", category: "Business", baseCosts: [2420.345, 421.6994, 75.7943, 1362.3628, 185.6822, 170.29] },
  { code: "C1", label: "General business", per: "m2", category: "Business", baseCosts: [663.1745, 41.1414, 37.5878, 49.5405, 6.7521, 10.2174] },
  { code: "C2", label: "Office", per: "m2", category: "Business", baseCosts: [447.7638, 20.5707, 17.541, 49.5405, 6.7521, 10.2174] },
  { code: "C3", label: "Retail / shop", per: "m2", category: "Business", baseCosts: [919.7311, 61.7121, 37.5878, 44.036, 6.7521, 10.2174] },
  { code: "D1", label: "Warehouse", per: "m2", category: "Industrial", baseCosts: [145.2207, 20.5707, 19.345, 44.036, 6.7521, 10.2174] },
  { code: "D2", label: "Industrial", per: "m2", category: "Industrial", baseCosts: [290.4414, 20.5707, 19.345, 44.036, 6.7521, 10.2174] },
  { code: "E2", label: "Schools / universities", per: "learner", category: "Institutional", baseCosts: [4840.69, 89.1397, 73.0874, 550.4496, 185.6822, 269.0582] },
  { code: "E6", label: "Public open space", per: "m2", category: "Other", baseCosts: [0, 0, 4.0604, 6.8806, 0, 0] },
];

/** The six bulk services, with the workbook's base unit cost (June 2014). */
const SERVICES = [
  { name: "Roads", unit: "trips/day", baseUnitCost: 4_840.69 },
  { name: "Transport", unit: "person trips/peak period", baseUnitCost: 685.69 },
  { name: "Stormwater", unit: "ha × C", baseUnitCost: 135_347 },
  { name: "Sewerage", unit: "kl/day", baseUnitCost: 13_761.24 },
  { name: "Water", unit: "kl/day", baseUnitCost: 1_688.02 },
  { name: "Solid waste", unit: "kg/day", baseUnitCost: 340.58 },
];

/** Inside a PT2 zone the City's calculator reduces the roads component by 5%. */
const PT2_ROADS_REDUCTION = 0.05;

/**
 * Unit costs escalate on 1 July.  Each factor is the workbook's roads unit cost
 * for that year over its June 2014 base; the six services move together.
 * 2026/27 onward is the workbook's own 5.74% a year projection.
 */
const RATE_YEARS: Record<string, { factor: number; projected: boolean }> = {
  "2025/26": { factor: 9_256.7 / 4_840.69, projected: false },
  "2026/27": { factor: 9_788.03 / 4_840.69, projected: true },
  "2027/28": { factor: 10_349.86 / 4_840.69, projected: true },
  "2028/29": { factor: 10_943.95 / 4_840.69, projected: true },
};

/** The City's financial year runs from 1 July; kept within the years loaded. */
export function currentRateYear(now = new Date()): string {
  const start = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  const clamped = Math.min(Math.max(start, 2025), 2028);
  return `${clamped}/${String(clamped + 1).slice(2)}`;
}

/** Resolved from date bands in the source workbook rather than hardcoded there. */
const VAT_RATE = 0.15;

export class DcInputError extends Error {}

export interface DcLine {
  /** Land use code, e.g. "A11". */
  code: string;
  /** What the site may build once developed. */
  newRight: number;
  /** What it may already build today. Credited, never refunded. */
  existingRight?: number;
}

export interface DcInput {
  municipality: MunicipalityCode;
  lines: DcLine[];
  /** Inside a Public Transport (PT2) zone, which discounts the roads rate. */
  pt2?: boolean;
  rateYear?: string;
  /** Site-specific connector works. Entered by hand; the City does not derive them. */
  linkServices?: number;
}

export interface DcLineResult {
  code: string;
  label: string;
  per: LandUse["per"];
  newRight: number;
  existingRight: number;
  additionalDemand: number;
  ratePerUnit: number;
  charge: number;
}

/** One of the six services, across all the land uses entered. */
export interface DcServiceResult {
  name: string;
  unit: string;
  additionalDemand: number;
  unitCost: number;
  amount: number;
  vat: number;
  total: number;
}

export interface DcResult {
  municipality: MunicipalityCode;
  municipalityName: string;
  rateYear: string;
  /** True when the rate year is a CPAF projection rather than a published rate. */
  projectedRates: boolean;
  pt2: boolean;
  lines: DcLineResult[];
  services: DcServiceResult[];
  bulkServices: number;
  linkServices: number;
  vat: number;
  total: number;
  /** What the same scheme would cost outside a PT2 zone, when one applies. */
  pt2Saving?: number;
  notes: string[];
}

const MUNICIPALITY_NAMES: Record<MunicipalityCode, string> = {
  CPT: "City of Cape Town",
};

/** Labels only — never the charge table, which is the part worth keeping. */
export function landUseOptions(municipality: MunicipalityCode) {
  if (municipality !== "CPT") return [];
  return CPT_LAND_USES.map((u) => ({
    value: u.code,
    label: `${u.code} — ${u.label}`,
    per: u.per,
    category: u.category,
  }));
}

export function rateYearOptions() {
  return Object.entries(RATE_YEARS).map(([value, meta]) => ({
    value,
    label: meta.projected ? `${value} (projected)` : value,
  }));
}

/** Per-unit cost of each service at the requested year, less the PT2 roads reduction. */
function serviceRates(use: LandUse, pt2: boolean, escalation: number): number[] {
  return use.baseCosts.map(
    (cost, i) => cost * escalation * (pt2 && i === 0 ? 1 - PT2_ROADS_REDUCTION : 1),
  );
}

function rateFor(use: LandUse, pt2: boolean, escalation: number): number {
  return serviceRates(use, pt2, escalation).reduce((a, b) => a + b, 0);
}

export function calculateDevelopmentCharges(input: DcInput): DcResult {
  if (input.municipality !== "CPT") {
    throw new DcInputError(
      "Development charges are only available for the City of Cape Town so far",
    );
  }
  if (!Array.isArray(input.lines) || input.lines.length === 0) {
    throw new DcInputError("At least one land use is required");
  }

  const rateYear = input.rateYear || currentRateYear();
  const yearMeta = RATE_YEARS[rateYear];
  if (!yearMeta) throw new DcInputError(`No rates loaded for ${rateYear}`);

  const pt2 = Boolean(input.pt2);
  const linkServices = Math.max(0, input.linkServices ?? 0);

  const lines: DcLineResult[] = input.lines.map((line) => {
    const use = CPT_LAND_USES.find((u) => u.code === line.code);
    if (!use) throw new DcInputError(`Unknown land use code "${line.code}"`);

    const newRight = Number(line.newRight);
    const existingRight = Number(line.existingRight ?? 0);
    if (!Number.isFinite(newRight) || newRight < 0) {
      throw new DcInputError(`${line.code}: new right must be zero or more`);
    }
    if (!Number.isFinite(existingRight) || existingRight < 0) {
      throw new DcInputError(`${line.code}: existing right must be zero or more`);
    }

    const additionalDemand = Math.max(0, newRight - existingRight);
    const ratePerUnit = rateFor(use, pt2, yearMeta.factor);

    return {
      code: use.code,
      label: use.label,
      per: use.per,
      newRight,
      existingRight,
      additionalDemand,
      ratePerUnit,
      charge: additionalDemand * ratePerUnit,
    };
  });

  const bulkServices = lines.reduce((s, l) => s + l.charge, 0);

  const services: DcServiceResult[] = SERVICES.map((service, i) => {
    const roadsShare = pt2 && i === 0 ? 1 - PT2_ROADS_REDUCTION : 1;
    let amount = 0;
    let additionalDemand = 0;
    for (const l of lines) {
      const use = CPT_LAND_USES.find((u) => u.code === l.code)!;
      amount += l.additionalDemand * serviceRates(use, pt2, yearMeta.factor)[i];
      additionalDemand += l.additionalDemand * (use.baseCosts[i] / service.baseUnitCost) * roadsShare;
    }
    return {
      name: service.name,
      unit: service.unit,
      additionalDemand,
      unitCost: service.baseUnitCost * yearMeta.factor,
      amount,
      vat: amount * VAT_RATE,
      total: amount * (1 + VAT_RATE),
    };
  });
  const vat = (bulkServices + linkServices) * VAT_RATE;

  const notes: string[] = [
    "Charged on the increase in demand — existing development rights are credited, and the difference is floored at zero.",
    `Rates are the City of Cape Town's ${rateYear} figures${yearMeta.projected ? ", projected at the escalation in the City's calculator, so confirm them against its current version" : ""}. They escalate every 1 July, and the charge uses the rate applying when the application is made.`,
  ];
  if (linkServices === 0) {
    notes.push(
      "Link services — the site-specific connector works — are not included. The City does not derive them; your engineer does.",
    );
  }
  if (pt2) {
    notes.push(
      "Inside a PT2 transport zone the roads component is reduced by 5%, as in the City's calculator.",
    );
  }

  let pt2Saving: number | undefined;
  if (pt2) {
    const standard = lines.reduce((s, l) => {
      const use = CPT_LAND_USES.find((u) => u.code === l.code)!;
      return s + l.additionalDemand * rateFor(use, false, yearMeta.factor);
    }, 0);
    pt2Saving = (standard - bulkServices) * (1 + VAT_RATE);
  }

  return {
    municipality: input.municipality,
    municipalityName: MUNICIPALITY_NAMES[input.municipality],
    rateYear,
    projectedRates: yearMeta.projected,
    pt2,
    lines,
    services,
    bulkServices,
    linkServices,
    vat,
    total: bulkServices + linkServices + vat,
    pt2Saving,
    notes,
  };
}

/**
 * The commercial point of the whole module: what the same number of units costs
 * across typologies. DC per unit falls 86% from a large erf to an affordable
 * rental, which on a 200-unit scheme is a swing of over R5 million — driven
 * purely by unit size, and almost never priced consciously at concept stage.
 */
export function typologyComparison(
  units: number,
  pt2 = false,
  rateYear = currentRateYear(),
) {
  const yearMeta = RATE_YEARS[rateYear] ?? RATE_YEARS[currentRateYear()];
  const residential = CPT_LAND_USES.filter((u) => u.category === "Residential");
  const rows = residential.map((u) => {
    const perUnit = rateFor(u, pt2, yearMeta.factor) * (1 + VAT_RATE);
    return { code: u.code, label: u.label, perUnit, total: perUnit * units };
  });
  const dearest = Math.max(...rows.map((r) => r.total));
  const cheapest = Math.min(...rows.map((r) => r.total));
  return { rows, spread: dearest - cheapest };
}
