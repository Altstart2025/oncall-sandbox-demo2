import assert from "node:assert/strict";
import { test } from "node:test";
import { ContractError, validateAdvisory } from "../src/contract.js";

const v2 = { id: "ADV-1001", region: "EU-EAST", risk_level: "elevated", alt_band: "FL200-FL300", issued_at: "2026-11-20T10:00:00Z" };

test("a v2 advisory passes the contract", () => {
  assert.deepEqual(validateAdvisory(v2), v2);
});

test("an advisory without risk_level is rejected", () => {
  const { risk_level, ...rest } = v2;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

test("an advisory without alt_band is rejected", () => {
  const { alt_band, ...rest } = v2;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

const v3 = { id: "ADV-1004", region: "EU-WEST", severity: { level: "high" }, altitude: "FL200-FL300", issued_at: "2026-12-16T06:00:00Z" };

test("a v3 advisory passes the contract", () => {
  assert.doesNotThrow(() => validateAdvisory(v3));
});

test("a v3 advisory is normalised to v2 internal fields", () => {
  const result = validateAdvisory(v3);
  assert.equal(result.risk_level, "high");
  assert.equal(result.alt_band, "FL200-FL300");
});

test("an advisory with neither risk_level nor severity.level is rejected", () => {
  const { severity, ...rest } = v3;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

test("an advisory with neither alt_band nor altitude is rejected", () => {
  const { altitude, ...rest } = v3;
  assert.throws(() => validateAdvisory(rest), ContractError);
});
