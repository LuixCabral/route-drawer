import { ElevationPoint, RouteMetrics, SportType } from '../types';
import { formatDistance, formatDuration, formatPace } from './geo';

const SPORT_LABELS: Record<SportType, string> = {
  run: 'Corrida',
  ride: 'Ciclismo',
  walk: 'Caminhada',
  trail: 'Trail Run',
};

interface ExportCardOptions {
  mapDataUrl: string;
  routeName: string;
  locationLabel: string;
  sport: SportType;
  metrics: RouteMetrics;
  elevationProfile: ElevationPoint[];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateRouteReportPng(
  options: ExportCardOptions
): Promise<string> {
  const { mapDataUrl, routeName, locationLabel, sport, metrics, elevationProfile } =
    options;

  const width = 1600;
  const height = 1140;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível criar o contexto 2D do Canvas.');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Subtle top orange accent bar
  ctx.fillStyle = '#FC4C02';
  ctx.fillRect(0, 0, width, 10);

  // Header section
  const padX = 56;
  ctx.fillStyle = '#FC4C02';
  ctx.font = '800 22px Inter, system-ui, sans-serif';
  ctx.fillText('ROUTE DRAWER', padX, 62);

  // Sport pill badge
  const sportLabel = SPORT_LABELS[sport].toUpperCase();
  ctx.font = '700 15px Inter, system-ui, sans-serif';
  const badgeW = ctx.measureText(sportLabel).width + 32;
  drawRoundedRect(ctx, padX + 188, 39, badgeW, 30, 15);
  ctx.fillStyle = '#FFF1EB';
  ctx.fill();
  ctx.fillStyle = '#FC4C02';
  ctx.fillText(sportLabel, padX + 204, 59);

  // Date right-aligned
  const dateStr = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  ctx.fillStyle = '#6B7280';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  const dateW = ctx.measureText(dateStr).width;
  ctx.fillText(dateStr, width - padX - dateW, 60);

  // Route Title & Location
  ctx.fillStyle = '#111827';
  ctx.font = '800 40px Inter, system-ui, sans-serif';
  ctx.fillText(routeName || 'Percurso de Treino', padX, 118);

  if (locationLabel) {
    ctx.fillStyle = '#6B7280';
    ctx.font = '500 20px Inter, system-ui, sans-serif';
    ctx.fillText(locationLabel, padX, 150);
  }

  // Map Snapshot Frame
  const mapX = padX;
  const mapY = 176;
  const mapW = width - padX * 2;
  const mapH = 540;

  ctx.save();
  drawRoundedRect(ctx, mapX, mapY, mapW, mapH, 22);
  ctx.clip();

  try {
    const mapImg = await loadImage(mapDataUrl);
    // Cover fit
    const imgRatio = mapImg.width / mapImg.height;
    const boxRatio = mapW / mapH;
    let drawW = mapW;
    let drawH = mapH;
    let offsetX = mapX;
    let offsetY = mapY;

    if (imgRatio > boxRatio) {
      drawH = mapH;
      drawW = mapH * imgRatio;
      offsetX = mapX - (drawW - mapW) / 2;
    } else {
      drawW = mapW;
      drawH = mapW / imgRatio;
      offsetY = mapY - (drawH - mapH) / 2;
    }
    ctx.drawImage(mapImg, offsetX, offsetY, drawW, drawH);
  } catch {
    ctx.fillStyle = '#F3F4F6';
    ctx.fillRect(mapX, mapY, mapW, mapH);
    ctx.fillStyle = '#6B7280';
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.fillText('Prévia do mapa indisponível', mapX + 40, mapY + 80);
  }
  ctx.restore();

  // Subtle border around map
  drawRoundedRect(ctx, mapX, mapY, mapW, mapH, 22);
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Metrics Row
  const metricsY = 746;
  const metricCards = [
    {
      label: 'DISTÂNCIA',
      value: `${formatDistance(metrics.distanceKm)} km`,
      accent: true,
    },
    {
      label: 'TEMPO ESTIMADO',
      value: formatDuration(metrics.durationSeconds),
      accent: false,
    },
    {
      label: 'PACE DESEJADO',
      value: `${formatPace(metrics.paceSecPerKm)} /km`,
      accent: false,
    },
    {
      label: 'VELOCIDADE MÉDIA',
      value: `${metrics.speedKmh.toFixed(1).replace('.', ',')} km/h`,
      accent: false,
    },
    {
      label: 'GANHO ALTIMETRIA',
      value: `+${metrics.elevationGainM} m`,
      accent: false,
    },
    {
      label: 'PERDA ALTIMETRIA',
      value: `-${metrics.elevationLossM} m`,
      accent: false,
    },
  ];

  const gap = 18;
  const cardW = (mapW - gap * (metricCards.length - 1)) / metricCards.length;
  const cardH = 112;

  metricCards.forEach((m, idx) => {
    const cx = mapX + idx * (cardW + gap);
    drawRoundedRect(ctx, cx, metricsY, cardW, cardH, 16);
    ctx.fillStyle = m.accent ? '#FFF5F0' : '#F9FAFB';
    ctx.fill();
    ctx.strokeStyle = m.accent ? '#FFD4C2' : '#E5E7EB';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = m.accent ? '#C2410C' : '#6B7280';
    ctx.font = '700 13px Inter, system-ui, sans-serif';
    ctx.fillText(m.label, cx + 18, metricsY + 34);

    ctx.fillStyle = m.accent ? '#FC4C02' : '#111827';
    ctx.font = '800 30px Inter, system-ui, sans-serif';
    ctx.fillText(m.value, cx + 18, metricsY + 80);
  });

  // Elevation Profile Section
  const chartBoxY = 884;
  const chartBoxH = 200;
  drawRoundedRect(ctx, mapX, chartBoxY, mapW, chartBoxH, 18);
  ctx.fillStyle = '#F9FAFB';
  ctx.fill();
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.font = '700 16px Inter, system-ui, sans-serif';
  ctx.fillText('PERFIL DE ALTIMETRIA', mapX + 24, chartBoxY + 32);

  const elevSummary =
    metrics.minElevationM !== null && metrics.maxElevationM !== null
      ? `Mín: ${metrics.minElevationM} m   •   Máx: ${metrics.maxElevationM} m   •   Inclinação média: ${metrics.avgGradePercent}%`
      : 'Sem dados de altimetria disponíveis';
  ctx.fillStyle = '#6B7280';
  ctx.font = '500 15px Inter, system-ui, sans-serif';
  const sumW = ctx.measureText(elevSummary).width;
  ctx.fillText(elevSummary, mapX + mapW - 24 - sumW, chartBoxY + 32);

  // Draw elevation curve
  const plotX = mapX + 64;
  const plotY = chartBoxY + 52;
  const plotW = mapW - 96;
  const plotH = 114;

  if (elevationProfile.length >= 2) {
    const elevs = elevationProfile.map((p) => p.elevationM);
    const minE = Math.min(...elevs);
    const maxE = Math.max(...elevs);
    const rangeE = Math.max(10, maxE - minE);
    const maxDist = elevationProfile[elevationProfile.length - 1].distanceKm || 1;

    // Horizontal gridlines
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 2; i++) {
      const gy = plotY + (plotH / 2) * i;
      ctx.beginPath();
      ctx.moveTo(plotX, gy);
      ctx.lineTo(plotX + plotW, gy);
      ctx.stroke();

      const labelVal = Math.round(maxE - (rangeE / 2) * i);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 12px Inter, system-ui, sans-serif';
      ctx.fillText(`${labelVal}m`, mapX + 18, gy + 4);
    }

    const pts = elevationProfile.map((p) => ({
      x: plotX + (p.distanceKm / maxDist) * plotW,
      y: plotY + plotH - ((p.elevationM - minE) / rangeE) * (plotH - 12) - 4,
    }));

    // Gradient fill
    const grad = ctx.createLinearGradient(0, plotY, 0, plotY + plotH);
    grad.addColorStop(0, 'rgba(252, 76, 2, 0.32)');
    grad.addColorStop(1, 'rgba(252, 76, 2, 0.02)');

    ctx.beginPath();
    ctx.moveTo(pts[0].x, plotY + plotH);
    pts.forEach((pt) => ctx.lineTo(pt.x, pt.y));
    ctx.lineTo(pts[pts.length - 1].x, plotY + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line stroke
    ctx.beginPath();
    pts.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.strokeStyle = '#FC4C02';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // X-axis distance labels
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '500 12px Inter, system-ui, sans-serif';
    ctx.fillText('0 km', plotX, plotY + plotH + 18);
    const midLabel = `${formatDistance(maxDist / 2)} km`;
    ctx.fillText(midLabel, plotX + plotW / 2 - 20, plotY + plotH + 18);
    const endLabel = `${formatDistance(maxDist)} km`;
    ctx.fillText(endLabel, plotX + plotW - ctx.measureText(endLabel).width, plotY + plotH + 18);
  }

  return canvas.toDataURL('image/png', 1.0);
}
