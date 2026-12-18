import type { OceanProximity } from "./features";

export interface CityPreset {
  name: string; latitude: number; longitude: number; oceanProximity: OceanProximity;
  medianIncome: number; houseAge: number; avgRooms: number; avgBedrooms: number;
  avgOccupancy: number; population: number;
}

export const CITIES: CityPreset[] = [
  { name: "San Francisco", latitude: 37.77, longitude: -122.43, oceanProximity: "NEAR BAY", medianIncome: 6.4, houseAge: 42, avgRooms: 5.2, avgBedrooms: 1.02, avgOccupancy: 2.4, population: 1400 },
  { name: "Los Angeles", latitude: 34.05, longitude: -118.35, oceanProximity: "<1H OCEAN", medianIncome: 4.2, houseAge: 36, avgRooms: 4.8, avgBedrooms: 1.04, avgOccupancy: 3.1, population: 1900 },
  { name: "San Diego", latitude: 32.75, longitude: -117.16, oceanProximity: "NEAR OCEAN", medianIncome: 4.6, houseAge: 33, avgRooms: 5.3, avgBedrooms: 1.05, avgOccupancy: 2.9, population: 1700 },
  { name: "San Jose", latitude: 37.34, longitude: -121.89, oceanProximity: "<1H OCEAN", medianIncome: 6.1, houseAge: 28, avgRooms: 5.9, avgBedrooms: 1.04, avgOccupancy: 3.3, population: 2100 },
  { name: "Santa Barbara", latitude: 34.42, longitude: -119.7, oceanProximity: "NEAR OCEAN", medianIncome: 5.2, houseAge: 38, avgRooms: 5.6, avgBedrooms: 1.04, avgOccupancy: 2.6, population: 1300 },
  { name: "Sacramento", latitude: 38.58, longitude: -121.49, oceanProximity: "INLAND", medianIncome: 3.6, houseAge: 34, avgRooms: 5.4, avgBedrooms: 1.06, avgOccupancy: 2.8, population: 1500 },
  { name: "Fresno", latitude: 36.74, longitude: -119.79, oceanProximity: "INLAND", medianIncome: 2.8, houseAge: 27, avgRooms: 5.1, avgBedrooms: 1.08, avgOccupancy: 3.2, population: 1600 },
  { name: "Palm Springs", latitude: 33.83, longitude: -116.55, oceanProximity: "INLAND", medianIncome: 3.1, houseAge: 24, avgRooms: 5.0, avgBedrooms: 1.07, avgOccupancy: 2.5, population: 1100 },
];

export const DEFAULT_CITY = CITIES[0];
