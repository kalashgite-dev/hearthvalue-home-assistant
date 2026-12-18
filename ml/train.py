"""CLI scoring with the saved joblib model.

Copyright (c) 2026 Kalash Gite. All rights reserved.
"""

import argparse
import json
from pathlib import Path

import click
from joblib import load
from numpy import exp

from .features import build_features

MODEL_PATH = Path(__file__).parent / "artifacts" / "model.joblib"


@click.command()
@click.option("--income", type=float, required=True, help="Median income (tens of thousands)")
@click.option("--lat", type=float, required=True, help="Latitude")
@click.option("--lon", type=float, required=True, help="Longitude")
@click.option("--age", type=float, default=35, help="House age")
@click.option("--rooms", type=float, default=5.0, help="Rooms per household")
@click.option("--bedrooms", type=float, default=1.0, help="Bedrooms per household")
@click.option("--occupancy", type=float, default=2.5, help="People per household")
@click.option("--population", type=int, default=1500, help="Block population")
@click.option("--ocean", type=str, default="INLAND", help="Ocean proximity")
def main(income, lat, lon, age, rooms, bedrooms, occupancy, population, ocean):
    model = load(MODEL_PATH)
    x = build_features.__wrapped__(
        type("Row", (), {
            "longitude": lon, "latitude": lat, "house_age": age,
            "median_income": income, "total_rooms": rooms,
            "total_bedrooms": bedrooms, "population": population,
            "households": population / occupancy,
            "ocean_proximity": ocean,
        })()
    )
    pred = exp(model.predict(x.reshape(1, -1))[0])
    print(f"Predicted: ${pred:,.0f}")


if __name__ == "__main__":
    main()
"""