import "server-only";
import modelJson from "@/data/model.json";
import { buildFeatures, type HouseInput } from "./features";
import { report } from "./report";

interface Tree { l: number[]; r: number[]; f: number[]; t: number[]; v: number[]; }
interface ExportedModel { learning_rate: number; init: number; n_trees: number; trees: Tree[]; }

const model = modelJson as unknown as ExportedModel;

export function predictLog(x: number[]): number {
  const xf = x.map(Math.fround);
  let sum = 0;
  for (const tree of model.trees) {
    let n = 0;
    while (tree.l[n] !== -1) {
      n = xf[tree.f[n]] <= tree.t[n] ? tree.l[n] : tree.r[n];
    }
    sum += tree.v[n];
  }
  return model.init + model.learning_rate * sum;
}

export const predictPrice = (x: number[]) => Math.exp(predictLog(x));

export interface Driver { group: string; delta: number; }

export interface PredictionResult {
  price: number; low: number; high: number; percentile: number;
  medianPrice: number; drivers: Driver[];
}

function percentileOf(price: number): number {
  const q = report.price_quantiles;
  if (price <= q[0]) return 0;
  if (price >= q[100]) return 100;
  let i = 0;
  while (i < 100 && q[i + 1] < price) i++;
  const span = q[i + 1] - q[i] || 1;
  return Math.round(i + (price - q[i]) / span);
}

export function predictHouse(input: HouseInput): PredictionResult {
  const x = buildFeatures(input);
  const price = predictPrice(x);
  const drivers: Driver[] = Object.entries(report.groups).map(([group, idx]) => {
    const y = x.slice();
    for (const i of idx) y[i] = report.baseline[i];
    return { group, delta: price - predictPrice(y) };
  });
  drivers.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  return {
    price, low: price * report.interval.lo, high: price * report.interval.hi,
    percentile: percentileOf(price), medianPrice: report.price_median, drivers,
  };
}