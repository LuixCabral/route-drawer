import { ElevationPoint } from '../types';
import { sampleRouteCoords } from './geo';

/**
 * Fetches elevation profile from Open-Meteo Elevation API (free, CORS-enabled, no API key).
 * Supports up to 100 coordinates per request.
 */
export async function fetchElevationProfile(
  routeCoords: [number, number][],
  signal?: AbortSignal
): Promise<ElevationPoint[]> {
  if (routeCoords.length < 2) return [];

  const sampled = sampleRouteCoords(routeCoords, 75);
  const latitudes = sampled.map((s) => s.coord[1].toFixed(6)).join(',');
  const longitudes = sampled.map((s) => s.coord[0].toFixed(6)).join(',');

  const url = `https://api.open-meteo.com/v1/elevation?latitude=${latitudes}&longitude=${longitudes}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Erro ao consultar altimetria (${response.status})`);
  }

  const data = (await response.json()) as { elevation?: number[] };
  if (!Array.isArray(data.elevation) || data.elevation.length === 0) {
    return [];
  }

  return sampled.map((sample, idx) => ({
    distanceKm: sample.distanceKm,
    elevationM: Math.round(data.elevation![idx] ?? 0),
    lng: sample.coord[0],
    lat: sample.coord[1],
  }));
}

export function computeElevationStats(points: ElevationPoint[]) {
  if (points.length === 0) {
    return {
      elevationGainM: 0,
      elevationLossM: 0,
      minElevationM: null as number | null,
      maxElevationM: null as number | null,
      avgGradePercent: 0,
    };
  }

  let gain = 0;
  let loss = 0;
  let min = points[0].elevationM;
  let max = points[0].elevationM;

  // Apply a light 1m threshold to filter minor DEM noise
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1].elevationM;
    const curr = points[i].elevationM;
    if (curr < min) min = curr;
    if (curr > max) max = curr;

    const diff = curr - prev;
    if (diff >= 1) gain += diff;
    else if (diff <= -1) loss += Math.abs(diff);
  }

  const totalDistMeters = (points[points.length - 1].distanceKm || 0) * 1000;
  const avgGradePercent =
    totalDistMeters > 0 ? Number(((gain / totalDistMeters) * 100).toFixed(1)) : 0;

  return {
    elevationGainM: Math.round(gain),
    elevationLossM: Math.round(loss),
    minElevationM: Math.round(min),
    maxElevationM: Math.round(max),
    avgGradePercent,
  };
}
