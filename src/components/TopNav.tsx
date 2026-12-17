import { Bookmark, Download, KeyRound, Map as MapIcon } from 'lucide-react';

interface TopNavProps {
  activeTab: 'map' | 'saved';
  onTabChange: (tab: 'map' | 'saved') => void;
  savedCount: number;
  hasToken: boolean;
  showTokenButton: boolean;
  onOpenTokenModal: () => void;
  canExport: boolean;
  isExporting: boolean;
  onExportPng: () => void;
}

export function TopNav({
  activeTab,
  onTabChange,
  savedCount,
  hasToken,
  showTokenButton,
  onOpenTokenModal,
  canExport,
  isExporting,
  onExportPng,
}: TopNavProps) {
  return (
    <header className="h-14 bg-white border-b border-neutral-200 px-4 lg:px-6 flex items-center justify-between z-30 shrink-0">
      {/* Brand + Nav Links */}
      <div className="flex items-center gap-6 h-full">
        <button
          onClick={() => onTabChange('map')}
          className="flex items-center gap-2 focus:outline-none cursor-pointer group"
        >
          {/* Strava-inspired geometric peak icon */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0"
          >
            <path d="M10.5 2L3 16h4.2l3.3-6.2L13.8 16H18L10.5 2z" fill="#FC4C02" />
            <path d="M15.8 16l-2.3 4.5L11.2 16H8.1l5.4 10 5.4-10h-3.1z" fill="#FC4C02" opacity="0.65" />
          </svg>
          <span className="text-[19px] font-extrabold tracking-tight text-[#FC4C02]">
            ROUTEDRAWER
          </span>
        </button>

        <nav className="flex items-center gap-1 h-full">
          <button
            onClick={() => onTabChange('map')}
            className={`h-full px-3 flex items-center gap-1.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'map'
                ? 'border-[#FC4C02] text-neutral-900'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <MapIcon className="w-4 h-4 shrink-0" />
            <span>Mapa</span>
          </button>

          <button
            onClick={() => onTabChange('saved')}
            className={`h-full px-3 flex items-center gap-1.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'saved'
                ? 'border-[#FC4C02] text-neutral-900'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Bookmark className="w-4 h-4 shrink-0" />
            <span>Meus Percursos</span>
            {savedCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-neutral-100 text-neutral-700">
                {savedCount}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        {showTokenButton && (
          <button
            onClick={onOpenTokenModal}
            className={`h-9 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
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
          className="h-9 px-4 rounded-lg bg-[#FC4C02] hover:bg-[#E34402] disabled:bg-neutral-200 disabled:text-neutral-400 text-white text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{isExporting ? 'Gerando...' : 'Exportar PNG'}</span>
        </button>
      </div>
    </header>
  );
}
