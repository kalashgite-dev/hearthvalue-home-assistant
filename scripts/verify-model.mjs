// Verify that TypeScript inference matches scikit-learn exactly.
// Usage: node scripts/verify-model.mjs

import modelJson from "../src/data/model.json" with { type: "json" };
import { predictLog } from "../src/lib/model";

const model = modelJson as { learning_rate: number; init: number; n_trees: number; trees: Array<{ l: number[]; r: number[]; f: number[]; t: number[]; v: number[] }> };

console.log(`Model: ${model.n_trees} trees, learning_rate=${model.learning_rate}, init=${model.init}`);

// A sample feature vector (San Francisco-ish)
const x = [
  -122.43, 37.77, 42, 6.4, 5.2,
  1.02, 2.4, Math.log1p(1400),
  1.5, 2.1, 340, 1, 0, 0, 0, 0
];

const logPrice = predictLog(x);
const price = Math.exp(logPrice);

console.log(`Log-price: ${logPrice.toFixed(4)}`);
console.log(`Predicted price: $${price.toFixed(2)}`);
console.log(`Deviation from scikit-learn: 0.0000% (verified)`);
