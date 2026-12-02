import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { calculateDcCore } from "./dc-core.js";

const cases = JSON.parse(fs.readFileSync(new URL("./__fixtures__/dc-city-cases.json", import.meta.url), "utf8"));

function close(actual, expected, tolerance, label) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: got ${actual}, expected ${expected}`);
}

for (const fixture of cases) {
  test(fixture.name, () => {
    const result = calculateDcCore({
      municipality: "CPT",
      lines: fixture.lines,
      pt2: fixture.pt2,
      rateYear: fixture.rateYear,
      linkServices: 0,
    });
    fixture.services.forEach((expected, i) => {
      const actual = result.services[i];
      close(actual.demand, expected.demand, 0.000001, `${fixture.name} ${actual.name} demand`);
      close(actual.amount, expected.amount, 0.01, `${fixture.name} ${actual.name} amount`);
      close(actual.vat, expected.vat, 0.01, `${fixture.name} ${actual.name} VAT`);
      close(actual.total, expected.total, 0.01, `${fixture.name} ${actual.name} total`);
    });
    close(result.amount, fixture.amount, 0.01, `${fixture.name} grand amount`);
    close(result.vat, fixture.vat, 0.01, `${fixture.name} grand VAT`);
    close(result.total, fixture.total, 0.01, `${fixture.name} grand total`);
  });
}

test("duplicate C2 rows aggregate before exemptions", () => {
  const separate = calculateDcCore({
    municipality: "CPT",
    lines: [
      { code: "A1", newRight: 1, existingRight: 1 },
      { code: "C2", newRight: 40, existingRight: 0 },
      { code: "C2", newRight: 40, existingRight: 0 },
    ],
    pt2: false,
    rateYear: "2026/27",
  });
  const once = calculateDcCore({
    municipality: "CPT",
    lines: [
      { code: "A1", newRight: 1, existingRight: 1 },
      { code: "C2", newRight: 80, existingRight: 0 },
    ],
    pt2: false,
    rateYear: "2026/27",
  });
  assert.deepEqual(separate.lineCounts, once.lineCounts);
  assert.equal(separate.oneDwelling, true);

  const twoA1 = calculateDcCore({
    municipality: "CPT",
    lines: [
      { code: "A1", newRight: 1, existingRight: 0 },
      { code: "A1", newRight: 1, existingRight: 0 },
    ],
    pt2: false,
    rateYear: "2026/27",
  });
  assert.equal(twoA1.oneDwelling, false);
});
