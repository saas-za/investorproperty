import "server-only";

import {
  calculateDcCore,
  DC_RATE_YEARS,
  DC_UNIT_DEMANDS,
  normalizeRateYear,
} from "./dc-core.js";

export type MunicipalityCode = "CPT";

export interface DcLine {
  code: string;
  newRight: number;
  existingRight?: number;
}

export interface DcInput {
  municipality: MunicipalityCode;
  lines: DcLine[];
  pt2?: boolean;
  rateYear?: string;
  linkServices?: number;
  actualDemand?: {
    roads?: number;
    transport?: number;
    stormwater?: number;
    sewerage?: number;
    water?: number;
    solidWaste?: number;
  };
}

export class DcInputError extends Error {}

const LAND_USE_NAMES: Record<string, string> = {
  A1: "Residential, erf over 1 000 m²",
  A2: "Residential, erf over 650 m²",
  A3: "Residential, erf over 350 m²",
  A4: "Residential, erf under 350 m²",
  A5: "State funded housing",
  A6: "GAP / affordable housing",
  A7: "Group housing, erf over 650 m²",
  A8: "Group housing, erf over 200 m²",
  A9: "Group housing, erf under 200 m²",
  A10: "Flats over 70 m² per unit",
  A11: "Flats under 70 m² per unit",
  A12: "Flats under 30 m² per unit",
  A13: "Additional dwelling unit under 200 m²",
  A14: "Additional dwelling unit under 100 m²",
  A15: "Affordable rental unit",
  A16: "Rural / agricultural / undetermined",
  B1: "Hotel",
  "B1-GLA": "Hotel: other floor area (m² GLA)",
  B2: "Guest accommodation",
  "B2-GLA": "Guest accommodation: other floor area (m² GLA)",
  B3: "Boarding / student accommodation",
  "B3-GLA": "Boarding / student accommodation: other floor area (m² GLA)",
  C1: "General business",
  C2: "Office",
  C3: "Retail / shop",
  D1: "Warehouse",
  D2: "Industrial",
  E1: "Early childhood development centre / home childcare",
  "E1-GLA": "Early childhood development centre / home childcare: other floor area (m² GLA)",
  E2: "Schools / universities",
  "E2-GLA": "Schools / universities: other floor area (m² GLA)",
  E3: "Care / accommodation",
  "E3-GLA": "Care / accommodation: other floor area (m² GLA)",
  E4: "Office / consulting rooms (institutional)",
  E5: "Meeting places",
  E6: "Open spaces / public open spaces",
  F1: "Actual demand supplied by engineer",
};

function perFor(code: string): "unit" | "m2" | "room" | "bed" | "learner" {
  if (code === "B1" || code === "B2") return "room";
  if (code === "B3" || code === "E3") return "bed";
  if (code === "E1" || code === "E2") return code === "E1" ? "learner" : "learner";
  if (code.endsWith("-GLA") || ["C1", "C2", "C3", "D1", "D2", "E4", "E5", "E6"].includes(code)) return "m2";
  return "unit";
}

const MUNICIPALITY_NAMES: Record<MunicipalityCode, string> = { CPT: "City of Cape Town" };

export function currentRateYear(now = new Date()) {
  const start = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  const clamped = Math.min(Math.max(start, 2025), 2028);
  return `${clamped}/${String(clamped + 1).slice(2)}`;
}

export function landUseOptions(municipality: MunicipalityCode) {
  if (municipality !== "CPT") return [];
  return Object.keys(DC_UNIT_DEMANDS).map((code) => ({
    value: code,
    label: `${code} — ${LAND_USE_NAMES[code] ?? code}`,
    per: perFor(code),
    category: /^A/.test(code) ? "Residential" : /^B|^C/.test(code) ? "Business" : /^D/.test(code) ? "Industrial" : /^E/.test(code) ? "Institutional" : "Other",
  }));
}

export function rateYearOptions() {
  return DC_RATE_YEARS.map((value) => ({
    value,
    label: value === "2025/26" ? value : `${value} (projected)`,
  }));
}

export function calculateDevelopmentCharges(input: DcInput) {
  if (input.municipality !== "CPT") throw new DcInputError("Development charges are only available for the City of Cape Town");
  if (!Array.isArray(input.lines)) throw new DcInputError("At least one land use is required");
  if (input.lines.length === 0 && (!input.actualDemand || Object.values(input.actualDemand).every((value) => !value))) {
    throw new DcInputError("At least one land use or engineer demand is required");
  }

  const normalized = normalizeRateYear(input.rateYear) || currentRateYear();
  if (!DC_RATE_YEARS.includes(normalized)) throw new DcInputError(`No rates loaded for ${normalized}`);

  const linkServices = input.linkServices ?? 0;
  if (!Number.isFinite(linkServices) || linkServices < 0) throw new DcInputError("Link services must be zero or more");

  let core;
  try {
    core = calculateDcCore({
      municipality: input.municipality,
      lines: input.lines,
      pt2: input.pt2,
      rateYear: normalized,
      linkServices,
      actualDemand: input.actualDemand,
    });
  } catch (error) {
    throw new DcInputError(error instanceof Error ? error.message : "Calculation failed");
  }

  const lines = core.lineCounts.map((line: { code: string; newRight: number; existingRight: number; change: number }) => ({
    code: line.code,
    label: LAND_USE_NAMES[line.code] ?? line.code,
    per: perFor(line.code),
    newRight: line.newRight,
    existingRight: line.existingRight,
    change: line.change,
  }));

  const services = core.services.map((service: ReturnType<typeof calculateDcCore>["services"][number]) => ({
    name: service.name,
    unit: service.unit,
    additionalDemand: service.demand,
    unitCost: service.unitCost,
    amount: service.amount,
    vat: service.vat,
    total: service.total,
  }));

  const exemptions = core.exemptions.map((exemption: { text: string }) => exemption.text);

  const notes = [
    "Existing development rights are credited across all land uses for each service. Net demand is floored at zero per service.",
    `These are the ${core.rateYear} unit costs.  The City charges at the unit costs in force when payment is due.`,
  ];
  if (exemptions.length) notes.push(...exemptions);
  if (core.rateYear !== "2025/26") {
    notes.push("This rate year is projected at the escalation in the City's current calculator; confirm it against the City's current version.");
  }
  if (core.pt2) notes.push("PT2 reduces roads trips and the roads amount by 5%.");
  if (linkServices === 0) notes.push("Link services are not included; your engineer provides the site-specific connector amount.");

  let pt2Saving: number | undefined;
  if (core.pt2) {
    const standard = calculateDcCore({ ...input, municipality: "CPT", pt2: false, rateYear: normalized, linkServices });
    pt2Saving = standard.total - core.total;
  }

  return {
    municipality: input.municipality,
    municipalityName: MUNICIPALITY_NAMES[input.municipality],
    rateYear: core.rateYear,
    projectedRates: core.rateYear !== "2025/26",
    pt2: core.pt2,
    lines,
    services,
    bulkServices: core.amount - linkServices,
    amount: core.amount,
    linkServices,
    vat: core.vat,
    total: core.total,
    pt2Saving,
    notes,
  };
}

export function typologyComparison(units: number, pt2 = false, rateYear = currentRateYear()) {
  if (!Number.isFinite(units) || units <= 0) return undefined;
  const comparisonCodes = [
    "A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8",
    "A9", "A10", "A11", "A12", "A15",
  ];
  const rows = comparisonCodes
    .map((code) => {
      const result = calculateDevelopmentCharges({
        municipality: "CPT",
        lines: [{ code, newRight: units }],
        pt2,
        rateYear,
      });
      return { code, label: LAND_USE_NAMES[code], perUnit: result.total / units, total: result.total };
    });
  const totals = rows.map((row) => row.total);
  return { rows, spread: Math.max(...totals) - Math.min(...totals) };
}
