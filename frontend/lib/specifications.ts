export function specEntries(value: unknown): [string, string][] {
  if (!value || typeof value !== "object") return [];
  if (Array.isArray(value)) return value.filter(v=>v && typeof v === "object" && "label" in v && "value" in v).map(v=>[String(v.label), String(v.value ?? "Unknown")]);
  return Object.entries(value).map(([key,val])=>[key, val == null ? "Unknown" : typeof val === "object" ? JSON.stringify(val) : String(val)]);
}
export function findSpec(value: unknown, kind: "rms" | "impedance" | "channels" | "dimensions" | "sensitivity" | "frequency") {
  const patterns = {
    rms: /\brms\b|continuous (power|rating)/i,
    impedance: /impedance|nominal resistance/i,
    channels: /channels?/i,
    dimensions: /dimensions?|size|mounting depth/i,
    sensitivity: /sensitivity/i,
    frequency: /frequency (response|range)/i,
  };
  return specEntries(value).find(([key])=>patterns[kind].test(key) && !/peak|max(imum)?|music power/i.test(key))?.[1] || "Unknown";
}
