const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(
  [lng1, lat1]: [number, number],
  [lng2, lat2]: [number, number]
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function totalDistanceKm(coords: [number, number][]): number {
  if (coords.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += haversineDistanceKm(coords[i - 1], coords[i]);
  }
  return total;
}

/**
 * Samples evenly spaced points along a polyline so elevation queries
 * have good resolution even on long straight manual segments.
 */
export function sampleRouteCoords(
  coords: [number, number][],
  maxSamples = 80
): { coord: [number, number]; distanceKm: number }[] {
  if (coords.length === 0) return [];
  if (coords.length === 1) return [{ coord: coords[0], distanceKm: 0 }];

  const total = totalDistanceKm(coords);
  if (total === 0) return [{ coord: coords[0], distanceKm: 0 }];

  const targetCount = Math.min(maxSamples, Math.max(12, Math.ceil(total * 10)));
  const step = total / (targetCount - 1);

  const samples: { coord: [number, number]; distanceKm: number }[] = [
    { coord: coords[0], distanceKm: 0 },
  ];

  let accumulated = 0;
  let nextTarget = step;

  for (let i = 1; i < coords.length; i++) {
    const start = coords[i - 1];
    const end = coords[i];
    const segDist = haversineDistanceKm(start, end);

    if (segDist === 0) continue;

    while (accumulated + segDist >= nextTarget && samples.length < targetCount - 1) {
      const ratio = (nextTarget - accumulated) / segDist;
      const lng = start[0] + (end[0] - start[0]) * ratio;
      const lat = start[1] + (end[1] - start[1]) * ratio;
      samples.push({ coord: [lng, lat], distanceKm: nextTarget });
      nextTarget += step;
    }

    accumulated += segDist;
  }

  samples.push({ coord: coords[coords.length - 1], distanceKm: total });
  return samples;
}

export function formatPace(paceSecPerKm: number): string {
  const safe = Math.max(60, Math.round(paceSecPerKm));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '00:00';
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;

  if (hours > 0) {
    return `${hours}h ${mins.toString().padStart(2, '0')}m ${secs
      .toString()
      .padStart(2, '0')}s`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatDistance(distanceKm: number): string {
  return distanceKm.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
