import { Bookmark, MapPin, Mountain, Route, Trash2 } from 'lucide-react';
import { SavedRoute } from '../types';
import { formatDistance, formatDuration, formatPace } from '../utils/geo';

interface SavedRoutesViewProps {
  routes: SavedRoute[];
  onLoadRoute: (route: SavedRoute) => void;
  onDeleteRoute: (id: string) => void;
  onBackToMap: () => void;
}

export function SavedRoutesView({
  routes,
  onLoadRoute,
  onDeleteRoute,
  onBackToMap,
}: SavedRoutesViewProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-neutral-50 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-neutral-900">
              Meus Percursos
            </h1>
            <p className="text-sm text-neutral-500 mt-0.5">
              Salvos localmente no seu navegador — sem necessidade de login.
            </p>
          </div>
          <button
            onClick={onBackToMap}
            className="h-10 px-5 rounded-full bg-[#FC4C02] hover:bg-[#E34402] text-white text-sm font-bold cursor-pointer"
          >
            + Novo Percurso
          </button>
        </div>

        {routes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF1EB] text-[#FC4C02] flex items-center justify-center mx-auto mb-3">
              <Bookmark className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-neutral-900">
              Nenhum percurso salvo ainda
            </h2>
            <p className="text-sm text-neutral-500 mt-1 max-w-md mx-auto">
              Desenhe seu treino no mapa e clique em &ldquo;Salvar em Meus Percursos&rdquo; para acessá-lo rapidamente depois.
            </p>
            <button
              onClick={onBackToMap}
              className="mt-5 h-10 px-5 rounded-full bg-[#FC4C02] hover:bg-[#E34402] text-white text-sm font-semibold cursor-pointer"
            >
              Ir para o Mapa
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {routes.map((r) => {
              const durationSec = r.distanceKm * r.paceSecPerKm;
              return (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-neutral-900 line-clamp-1">
                        {r.name}
                      </h3>
                      <button
                        onClick={() => onDeleteRoute(r.id)}
                        className="text-neutral-400 hover:text-red-500 cursor-pointer p-1"
                        title="Excluir percurso"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {r.locationLabel && (
                      <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#FC4C02] shrink-0" />
                        <span className="truncate">{r.locationLabel}</span>
                      </p>
                    )}

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-neutral-100">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-neutral-400">
                          Distância
                        </span>
                        <p className="text-sm font-extrabold text-[#FC4C02]">
                          {formatDistance(r.distanceKm)} km
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-neutral-400">
                          Tempo
                        </span>
                        <p className="text-sm font-bold text-neutral-800">
                          {formatDuration(durationSec)}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-neutral-400">
                          Altimetria
                        </span>
                        <p className="text-sm font-bold text-neutral-800 flex items-center gap-0.5">
                          <Mountain className="w-3 h-3 text-neutral-400" />
                          +{r.elevationGainM}m
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-400">
                      Pace {formatPace(r.paceSecPerKm)}/km
                    </span>
                    <button
                      onClick={() => onLoadRoute(r)}
                      className="h-8 px-3.5 rounded-full bg-[#FFF1EB] hover:bg-[#FC4C02] text-[#FC4C02] hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Route className="w-3.5 h-3.5" />
                      <span>Abrir no Mapa</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
