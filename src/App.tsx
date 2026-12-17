import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ElevationPoint,
  GeocodingFeature,
  RouteMetrics,
  RoutingMode,
  SportType,
  Waypoint,
} from './types';
import { totalDistanceKm } from './utils/geo';
import { computeElevationStats, fetchElevationProfile } from './utils/elevation';
import { generateRouteReportPng } from './utils/exportPng';
import { TopNav } from './components/TopNav';
import { MapCanvas, MapCanvasHandle } from './components/MapCanvas';
import { RouteSidebar } from './components/RouteSidebar';
import { TokenModal } from './components/TokenModal';
import { ExportPreviewModal } from './components/ExportPreviewModal';

const STORAGE_TOKEN_KEY = 'route_drawer_mapbox_token';

const DEFAULT_PACE_BY_SPORT: Record<SportType, number> = {
  run: 300, // 5:00 /km
  trail: 390, // 6:30 /km
  walk: 600, // 10:00 /km
  ride: 150, // 2:30 /km (24 km/h)
};

function loadInitialToken(): string {
  const envToken = (import.meta.env.VITE_MAPBOX_TOKEN as string | undefined)?.trim();
  if (envToken) return envToken;
  return localStorage.getItem(STORAGE_TOKEN_KEY) ?? '';
}

export function App() {
  const mapRef = useRef<MapCanvasHandle | null>(null);

  const [token, setToken] = useState<string>(loadInitialToken);
  const [tokenModalOpen, setTokenModalOpen] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const [routeName, setRouteName] = useState<string>('Meu Percurso de Treino');
  const [locationLabel, setLocationLabel] = useState<string>('Teresina, Piauí, Brasil');
  const [sport, setSport] = useState<SportType>('run');
  const [routingMode] = useState<RoutingMode>('manual');
  const [paceSecPerKm, setPaceSecPerKm] = useState<number>(DEFAULT_PACE_BY_SPORT.run);

  const [waypoints, setWaypoints] = useState<Waypoint[]>([]);
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [elevationProfile, setElevationProfile] = useState<ElevationPoint[]>([]);
  const [elevationLoading, setElevationLoading] = useState<boolean>(false);
  const [hoveredElevPoint, setHoveredElevPoint] = useState<ElevationPoint | null>(null);

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportPreviewUrl, setExportPreviewUrl] = useState<string | null>(null);

  // Compute route geometry (manual point-to-point)
  useEffect(() => {
    setRouteCoords(waypoints.map((w) => [w.lng, w.lat]));
  }, [waypoints]);

  // Fetch elevation profile whenever routeCoords changes (debounced)
  useEffect(() => {
    if (routeCoords.length < 2) {
      setElevationProfile([]);
      setElevationLoading(false);
      return;
    }

    const controller = new AbortController();
    setElevationLoading(true);

    const timer = setTimeout(() => {
      fetchElevationProfile(routeCoords, controller.signal)
        .then((pts) => {
          setElevationProfile(pts);
          setElevationLoading(false);
        })
        .catch((err) => {
          if ((err as Error).name !== 'AbortError') {
            setElevationLoading(false);
          }
        });
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [routeCoords]);

  const metrics: RouteMetrics = useMemo(() => {
    const distanceKm = totalDistanceKm(routeCoords);
    const durationSeconds = distanceKm * paceSecPerKm;
    const speedKmh = paceSecPerKm > 0 ? 3600 / paceSecPerKm : 0;
    const elevStats = computeElevationStats(elevationProfile);

    return {
      distanceKm,
      durationSeconds,
      paceSecPerKm,
      speedKmh,
      ...elevStats,
    };
  }, [routeCoords, paceSecPerKm, elevationProfile]);

  const handleSaveToken = (newToken: string) => {
    setToken(newToken);
    if (newToken) {
      localStorage.setItem(STORAGE_TOKEN_KEY, newToken);
    } else {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
    }
  };

  const handleAddWaypoint = useCallback((lng: number, lat: number) => {
    setWaypoints((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, lng, lat },
    ]);
  }, []);

  const handleMoveWaypoint = useCallback((id: string, lng: number, lat: number) => {
    setWaypoints((prev) =>
      prev.map((wp) => (wp.id === id ? { ...wp, lng, lat } : wp))
    );
  }, []);

  const handleRemoveWaypoint = useCallback((id: string) => {
    setWaypoints((prev) => prev.filter((wp) => wp.id !== id));
  }, []);

  const handleSportChange = (nextSport: SportType) => {
    setSport(nextSport);
    setPaceSecPerKm(DEFAULT_PACE_BY_SPORT[nextSport]);
  };

  const handleUndo = () => {
    setWaypoints((prev) => prev.slice(0, -1));
  };

  const handleCloseLoop = () => {
    setWaypoints((prev) => {
      if (prev.length < 2) return prev;
      const first = prev[0];
      return [
        ...prev,
        {
          id: `${Date.now()}-loop`,
          lng: first.lng,
          lat: first.lat,
        },
      ];
    });
  };

  const handleReverse = () => {
    setWaypoints((prev) => [...prev].reverse());
  };

  const handleClear = () => {
    setWaypoints([]);
    setRouteCoords([]);
    setElevationProfile([]);
    setHoveredElevPoint(null);
  };

  const handleSelectLocation = (feature: GeocodingFeature) => {
    setLocationLabel(feature.place_name);
    if (routeName === 'Meu Percurso de Treino' || routeName.startsWith('Treino em ')) {
      setRouteName(`Treino em ${feature.text}`);
    }
    mapRef.current?.flyTo(feature.center[0], feature.center[1], 14);
  };

  const handleExportPng = async () => {
    if (routeCoords.length < 2) return;
    setIsExporting(true);
    try {
      const mapDataUrl = (await mapRef.current?.captureSnapshot()) ?? '';
      const pngUrl = await generateRouteReportPng({
        mapDataUrl,
        routeName,
        locationLabel,
        sport,
        metrics,
        elevationProfile,
      });
      setExportPreviewUrl(pngUrl);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-white overflow-hidden">
      <TopNav
        hasToken={Boolean(token)}
        showTokenButton={!import.meta.env.VITE_MAPBOX_TOKEN?.trim()}
        onOpenTokenModal={() => setTokenModalOpen(true)}
        canExport={waypoints.length >= 2}
        isExporting={isExporting}
        onExportPng={handleExportPng}
      />

      <main className="relative flex-1 flex overflow-hidden">
        <MapCanvas
          ref={mapRef}
          token={token}
          waypoints={waypoints}
          routeCoords={routeCoords}
          sport={sport}
          routingMode={routingMode}
          hoveredElevationPoint={hoveredElevPoint}
          sidebarOpen={sidebarOpen}
          onAddWaypoint={handleAddWaypoint}
          onMoveWaypoint={handleMoveWaypoint}
          onRemoveWaypoint={handleRemoveWaypoint}
          onSportChange={handleSportChange}
          onRoutingModeChange={() => {}}
          onUndo={handleUndo}
          onCloseLoop={handleCloseLoop}
          onReverse={handleReverse}
          onClear={handleClear}
          onOpenTokenModal={() => setTokenModalOpen(true)}
        />

        <RouteSidebar
          isOpen={sidebarOpen}
          onToggleOpen={() => setSidebarOpen((v) => !v)}
          token={token}
          routeName={routeName}
          onRouteNameChange={setRouteName}
          locationLabel={locationLabel}
          onSelectLocation={handleSelectLocation}
          sport={sport}
          metrics={metrics}
          paceSecPerKm={paceSecPerKm}
          onPaceChange={setPaceSecPerKm}
          elevationProfile={elevationProfile}
          elevationLoading={elevationLoading}
          onHoverElevationPoint={setHoveredElevPoint}
          waypointCount={waypoints.length}
          isExporting={isExporting}
          onExportPng={handleExportPng}
        />
      </main>

      <TokenModal
        isOpen={tokenModalOpen}
        currentToken={token}
        onClose={() => setTokenModalOpen(false)}
        onSave={handleSaveToken}
      />

      <ExportPreviewModal
        dataUrl={exportPreviewUrl}
        routeName={routeName}
        onClose={() => setExportPreviewUrl(null)}
      />
    </div>
  );
}

export default App;
