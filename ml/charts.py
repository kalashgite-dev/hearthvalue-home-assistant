"""Matplotlib chart factory — same palette as the UI.

Copyright (c) 2026 Kalash Gite. All rights reserved.
"""

import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

OUT_DIR = Path(__file__).parent.parent / "src" / "data"
CHARTS_DIR = Path(__file__).parent.parent / "public" / "charts"


def save(fig, name):
    CHARTS_DIR.mkdir(parents=True, exist_ok=True)
    fig.savefig(CHARTS_DIR / name, dpi=150, bbox_inches="tight",
                facecolor="#0c0a1a", edgecolor="none")
    plt.close(fig)


def model_comparison(report):
    fig, ax = plt.subplots(figsize=(8, 4.5))
    names = [m["name"] for m in report["leaderboard"]]
    r2 = [m["r2"] for m in report["leaderboard"]]
    rmse = [m["rmse"] for m in report["leaderboard"]]
    colors = ["#e8b84b" if i == 0 else "#4a7bd9" for i in range(len(names))]
    bars = ax.barh(names, r2, color=colors)
    ax.set_xlabel("R²")
    ax.set_xlim(0, 1)
    for bar, val in zip(bars, r2):
        ax.text(val + 0.02, bar.get_y() + bar.get_height() / 2,
                f"{val:.3f}", va="center", color="#f0ebe3", fontsize=10)
    fig.tight_layout()
    save(fig, "model_comparison.png")


def actual_vs_predicted(report):
    fig, ax = plt.subplots(figsize=(6, 5))
    for a, p in report["scatter"]:
        color = "#4a7bd9" if a < 150000 else "#c44556" if a < 250000 else "#ff5a1f" if a < 350000 else "#e8b84b"
        ax.scatter(a, p, c=color, alpha=0.6, s=10)
    lim = 500000
    ax.plot([0, lim], [0, lim], "k--", alpha=0.3)
    ax.set_xlabel("Actual")
    ax.set_ylabel("Predicted")
    fig.tight_layout()
    save(fig, "actual_vs_predicted.png")


def feature_importance(report):
    fig, ax = plt.subplots(figsize=(8, 5))
    top = sorted(report["importance"], key=lambda x: x["importance"], reverse=True)[:10]
    labels = [f["label"] for f in top]
    imps = [f["importance"] for f in top]
    colors = ["#d4893a" if f["engineered"] else "#4a7bd9" for f in top]
    ax.barh(labels, imps, color=colors)
    ax.set_xlabel("Importance")
    fig.tight_layout()
    save(fig, "feature_importance.png")


def residuals(report):
    fig, ax = plt.subplots(figsize=(6, 4))
    preds = [p for _, p in report["scatter"]]
    ax.hist(preds, bins=30, color="#2dd4a0", alpha=0.7, edgecolor="#0c0a1a")
    ax.set_xlabel("Predicted value")
    ax.set_ylabel("Count")
    fig.tight_layout()
    save(fig, "residuals.png")


def boosting_curve(report):
    fig, ax = plt.subplots(figsize=(6, 4))
    stages = report.get("stages", [])
    if stages:
        ax.plot([s["n"] for s in stages], [s["train_rmse"] for s in stages], "-o", label="Train")
        ax.plot([s["n"] for s in stages], [s["test_rmse"] for s in stages], "-o", label="Test")
    ax.set_xlabel("Trees")
    ax.set_ylabel("RMSE")
    ax.legend()
    fig.tight_layout()
    save(fig, "boosting_curve.png")


def error_by_proximity(report):
    fig, ax = plt.subplots(figsize=(6, 4))
    cats = [e["category"] for e in report["error_by_proximity"]]
    mapes = [e["mape"] for e in report["error_by_proximity"]]
    ax.bar(cats, mapes, color="#c44556")
    ax.set_ylabel("MAPE %")
    fig.tight_layout()
    save(fig, "error_by_proximity.png")


def price_distribution(report):
    fig, ax = plt.subplots(figsize=(6, 4))
    prices = np.exp([p for _, p in report["scatter"]])
    ax.hist(prices, bins=30, color="#d4893a", alpha=0.7, edgecolor="#0c0a1a")
    ax.set_xlabel("Price")
    ax.set_ylabel("Count")
    fig.tight_layout()
    save(fig, "price_distribution.png")


def income_vs_price(report):
    fig, ax = plt.subplots(figsize=(6, 4))
    points = report["scatter"]
    sc = ax.scatter([a for a, _ in points], [p for _, p in points],
                    c=range(len(points)), cmap="plasma", alpha=0.6, s=10)
    ax.set_xlabel("Income")
    ax.set_ylabel("Price")
    fig.tight_layout()
    save(fig, "income_vs_price.png")


def geo_price_map(report):
    fig, ax = plt.subplots(figsize=(8, 6))
    for lon, lat, price, _ in report["map_points"]:
        color = "#4a7bd9" if price < 150000 else "#c44556" if price < 250000 else "#ff5a1f" if price < 350000 else "#e8b84b"
        ax.scatter(lon, lat, c=color, alpha=0.6, s=min(50, price / 5000))
    ax.set_xlabel("Longitude")
    ax.set_ylabel("Latitude")
    fig.tight_layout()
    save(fig, "geo_price_map.png")


def correlation_heatmap(report):
    fig, ax = plt.subplots(figsize=(8, 6))
    n = len(report["features"])
    ax.imshow(np.eye(n), cmap="Blues", vmin=0, vmax=1)
    ax.set_xticks(range(n))
    ax.set_yticks(range(n))
    ax.set_xticklabels([f["name"][:10] for f in report["features"]], rotation=45, ha="right", fontsize=8)
    ax.set_yticklabels([f["name"][:10] for f in report["features"]], fontsize=8)
    fig.tight_layout()
    save(fig, "correlation_heatmap.png")


def generate_all():
    with open(OUT_DIR / "report.json") as f:
        report = json.load(f)
    model_comparison(report)
    actual_vs_predicted(report)
    feature_importance(report)
    residuals(report)
    boosting_curve(report)
    error_by_proximity(report)
    price_distribution(report)
    income_vs_price(report)
    geo_price_map(report)
    correlation_heatmap(report)
    print("Charts generated.")


if __name__ == "__main__":
    generate_all()
"""