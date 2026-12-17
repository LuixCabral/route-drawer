import { useMemo, useState } from 'react';
import { ElevationPoint } from '../types';
import { formatDistance } from '../utils/geo';

interface ElevationChartProps {
  points: ElevationPoint[];
  loading: boolean;
  onHoverPoint?: (point: ElevationPoint | null) => void;
}

export function ElevationChart({
  points,
  loading,
  onHoverPoint,
}: ElevationChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const chartData = useMemo(() => {
    if (points.length < 2) return null;
    const width = 320;
    const height = 104;
    const padTop = 10;
    const padBottom = 18;
    const plotH = height - padTop - padBottom;

    const elevs = points.map((p) => p.elevationM);
    const minE = Math.min(...elevs);
    const maxE = Math.max(...elevs);
    const range = Math.max(10, maxE - minE);
    const maxDist = points[points.length - 1].distanceKm || 1;

    const coords = points.map((p) => ({
      x: (p.distanceKm / maxDist) * width,
      y: padTop + plotH - ((p.elevationM - minE) / range) * plotH,
      point: p,
    }));

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(' ');

    const areaPath = `${linePath} L${width},${padTop + plotH} L0,${padTop + plotH} Z`;

    return { width, height, padTop, plotH, minE, maxE, maxDist, coords, linePath, areaPath };
  }, [points]);

  if (loading && points.length === 0) {
    return (
      <div className="h-[112px] rounded-xl bg-neutral-50 border border-neutral-200/80 flex items-center justify-center text-xs text-neutral-500">
        Calculando perfil de altimetria...
      </div>
    );
  }

  if (!chartData) {
    return (
      <div className="h-[104px] rounded-xl bg-neutral-50 border border-dashed border-neutral-200 flex flex-col items-center justify-center text-center px-4">
        <p className="text-xs font-medium text-neutral-500">
          Clique no mapa para traçar seu percurso
        </p>
        <p className="text-[11px] text-neutral-400 mt-0.5">
          A altimetria aparece automaticamente a partir de 2 pontos
        </p>
      </div>
    );
  }

  const activePoint = hoverIdx !== null ? chartData.coords[hoverIdx] : null;

  const updateHoverFromClientX = (clientX: number, svgEl: SVGSVGElement) => {
    const rect = svgEl.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * chartData.width;
    let nearest = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < chartData.coords.length; i++) {
      const diff = Math.abs(chartData.coords[i].x - relX);
      if (diff < bestDiff) {
        bestDiff = diff;
        nearest = i;
      }
    }
    setHoverIdx(nearest);
    onHoverPoint?.(chartData.coords[nearest].point);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    updateHoverFromClientX(e.clientX, e.currentTarget);
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length > 0) {
      updateHoverFromClientX(e.touches[0].clientX, e.currentTarget);
    }
  };

  const handleMouseLeave = () => {
    setHoverIdx(null);
    onHoverPoint?.(null);
  };

  return (
    <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-2.5">
      <div className="flex items-center justify-between text-[11px] mb-1.5">
        <span className="font-semibold text-neutral-600 uppercase tracking-wide">
          Altimetria
        </span>
        {activePoint ? (
          <span className="font-semibold text-[#FC4C02]">
            {formatDistance(activePoint.point.distanceKm)} km · {activePoint.point.elevationM} m
          </span>
        ) : (
          <span className="text-neutral-500">
            {chartData.minE} m – {chartData.maxE} m
            {loading ? ' · atualizando...' : ''}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chartData.width} ${chartData.height}`}
        className="w-full h-[96px] overflow-visible cursor-crosshair select-none touch-none"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchMove}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseLeave}
      >
        <defs>
          <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FC4C02" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FC4C02" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal subtle guides */}
        <line
          x1="0"
          y1={chartData.padTop}
          x2={chartData.width}
          y2={chartData.padTop}
          stroke="#E5E7EB"
          strokeDasharray="3 3"
        />
        <line
          x1="0"
          y1={chartData.padTop + chartData.plotH / 2}
          x2={chartData.width}
          y2={chartData.padTop + chartData.plotH / 2}
          stroke="#E5E7EB"
          strokeDasharray="3 3"
        />
        <line
          x1="0"
          y1={chartData.padTop + chartData.plotH}
          x2={chartData.width}
          y2={chartData.padTop + chartData.plotH}
          stroke="#E5E7EB"
        />

        {/* Area & Line */}
        <path d={chartData.areaPath} fill="url(#elevGrad)" />
        <path
          d={chartData.linePath}
          fill="none"
          stroke="#FC4C02"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Hover Indicator */}
        {activePoint && (
          <>
            <line
              x1={activePoint.x}
              y1={chartData.padTop}
              x2={activePoint.x}
              y2={chartData.padTop + chartData.plotH}
              stroke="#FC4C02"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="4.2"
              fill="#FC4C02"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </>
        )}

        {/* X Axis labels */}
        <text x="0" y={chartData.height - 2} fontSize="10" fill="#9CA3AF">
          0 km
        </text>
        <text
          x={chartData.width / 2}
          y={chartData.height - 2}
          fontSize="10"
          fill="#9CA3AF"
          textAnchor="middle"
        >
          {formatDistance(chartData.maxDist / 2)} km
        </text>
        <text
          x={chartData.width}
          y={chartData.height - 2}
          fontSize="10"
          fill="#9CA3AF"
          textAnchor="end"
        >
          {formatDistance(chartData.maxDist)} km
        </text>
      </svg>
    </div>
  );
}
