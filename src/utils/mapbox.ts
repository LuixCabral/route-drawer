import { GeocodingFeature, MapStyleKey, SportType, Waypoint } from '../types';

export const MAPBOX_STYLES: Record<MapStyleKey, { label: string; url: string }> = {
  streets: {
    label: 'Ruas',
    url: 'mapbox://styles/mapbox/streets-v12',
  },
  outdoors: {
    label: 'Outdoors',
    url: 'mapbox://styles/mapbox/outdoors-v12',
  },
  satellite: {
    label: 'Satélite',
    url: 'mapbox://styles/mapbox/satellite-streets-v12',
  },
};

export async function searchLocations(
  query: string,
  token: string,
  signal?: AbortSignal
): Promise<GeocodingFeature[]> {
  if (!query.trim() || !token) return [];

  const encoded = encodeURIComponent(query.trim());
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encoded}.json?access_token=${encodeURIComponent(
    token
  )}&language=pt&limit=5`;

  const response = await fetch(url, { signal });
  if (!response.ok) return [];

  const data = (await response.json()) as { features?: GeocodingFeature[] };
  return data.features ?? [];
}

/**
 * Fetches snapped road geometry between waypoints using Mapbox Directions API.
 * Chunks requests if > 25 waypoints. Falls back gracefully to straight lines.
 */
export async function fetchSnappedRoute(
  waypoints: Waypoint[],
  sport: SportType,
  token: string,
  signal?: AbortSignal
): Promise<[number, number][]> {
  if (waypoints.length < 2) {
    return waypoints.map((w) => [w.lng, w.lat]);
  }

  const profile = sport === 'ride' ? 'cycling' : 'walking';
  const maxPerRequest = 25;
  const combined: [number, number][] = [];

  for (let startIdx = 0; startIdx < waypoints.length - 1; startIdx += maxPerRequest - 1) {
    const chunk = waypoints.slice(startIdx, startIdx + maxPerRequest);
    const coordsParam = chunk.map((w) => `${w.lng.toFixed(6)},${w.lat.toFixed(6)}`).join(';');
    const url = `https://api.mapbox.com/directions/v5/mapbox/${profile}/${coordsParam}?geometries=geojson&overview=full&access_token=${encodeURIComponent(
      token
    )}`;

    try {
      const response = await fetch(url, { signal });
      if (!response.ok) {
        throw new Error(`Directions error: ${response.status}`);
      }
      const data = (await response.json()) as {
        routes?: { geometry?: { coordinates?: [number, number][] } }[];
      };
      const coords = data.routes?.[0]?.geometry?.coordinates;
      if (coords && coords.length > 0) {
        if (combined.length > 0) {
          combined.push(...coords.slice(1));
        } else {
          combined.push(...coords);
        }
      } else {
        const fallback = chunk.map((w) => [w.lng, w.lat] as [number, number]);
        combined.push(...(combined.length > 0 ? fallback.slice(1) : fallback));
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      const fallback = chunk.map((w) => [w.lng, w.lat] as [number, number]);
      combined.push(...(combined.length > 0 ? fallback.slice(1) : fallback));
    }
  }

  return combined;
}
