import type { RoundingStep } from "../types/bill";

/**
 * Membulatkan nominal ke kelipatan terdekat (FR-22).
 * Jika step === 0 (tanpa pembulatan), dibulatkan ke bilangan bulat terdekat (presisi 1).
 */
export function roundToStep(
  value: number,
  step: RoundingStep,
  allowDecimals = false
): number {
  if (!Number.isFinite(value)) return 0;
  if (step === 0) {
    return allowDecimals ? Number(value.toFixed(2)) : Math.round(value);
  }
  return Math.round(value / step) * step;
}

/**
 * Largest Remainder Method (Hamilton Method) untuk distribusi nilai deterministik
 * sehingga jumlah porsi peserta selalu tepat sama dengan total sasaran.
 */
export function distributeByWeights(
  total: number,
  weights: { id: string; weight: number }[]
): Record<string, number> {
  const result: Record<string, number> = {};
  const valid = weights.filter((w) => w.weight > 0);
  const weightSum = valid.reduce((acc, w) => acc + w.weight, 0);

  if (valid.length === 0 || weightSum <= 0) {
    weights.forEach((w) => {
      result[w.id] = 0;
    });
    return result;
  }

  weights.forEach((w) => {
    result[w.id] = 0;
  });

  // Hitung proporsi eksak dalam skala presisi 2 desimal (sen) agar deterministik
  const scale = 100;
  const scaledTotal = Math.round(total * scale);
  const sign = scaledTotal < 0 ? -1 : 1;
  const absScaled = Math.abs(scaledTotal);

  const exactParts = valid.map((w, index) => {
    const raw = (absScaled * w.weight) / weightSum;
    const floored = Math.floor(raw);
    return {
      id: w.id,
      index,
      floored,
      remainder: raw - floored,
    };
  });

  let leftover = absScaled - exactParts.reduce((acc, p) => acc + p.floored, 0);

  // Urutkan berdasarkan sisa desimal terbesar, tie-breaker deterministik berdasarkan urutan peserta
  const sorted = [...exactParts].sort((a, b) => {
    if (Math.abs(b.remainder - a.remainder) > 1e-9) return b.remainder - a.remainder;
    return a.index - b.index;
  });

  for (let i = 0; i < sorted.length && leftover > 0; i++) {
    sorted[i].floored += 1;
    leftover -= 1;
  }

  for (const part of sorted) {
    result[part.id] = (sign * part.floored) / scale;
  }

  return result;
}
