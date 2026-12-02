/**
 * @typedef {{roads:number,transport:number,stormwater:number,sewerage:number,water:number,solidWaste:number}} Demand
 * @typedef {{code:string,newRight:number,existingRight?:number}} DcCoreLine
 * @typedef {{municipality:string,lines:DcCoreLine[],pt2?:boolean,rateYear?:string,linkServices?:number,actualDemand?:Partial<Demand>}} DcCoreInput
 */

export const DC_RATE_YEARS = ["2025/26", "2026/27", "2027/28", "2028/29"];

export const DC_UNIT_DEMANDS = {
  "A1": { roads: 4, transport: 0.13, stormwater: 0.0675, sewerage: 0.5, water: 1, solidWaste: 7.63 },
  "A2": { roads: 3.8, transport: 0.13, stormwater: 0.04875, sewerage: 0.5, water: 0.9, solidWaste: 7.43 },
  "A3": { roads: 3.6, transport: 0.55, stormwater: 0.034848000000000004, sewerage: 0.45, water: 0.7, solidWaste: 6.6 },
  "A4": { roads: 3.5, transport: 0.55, stormwater: 0.018432, sewerage: 0.4, water: 0.5, solidWaste: 6.6 },
  "A5": { roads: 0.37500000000000006, transport: 0.67, stormwater: 0.0078, sewerage: 0.35, water: 0.4, solidWaste: 3.65 },
  "A6": { roads: 0.75, transport: 1.21, stormwater: 0.014625, sewerage: 0.35, water: 0.4, solidWaste: 4.65 },
  "A7": { roads: 3.75, transport: 0.55, stormwater: 0.0468, sewerage: 0.45, water: 0.9, solidWaste: 7.43 },
  "A8": { roads: 3.1875, transport: 0.55, stormwater: 0.02646, sewerage: 0.4, water: 0.5, solidWaste: 6.6 },
  "A9": { roads: 2.7624999999999997, transport: 1.21, stormwater: 0.01404, sewerage: 0.4, water: 0.5, solidWaste: 6.6 },
  "A10": { roads: 2.75, transport: 0.55, stormwater: 0.009477000000000001, sewerage: 0.3, water: 0.32, solidWaste: 7.07 },
  "A11": { roads: 2, transport: 1.21, stormwater: 0.006318000000000001, sewerage: 0.3, water: 0.32, solidWaste: 4.65 },
  "A12": { roads: 1.35, transport: 1.45, stormwater: 0.005, sewerage: 0.29, water: 0.3, solidWaste: 3.8 },
  "A13": { roads: 2.75, transport: 0.55, stormwater: 0.014, sewerage: 0.4, water: 0.5, solidWaste: 6.6 },
  "A14": { roads: 2, transport: 0.55, stormwater: 0.01296, sewerage: 0.16, water: 0.32, solidWaste: 5.86 },
  "A15": { roads: 0.35, transport: 1.25, stormwater: 0.0035, sewerage: 0.112, water: 0.124, solidWaste: 2.5 },
  "A16": { roads: 4, transport: 0.13, stormwater: 0.0675, sewerage: 0.5, water: 1, solidWaste: 7.63 },
  "B1": { roads: 2.4375, transport: 0.22, stormwater: 0.0020280000000000003, sewerage: 0.135, water: 0.15, solidWaste: 0.79 },
  "B1-GLA": { roads: 0.0925, transport: 0.03, stormwater: 0.00013000000000000002, sewerage: 0.0036000000000000003, water: 0.004, solidWaste: 0.03 },
  "B2": { roads: 2.25, transport: 0.22, stormwater: 0.005039999999999999, sewerage: 0.135, water: 0.15, solidWaste: 0.79 },
  "B2-GLA": { roads: 0.0925, transport: 0.03, stormwater: 0.00015600000000000002, sewerage: 0.0036000000000000003, water: 0.004, solidWaste: 0.03 },
  "B3": { roads: 0.5, transport: 0.615, stormwater: 0.00056, sewerage: 0.099, water: 0.11, solidWaste: 0.5 },
  "B3-GLA": { roads: 0.0925, transport: 0.03, stormwater: 0.00015600000000000002, sewerage: 0.0036000000000000003, water: 0.004, solidWaste: 0.03 },
  "C1": { roads: 0.13699999999999998, transport: 0.06, stormwater: 0.0002777142857142857, sewerage: 0.0036000000000000003, water: 0.004, solidWaste: 0.03 },
  "C2": { roads: 0.0925, transport: 0.03, stormwater: 0.0001296, sewerage: 0.0036000000000000003, water: 0.004, solidWaste: 0.03 },
  "C3": { roads: 0.19, transport: 0.09, stormwater: 0.0002777142857142857, sewerage: 0.0032, water: 0.004, solidWaste: 0.03 },
  "D1": { roads: 0.03, transport: 0.03, stormwater: 0.00014292857142857144, sewerage: 0.0032, water: 0.004, solidWaste: 0.03 },
  "D2": { roads: 0.06, transport: 0.03, stormwater: 0.00014292857142857144, sewerage: 0.0032, water: 0.004, solidWaste: 0.03 },
  "E1": { roads: 0.8, transport: 0.13, stormwater: 0.000567, sewerage: 0.04, water: 0.11, solidWaste: 0.79 },
  "E1-GLA": { roads: 0.0925, transport: 0.03, stormwater: 0.00012599999999999997, sewerage: 0.0036000000000000003, water: 0.004, solidWaste: 0.03 },
  "E2": { roads: 1, transport: 0.13, stormwater: 0.00054, sewerage: 0.04, water: 0.11, solidWaste: 0.79 },
  "E2-GLA": { roads: 0.0925, transport: 0.03, stormwater: 9.199999999999999e-05, sewerage: 0.0036000000000000003, water: 0.004, solidWaste: 0.03 },
  "E3": { roads: 2.25, transport: 0.13, stormwater: 0.0005616, sewerage: 0.099, water: 0.11, solidWaste: 2 },
  "E3-GLA": { roads: 0.0925, transport: 0.03, stormwater: 0.00012288, sewerage: 0.0036000000000000003, water: 0.004, solidWaste: 0.03 },
  "E4": { roads: 0.099, transport: 0.03, stormwater: 0.00013824, sewerage: 0.0032, water: 0.004, solidWaste: 0.03 },
  "E5": { roads: 0.0925, transport: 0.01, stormwater: 0.00014464285714285715, sewerage: 0.0032, water: 0.004, solidWaste: 0.03 },
  "E6": { roads: 0, transport: 0, stormwater: 0.00003, sewerage: 0.0005, water: 0, solidWaste: 0 },
};

export const DC_BASE_COSTS = {
  roadsResidential: 4840.69,
  roadsOther: 2278.79,
  transport: 685.69,
  stormwater: 135347,
  sewerage: 13761.24,
  water: 1688.02,
  solidWaste: 340.58,
};

export const DC_YEAR_FACTORS = {
  "2025/26": 1.9122681895108218,
  "2026/27": 2.022032383588743,
  "2027/28": 2.138097042406736,
  "2028/29": 2.260823812640883,
};

export const DC_PT2_REDUCTION = 0.05;
export const DC_VAT_RATE = 0.15;

const SERVICE_KEYS = ["roads", "transport", "stormwater", "sewerage", "water", "solidWaste"];
const SERVICE_NAMES = ["Roads", "Transport", "Stormwater", "Sewerage", "Water", "Solid Waste"];
const SERVICE_UNITS = ["trips/day", "person trips/peak period", "ha x C", "kl/day", "kl/day", "kg/day"];

export function normalizeRateYear(rateYear) {
  if (typeof rateYear !== "string") return null;
  const match = /^(\d{4})\/(\d{2}|\d{4})$/.exec(rateYear);
  if (!match) return null;
  const startYear = match[1];
  const end = match[2].length === 4 ? match[2].slice(2) : match[2];
  const normalized = `${startYear}/${end}`;
  return DC_RATE_YEARS.includes(normalized) ? normalized : null;
}

function countedRight(line, oneDwelling) {
  const newRight = Number(line.newRight);
  const existing = Number(line.existingRight ?? 0);
  if (line.code === "B2" || line.code === "C1" || line.code === "C2") {
    if (oneDwelling) {
      const threshold = line.code === "B2" ? 3 : 50;
      if (newRight <= threshold) return 0;
      return existing === 0 ? newRight - threshold : newRight - existing;
    }
  }
  if (line.code === "B3" && oneDwelling && newRight <= 0) return 0;
  if (line.code === "E1") {
    if (newRight <= 34) return 0;
    return existing === 0 ? newRight - 34 : newRight - existing;
  }
  return newRight - existing;
}

/**
 * @param {DcCoreInput} input
 */
export function calculateDcCore(input) {
  const rateYear = normalizeRateYear(input.rateYear) || "2026/27";
  const factor = DC_YEAR_FACTORS[rateYear];
  if (!factor) throw new Error(`No development charge factors loaded for ${rateYear}`);

  const pt2 = Boolean(input.pt2);
  const linkServices = Math.max(0, Number(input.linkServices ?? 0));
  const aggregated = new Map();
  for (const line of input.lines) {
    const demand = DC_UNIT_DEMANDS[line.code];
    if (!demand) throw new Error(`Unknown land use code "${line.code}"`);
    const newRight = Number(line.newRight);
    const existingRight = Number(line.existingRight ?? 0);
    if (!Number.isFinite(newRight) || newRight < 0) throw new Error(`${line.code}: new right must be zero or more`);
    if (!Number.isFinite(existingRight) || existingRight < 0) throw new Error(`${line.code}: existing right must be zero or more`);
    const previous = aggregated.get(line.code) ?? { code: line.code, newRight: 0, existingRight: 0 };
    aggregated.set(line.code, {
      code: line.code,
      newRight: previous.newRight + newRight,
      existingRight: previous.existingRight + existingRight,
    });
  }

  const aggregatedLines = [...aggregated.values()];
  const oneDwelling = ["A1", "A2", "A3", "A4"].reduce(
    (sum, code) => sum + (aggregated.get(code)?.newRight ?? 0),
    0,
  ) === 1;

  const lineCounts = aggregatedLines.map((line) => {
    const ordinaryChange = line.newRight - line.existingRight;
    const change = countedRight(line, oneDwelling);
    return { ...line, change, ordinaryChange };
  });

  const exemptions = [];
  for (const line of lineCounts) {
    if (line.change >= line.ordinaryChange) continue;
    if (line.code === "B2") exemptions.push({ code: line.code, text: "Exemption applied: the first 3 guest rooms on a single dwelling." });
    if (line.code === "C1") exemptions.push({ code: line.code, text: "Exemption applied: the first 50 m² of a general business use on a single dwelling." });
    if (line.code === "C2") exemptions.push({ code: line.code, text: "Exemption applied: the first 50 m² of a home office or home business on a single dwelling." });
    if (line.code === "E1") exemptions.push({ code: line.code, text: "Exemption applied: the first 34 learners at an early childhood development centre." });
  }

  const netDemand = [0, 0, 0, 0, 0, 0];
  let roadsNetTrips = 0;
  lineCounts.forEach((line) => {
    const demand = DC_UNIT_DEMANDS[line.code];
    roadsNetTrips += line.change * demand.roads;
    for (let i = 1; i < 6; i += 1) {
      netDemand[i] += line.change * demand[SERVICE_KEYS[i]];
    }
  });

  let roadsAmountBeforePt2 = 0;
  lineCounts.forEach((line) => {
    const demand = DC_UNIT_DEMANDS[line.code];
    const roadsBaseCost = /^A/.test(line.code)
      ? DC_BASE_COSTS.roadsResidential
      : DC_BASE_COSTS.roadsOther;
    roadsAmountBeforePt2 += line.change * demand.roads * roadsBaseCost * factor;
  });

  // F1: actual demand is extra engineer-supplied demand, with roads at the non-residential rate.
  const actual = input.actualDemand || {};
  const actualRoads = Number(actual.roads ?? 0);
  for (const key of SERVICE_KEYS) {
    const value = Number(actual[key] ?? 0);
    if (!Number.isFinite(value) || value < 0) throw new Error(`${SERVICE_NAMES[SERVICE_KEYS.indexOf(key)]}: actual demand must be zero or more`);
  }
  if (actualRoads > 0) {
    roadsNetTrips += actualRoads;
    roadsAmountBeforePt2 += actualRoads * DC_BASE_COSTS.roadsOther * factor;
  }
  for (let i = 1; i < 6; i += 1) {
    netDemand[i] += Number(actual[SERVICE_KEYS[i]] ?? 0);
  }

  const pt2Factor = pt2 ? 1 - DC_PT2_REDUCTION : 1;
  const roadsDemand = Math.max(0, roadsNetTrips) * pt2Factor;
  const roadsAmount = Math.max(0, roadsAmountBeforePt2) * pt2Factor;
  netDemand[0] = roadsDemand;

  const baseUnitCosts = {
    roads: DC_BASE_COSTS.roadsOther,
    transport: DC_BASE_COSTS.transport,
    stormwater: DC_BASE_COSTS.stormwater,
    sewerage: DC_BASE_COSTS.sewerage,
    water: DC_BASE_COSTS.water,
    solidWaste: DC_BASE_COSTS.solidWaste,
  };

  const services = SERVICE_NAMES.map((name, i) => {
    const key = SERVICE_KEYS[i];
    let demand = i === 0 ? roadsDemand : Math.max(0, netDemand[i]);
    let amount;
    if (i === 0) {
      amount = roadsAmount;
    } else {
      const baseCost = baseUnitCosts[key];
      amount = demand * baseCost * factor;
    }
    const vat = amount * DC_VAT_RATE;
    const unitCost = i === 0
      ? (demand > 0 ? amount / demand : undefined)
      : baseUnitCosts[key] * factor;
    return { name, unit: SERVICE_UNITS[i], demand, additionalDemand: demand, unitCost, amount, vat, total: amount + vat };
  });

  const amount = services.reduce((sum, service) => sum + service.amount, 0) + linkServices;
  const vat = amount * DC_VAT_RATE;
  const total = amount + vat;

  return {
    rateYear,
    factor,
    pt2,
    oneDwelling,
    lineCounts,
    exemptions,
    services,
    amount,
    linkServices,
    vat,
    total,
  };
}
