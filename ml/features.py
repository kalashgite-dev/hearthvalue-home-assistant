"""Feature engineering for the California Housing dataset.

Copyright (c) 2026 Kalash Gite. All rights reserved.
"""

import numpy as np

METROS = np.array([
    [37.7749, -122.4194],   # San Francisco
    [34.0522, -118.2437],   # Los Angeles
    [32.7157, -117.1611],   # San Diego
    [37.3382, -121.8863],   # San Jose
    [38.5816, -121.4944],   # Sacramento
])

OCEAN_CATEGORIES = ["<1H OCEAN", "INLAND", "ISLAND", "NEAR BAY", "NEAR OCEAN"]


def haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0088
    phi1, phi2 = np.radians(lat1), np.radians(lat2)
    dphi = phi2 - phi1
    dlambda = np.radians(lon2) - np.radians(lon1)
    a = np.sin(dphi / 2) ** 2 + np.cos(phi1) * np.cos(phi2) * np.sin(dlambda / 2) ** 2
    return 2 * r * np.arcsin(np.sqrt(a))


def build_features(df):
    """Return a feature matrix. Order matches FEATURES in ml/train.py."""
    d = np.array([haversine_km(df.latitude, df.longitude, m[0], m[1]) for m in METROS]).T
    one_hot = np.zeros((len(df), len(OCEAN_CATEGORIES)))
    for i, cat in enumerate(OCEAN_CATEGORIES):
        one_hot[:, i] = (df.ocean_proximity == cat).astype(float)

    return np.column_stack([
        df.longitude,
        df.latitude,
        df.house_age,
        df.median_income,
        df.total_rooms / df.households,                  # rooms_per_household
        df.total_bedrooms / df.total_rooms,              # bedroom_ratio
        df.population / df.households,                   # population_per_household
        np.log1p(df.population),                         # log_population
        np.min(d, axis=1),                               # dist_nearest_metro_km
        d[:, 0],                                         # dist_sf_km
        d[:, 1],                                         # dist_la_km
        *one_hot.T,
    ])


FEATURES = [
    "longitude", "latitude", "house_age", "median_income",
    "rooms_per_household", "bedroom_ratio", "population_per_household",
    "log_population", "dist_nearest_metro_km", "dist_sf_km", "dist_la_km",
    "oceanocean_1H_OCEAN", "ocean_inland", "ocean_island",
    "ocean_near_bay", "ocean_near_ocean",
]
