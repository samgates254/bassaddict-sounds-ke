type Wiring = "series" | "parallel";
export type MatchInput = {
  coilOhms: number | null;
  coils: number;
  subs: number;
  coilWiring: Wiring;
  subWiring: Wiring;
  speakerRms: number | null;
  ampRms: number | null;
  minOhms: number | null;
};

const positive = (n: number | null): n is number => n !== null && Number.isFinite(n) && n > 0;
export function calculateMatch(input: MatchInput) {
  const { coilOhms, coils, subs, coilWiring, subWiring, speakerRms, ampRms, minOhms } = input;
  const countsValid = Number.isInteger(coils) && [1, 2].includes(coils) && Number.isInteger(subs) && subs > 0 && subs <= 16;
  const perSub = positive(coilOhms) && countsValid ? (coilWiring === "series" ? coilOhms * coils : coilOhms / coils) : null;
  const load = perSub === null ? null : subWiring === "series" ? perSub * subs : perSub / subs;
  const totalRms = positive(speakerRms) && countsValid ? speakerRms * subs : null;
  return {
    load, totalRms,
    loadStatus: load === null || !positive(minOhms) ? "missing" : load < minOhms ? "below" : "within",
    powerStatus: totalRms === null || !positive(ampRms) ? "missing" : ampRms > totalRms ? "exceeds" : "within",
  };
}
