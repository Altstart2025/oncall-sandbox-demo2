// Accepts feed v2 (risk_level, alt_band) and feed v3 (severity.level, altitude).
// v3 fields are normalised to the internal v2 representation before validation.
// A record that does not match is rejected (fail closed).
export const RISK_LEVELS = new Set(["low", "elevated", "high"]);

export class ContractError extends Error {
  constructor(message) {
    super(message);
    this.name = "ContractError";
  }
}

export function validateAdvisory(advisory) {
  if (typeof advisory?.id !== "string") throw new ContractError("id missing");
  // Normalise v3 fields to v2 internal names on a shallow copy.
  const rec = { ...advisory };
  if (rec.risk_level === undefined && rec.severity?.level !== undefined) {
    rec.risk_level = rec.severity.level;
  }
  if (rec.alt_band === undefined && rec.altitude !== undefined) {
    rec.alt_band = rec.altitude;
  }
  if (!RISK_LEVELS.has(rec.risk_level)) {
    throw new ContractError(`risk_level missing or invalid on ${rec.id}`);
  }
  if (typeof rec.alt_band !== "string") throw new ContractError(`alt_band missing on ${rec.id}`);
  return rec;
}
