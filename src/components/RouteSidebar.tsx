import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Gauge,
  MapPin,
  Minus,
  Mountain,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { ElevationPoint, GeocodingFeature, RouteMetrics, SportType } from '../types';
import { formatDistance, formatDuration, formatPace } from '../utils/geo';
import { searchLocations } from '../utils/mapbox';
import { ElevationChart } from './ElevationChart';

interface RouteSidebarProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  token: string;
  routeName: string;
  onRouteNameChange: (name: string) => void;
  locationLabel: string;
  onSelectLocation: (feature: GeocodingFeature) => void;
  sport: SportType;
  metrics: RouteMetrics;
  paceSecPerKm: number;
  onPaceChange: (sec: number) => void;
  elevationProfile: ElevationPoint[];
  elevationLoading: boolean;
  onHoverElevationPoint: (point: ElevationPoint | null) => void;
  waypointCount: number;
  isExporting: boolean;
  onExportPng: () => void;
}

const PACE_PRESETS: Record<SportType, number[]> = {
  run: [240, 270, 300, 330, 360], // 4:00, 4:30, 5:00, 5:30, 6:00
  trail: [330, 360, 420, 480], // 5:30, 6:00, 7:00, 8:00
  walk: [540, 600, 660, 720], // 9:00, 10:00, 11:00, 12:00
  ride: [120, 150, 180, 210], // 2:00 (30km/h), 2:30 (24km/h), 3:00 (20km/h), 3:30 (17km/h)
};

export function RouteSidebar({
  isOpen,
  onToggleOpen,
  token,
  routeName,
  onRouteNameChange,
  locationLabel,
  onSelectLocation,
  sport,
  metrics,
  paceSecPerKm,
  onPaceChange,
  elevationProfile,
  elevationLoading,
  onHoverElevationPoint,
  waypointCount,
  isExporting,
  onExportPng,
}: RouteSidebarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingFeature[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!query.trim() || !token) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setSearching(true);
      try {
        const features = await searchLocations(query, token, ctrl.signal);
        setResults(features);
        setDropdownOpen(true);
      } catch {
        // ignore abort
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [query, token]);

  const canExport = waypointCount >= 2;
  const minPace = sport === 'ride' ? 90 : 180;
  const maxPace = sport === 'ride' ? 360 : 900;

  const [mobileExpanded, setMobileExpanded] = useState(false);

  const handleSelectLocationInternal = (feat: GeocodingFeature) => {
    onSelectLocation(feat);
    setQuery(feat.text);
    setDropdownOpen(false);
    setMobileExpanded(false);
  };

  return (
    <>
      {/* Mobile Backdrop when Bottom Sheet is expanded */}
      {mobileExpanded && (
        <div
          onClick={() => setMobileExpanded(false)}
          className="md:hidden fixed inset-0 z-20 bg-neutral-900/35 backdrop-blur-[1px]"
        />
      )}

      {/* Desktop: Floating Left Card | Mobile: Expandable Bottom Sheet */}
      <aside
        className={`
          fixed md:absolute z-20 bg-white border border-neutral-200/80 flex flex-col transition-all duration-250
          left-0 right-0 bottom-0 rounded-t-2xl shadow-[0_-8px_30px_rgba(0,0,0,0.14)]
          ${mobileExpanded ? 'max-h-[82dvh]' : 'max-h-[82px]'}
          md:max-h-none md:top-4 md:left-4 md:bottom-4 md:right-auto md:w-[356px] md:rounded-2xl md:shadow-[0_8px_30px_rgba(0,0,0,0.12)]
          ${isOpen ? 'md:translate-x-0' : 'md:-translate-x-[380px]'}
        `}
      >
        {/* Desktop Collapse Toggle Tab (right edge of card, matching Strava screenshot) */}
        <button
          onClick={onToggleOpen}
          className="hidden md:flex absolute top-1/2 -right-5 -translate-y-1/2 w-5 h-12 bg-white hover:bg-neutral-50 border border-l-0 border-neutral-200 rounded-r-lg shadow-md items-center justify-center text-neutral-600 cursor-pointer"
          title={isOpen ? 'Recolher painel' : 'Expandir painel'}
        >
          {isOpen ? (
            <ChevronLeft className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {/* Mobile Bottom Sheet Handle & Compact Live Metrics Bar */}
        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          className="md:hidden w-full px-4 pt-2 pb-3 flex flex-col items-center gap-2 shrink-0 cursor-pointer text-left"
          aria-expanded={mobileExpanded}
        >
          <span className="w-10 h-1 rounded-full bg-neutral-300" />
          <div className="w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-4">
              <div>
                <span className="block text-[9px] font-bold uppercase tracking-wider text-neutral-400">
                  Distância
                </span>
                <span className="text-base font-extrabold text-[#FC4C02] tabular-nums">
                  {formatDistance(metrics.distanceKm)} km
                </span>
              </div>
              <div className="h-6 w-px bg-neutral-200" />
              <div>
                <span className="block text-[9px] font-bold uppercase tracking-wider text-neutral-400">
                  Tempo
                </span>
                <span className="text-base font-bold text-neutral-900 tabular-nums">
                  {formatDuration(metrics.durationSeconds)}
                </span>
              </div>
              <div className="h-6 w-px bg-neutral-200" />
              <div>
                <span className="block text-[9px] font-bold uppercase tracking-wider text-neutral-400">
                  Pace
                </span>
                <span className="text-sm font-bold text-neutral-800 tabular-nums">
                  {formatPace(paceSecPerKm)}/km
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-neutral-100 text-neutral-700 text-[11px] font-semibold shrink-0">
              <span>{mobileExpanded ? 'Mapa' : 'Detalhes'}</span>
              {mobileExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </div>
          </div>
        </button>

        {/* Scrollable Content (always visible on desktop; visible when expanded on mobile) */}
        <div
          className={`flex-1 overflow-y-auto px-4 pb-4 md:pt-4 space-y-4 ${
            mobileExpanded ? 'block border-t border-neutral-100 pt-3' : 'hidden md:block'
          }`}
        >
          {/* Location Search Bar (Strava pill style) */}
          <div className="relative">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => results.length > 0 && setDropdownOpen(true)}
                placeholder="Buscar localização, bairro ou cidade..."
                className="w-full h-11 pl-10 pr-9 rounded-full bg-white border border-neutral-300 focus:border-[#FC4C02] focus:ring-2 focus:ring-[#FC4C02]/15 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all"
              />
              {query && (
                <button
                  onClick={() => {
                    setQuery('');
                    setResults([]);
                    setDropdownOpen(false);
                  }}
                  className="absolute right-3 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {dropdownOpen && (results.length > 0 || searching) && (
              <div className="absolute top-12 left-0 right-0 bg-white rounded-xl shadow-xl border border-neutral-200 overflow-hidden z-40">
                {searching && (
                  <div className="px-3.5 py-2.5 text-xs text-neutral-500">
                    Buscando localizações...
                  </div>
                )}
                {results.map((feat) => (
                  <button
                    key={feat.id}
                    onClick={() => handleSelectLocationInternal(feat)}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-[#FFF5F0] flex items-start gap-2.5 border-b last:border-b-0 border-neutral-100 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-[#FC4C02] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-neutral-900 truncate">
                        {feat.text}
                      </p>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {feat.place_name}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Route Title */}
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Nome do Percurso
            </label>
            <input
              type="text"
              value={routeName}
              onChange={(e) => onRouteNameChange(e.target.value)}
              placeholder="Ex.: Treino Matinal 10K"
              className="mt-1 w-full text-lg font-extrabold text-neutral-900 bg-transparent border-b border-transparent hover:border-neutral-200 focus:border-[#FC4C02] pb-1 outline-none transition-colors"
            />
            {locationLabel && (
              <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5 truncate">
                <MapPin className="w-3 h-3 text-[#FC4C02] shrink-0" />
                <span className="truncate">{locationLabel}</span>
              </p>
            )}
          </div>

          {/* Primary Metrics Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#FFF5F0] border border-[#FFD4C2] p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
                Distância
              </span>
              <p className="text-2xl font-extrabold text-[#FC4C02] mt-0.5 tabular-nums">
                {formatDistance(metrics.distanceKm)}
                <span className="text-xs font-bold ml-1">km</span>
              </p>
            </div>

            <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Tempo Total
              </span>
              <p className="text-2xl font-extrabold text-neutral-900 mt-0.5 tabular-nums">
                {formatDuration(metrics.durationSeconds)}
              </p>
            </div>

            <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-600" /> Ganho Altim.
              </span>
              <p className="text-lg font-bold text-neutral-900 mt-0.5 tabular-nums">
                +{metrics.elevationGainM} m
              </p>
            </div>

            <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
                <TrendingDown className="w-3 h-3 text-rose-500" /> Perda Altim.
              </span>
              <p className="text-lg font-bold text-neutral-900 mt-0.5 tabular-nums">
                -{metrics.elevationLossM} m
              </p>
            </div>
          </div>

          {/* Desired Pace Control */}
          <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-[#FC4C02]" />
                Pace Desejado
              </span>
              <span className="text-xs font-semibold text-neutral-500 tabular-nums">
                {metrics.speedKmh.toFixed(1).replace('.', ',')} km/h
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => onPaceChange(Math.max(minPace, paceSecPerKm - 5))}
                className="w-8 h-8 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center text-neutral-700 cursor-pointer"
                title="Diminuir 5s/km (mais rápido)"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <div className="text-center">
                <span className="text-2xl font-extrabold text-neutral-900 tabular-nums">
                  {formatPace(paceSecPerKm)}
                </span>
                <span className="text-xs font-semibold text-neutral-500 ml-1">
                  /km
                </span>
              </div>

              <button
                onClick={() => onPaceChange(Math.min(maxPace, paceSecPerKm + 5))}
                className="w-8 h-8 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center text-neutral-700 cursor-pointer"
                title="Aumentar 5s/km (mais leve)"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <input
              type="range"
              min={minPace}
              max={maxPace}
              step={5}
              value={paceSecPerKm}
              onChange={(e) => onPaceChange(Number(e.target.value))}
              className="w-full strava-range"
            />

            <div className="flex items-center gap-1.5 flex-wrap">
              {PACE_PRESETS[sport].map((preset) => (
                <button
                  key={preset}
                  onClick={() => onPaceChange(preset)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    paceSecPerKm === preset
                      ? 'bg-[#FC4C02] text-white'
                      : 'bg-white border border-neutral-200 text-neutral-600 hover:border-[#FC4C02]/50'
                  }`}
                >
                  {formatPace(preset)}
                </button>
              ))}
            </div>
          </div>

          {/* Elevation Profile Chart */}
          <ElevationChart
            points={elevationProfile}
            loading={elevationLoading}
            onHoverPoint={onHoverElevationPoint}
          />

          {/* Quick Elevation Stats Footer */}
          {metrics.minElevationM !== null && metrics.maxElevationM !== null && (
            <div className="flex items-center justify-between text-[11px] text-neutral-500 px-1">
              <span className="flex items-center gap-1">
                <Mountain className="w-3.5 h-3.5 text-neutral-400" />
                Mín {metrics.minElevationM} m · Máx {metrics.maxElevationM} m
              </span>
              <span>Inclinação méd. {metrics.avgGradePercent}%</span>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA (Strava big orange button) */}
        <div
          className={`p-4 border-t border-neutral-100 bg-white md:rounded-b-2xl ${
            mobileExpanded ? 'block' : 'hidden md:block'
          }`}
        >
          <button
            onClick={onExportPng}
            disabled={!canExport || isExporting}
            className="w-full h-11 rounded-full bg-[#FC4C02] hover:bg-[#E34402] disabled:bg-neutral-200 disabled:text-neutral-400 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            <span>
              {isExporting ? 'Gerando Relatório PNG...' : 'Exportar Relatório PNG'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
