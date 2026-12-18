import raw from "@/data/report.json";

export interface ModelMetrics {
  name: string; mae: number; rmse: number; r2: number; mape: number;
  median_ape: number; within10: number; within20: number;
  cv_r2_mean: number; cv_r2_std: number; fit_seconds: number;
}

export interface FeatureMeta {
  name: string; label: string; description: string; engineered: boolean;
  min: number; p05: number; median: number; p95: number; max: number;
}

export interface Report {
  meta: {
    author: string; copyright: string; dataset: string; dataset_url: string;
    trained_at: string; sklearn_version: string; pandas_version: string; numpy_version: string;
    seed: number; best_model: string; best_params: Record<string, number>;
    n_estimators: number; train_rows: number; test_rows: number; n_features: number; runtime_seconds: number;
  };
  cleaning: {
    rows_raw: number; dropped_capped_target: number; dropped_ratio_outliers: number;
    missing_total_bedrooms: number; rows_clean: number;
  };
  leaderboard: ModelMetrics[]; best: ModelMetrics;
  importance: { feature: string; label: string; importance: number; std: number; engineered: boolean }[];
  error_by_proximity: { category: string; mape: number; n: number }[];
  interval: { lo: number; hi: number };
  features: FeatureMeta[]; groups: Record<string, number[]>; baseline: number[];
  price_quantiles: number[]; price_median: number; scatter: [number, number][];
  map_points: [number, number, number, number][];
  stages: { n: number; train_rmse: number; test_rmse: number }[];
  ocean_categories: string[];
}

export const report = raw as unknown as Report;

export const fmtUsd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
export const fmtK = (n: number) => `$${Math.round(n / 1000).toLocaleString("en-US")}k`;
