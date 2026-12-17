export type SportType = 'run' | 'ride' | 'walk' | 'trail';

export type RoutingMode = 'manual' | 'snap';

export type MapStyleKey = 'streets' | 'outdoors' | 'satellite';

export interface Waypoint {
  id: string;
  lng: number;
  lat: number;
}

export interface ElevationPoint {
  distanceKm: number;
  elevationM: number;
  lng: number;
  lat: number;
}

export interface RouteMetrics {
  distanceKm: number;
  durationSeconds: number;
  paceSecPerKm: number;
  speedKmh: number;
  elevationGainM: number;
  elevationLossM: number;
  minElevationM: number | null;
  maxElevationM: number | null;
  avgGradePercent: number;
}

export interface GeocodingFeature {
  id: string;
  place_name: string;
  text: string;
  center: [number, number];
}
