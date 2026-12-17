/** Equal coils and equal subwoofers, all connected in series or all in parallel. */
export function estimatedLoad(coilOhms: number, coilsPerSub: number, subCount: number, wiring: "series" | "parallel") {
  if (![coilOhms, coilsPerSub, subCount].every(n => Number.isFinite(n) && n > 0)) return null;
  if (!Number.isInteger(coilsPerSub) || !Number.isInteger(subCount)) return null;
  const count = coilsPerSub * subCount;
  return wiring === "series" ? coilOhms * count : coilOhms / count;
}
