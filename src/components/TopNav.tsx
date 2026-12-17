import { Download, KeyRound, Map as MapIcon } from 'lucide-react';

interface TopNavProps {
  hasToken: boolean;
  showTokenButton: boolean;
  onOpenTokenModal: () => void;
  canExport: boolean;
  isExporting: boolean;
  onExportPng: () => void;
}

export function TopNav({
  hasToken,
  showTokenButton,
  onOpenTokenModal,
  canExport,
  isExporting,
  onExportPng,
}: TopNavProps) {
  return (
    <header className="h-13 sm:h-14 bg-white border-b border-neutral-200 px-3 sm:px-4 lg:px-6 flex items-center justify-between z-30 shrink-0">
      {/* Brand + Nav Links */}
      <div className="flex items-center gap-4 sm:gap-6 h-full">
        <div className="flex items-center gap-1.5 sm:gap-2 select-none">
          {/* Strava-inspired geometric peak icon */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0 sm:w-6 sm:h-6"
          >
            <path d="M10.5 2L3 16h4.2l3.3-6.2L13.8 16H18L10.5 2z" fill="#FC4C02" />
            <path d="M15.8 16l-2.3 4.5L11.2 16H8.1l5.4 10 5.4-10h-3.1z" fill="#FC4C02" opacity="0.65" />
          </svg>
          <span className="text-[16px] sm:text-[19px] font-extrabold tracking-tight text-[#FC4C02]">
            ROUTEDRAWER
          </span>
        </div>

        <nav className="hidden sm:flex items-center gap-1 h-full">
          <div className="h-full px-3 flex items-center gap-1.5 text-sm font-semibold border-b-2 border-[#FC4C02] text-neutral-900 whitespace-nowrap">
            <MapIcon className="w-4 h-4 shrink-0" />
            <span>Mapa</span>
          </div>
        </nav>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showTokenButton && (
          <button
            onClick={onOpenTokenModal}
            className={`h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
              hasToken
                ? 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                : 'border-[#FC4C02]/40 bg-[#FFF5F0] text-[#FC4C02] hover:bg-[#FFE9DF]'
            }`}
            title="Configurar Mapbox Access Token"
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                hasToken ? 'bg-emerald-500' : 'bg-[#FC4C02] animate-pulse'
              }`}
            />
            <KeyRound className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">
              {hasToken ? 'Mapbox Ativo' : 'Configurar Token'}
            </span>
          </button>
        )}

        <button
          onClick={onExportPng}
          disabled={!canExport || isExporting}
          className="h-8 sm:h-9 px-3 sm:px-4 rounded-lg bg-[#FC4C02] hover:bg-[#E34402] disabled:bg-neutral-200 disabled:text-neutral-400 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>{isExporting ? 'Gerando...' : 'Exportar PNG'}</span>
        </button>
      </div>
    </header>
  );
}
