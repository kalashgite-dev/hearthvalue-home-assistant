# 🏠 HearthValue — House Price Prediction Using Machine Learning

> Estimate the worth of any home from **location and property features** using a public dataset.
> **Python · NumPy · Pandas · Scikit-learn · Matplotlib** — plus a live Next.js + PostgreSQL web app.

**© 2026 Kalash Gite. All rights reserved.** See [LICENSE](./LICENSE).

| Recruiter signal | Where to look |
| --- | --- |
| **Regression** | 6 regressors (baseline, Linear, Ridge, k-NN, Random Forest, tuned Gradient Boosting) – `ml/train.py` |
| **Feature engineering** | 7 engineered features: rooms/household, bedroom ratio, occupancy, log-population, haversine distance to 5 metros – `ml/features.py` |
| **Model evaluation** | Hold-out test set, 5-fold CV, MAE / RMSE / R² / MAPE / ±10 % & ±20 % accuracy, permutation importance, residual & segment analysis |
| **Matplotlib** | 10 custom-styled charts |
| **Engineering** | Trees exported from scikit-learn to JSON → pure-TypeScript inference with **0.0000 % deviation** (`scripts/verify-model.mjs`) |

## Results (20 % hold-out test set, 3,915 districts)

| Model | R² | MAE | RMSE | CV R² (5-fold) |
| --- | --- | --- | --- | --- |
| **Gradient Boosting (tuned)** | **0.829** | **$25,863** | **$41,217** | 0.826 ± 0.005 |
| Random Forest | 0.815 | $27,081 | $42,918 | 0.809 ± 0.009 |
| k-NN (k=10) | 0.742 | $33,878 | $50,641 | 0.740 ± 0.012 |
| Ridge / Linear Regression | 0.669 | $39,501 | $57,334 | 0.631 ± 0.040 |
| Baseline (median) | −0.038 | $78,009 | $101,540 | −0.035 |

80 % of predictions land within ±20 % of the true value. Prices are **1990 dollars** (the dataset is from the 1990 census).

## Screenshots

| | |
| --- | --- |
| ![Hero](docs/screenshots/01-home-hero.jpg.jpeg) | ![Predictor](docs/screenshots/02-predictor.jpg.jpeg) |
| ![Model Lab](docs/screenshots/04-model-lab.jpg.jpeg) | ![Data Explorer](docs/screenshots/06-data-explorer.jpg.jpeg) |

Full-page captures are in `docs/screenshots/`.

## Project structure

```
ml/                     Python ML pipeline
  features.py           feature engineering (single source of truth)
  train.py              clean → engineer → benchmark → tune → evaluate → export
  charts.py             Matplotlib chart factory (same palette as the UI)
  predict.py            CLI scoring with the saved joblib model
  data/housing.csv      public California Housing dataset
  artifacts/            joblib model + sample test predictions
src/                    Next.js web app
  lib/features.ts       TypeScript twin of features.py
  lib/model.ts          gradient-boosting inference from exported trees
  app/api/predict       scoring endpoint (+ optional save to PostgreSQL)
  app/                  Home (predictor), /model (Model Lab), /data (Data Explorer)
  data/                 report.json + model.json exported by train.py
```

## Run it

### 1 · Train the model (Python)
```bash
pip install -r ml/requirements.txt
python ml/train.py          # ~2 min; regenerates charts, report.json and model.json
python ml/predict.py --income 6.4 --lat 37.77 --lon -122.43 --ocean "NEAR BAY"
```

### 2 · Run the web app (Node 20+, PostgreSQL)
```bash
cp .env.example .env        # set DATABASE_URL
npm install
npx drizzle-kit push        # creates the `predictions` table (also auto-created on first save)
npm run build && npm start  # or: npm run dev
node scripts/verify-model.mjs   # optional: proves TS inference == scikit-learn
```

## Methodology notes
* **Censored target** – values capped at $500,001 are removed so the model isn't taught a fake ceiling.
* **Log target** – prices are right-skewed; models train on `log(price)` and predict `exp(·)`.
* **No leakage** – train/test split happens *before* any imputation statistic is computed.
* **Uncertainty** – the 80 % prediction interval is built from test-set log-residual quantiles.
* **Explanations** – each estimate shows how far every factor group moves the price versus a typical district.

---
© 2026 Kalash Gite. All rights reserved.
