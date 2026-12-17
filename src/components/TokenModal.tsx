import { useState } from 'react';
import { ExternalLink, KeyRound, X } from 'lucide-react';

interface TokenModalProps {
  isOpen: boolean;
  currentToken: string;
  onClose: () => void;
  onSave: (token: string) => void;
}

export function TokenModal({
  isOpen,
  currentToken,
  onClose,
  onSave,
}: TokenModalProps) {
  const [value, setValue] = useState(currentToken);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(value.trim());
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Configurar Mapbox Access Token"
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-neutral-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FFF1EB] text-[#FC4C02] flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-neutral-900">
              Mapbox Access Token
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar modal"
            className="text-neutral-400 hover:text-neutral-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-neutral-600 leading-relaxed">
            Cole abaixo seu token público do Mapbox (<code className="bg-neutral-100 px-1 py-0.5 rounded">pk.ey...</code>).
            Ele fica armazenado apenas no <code className="bg-neutral-100 px-1 py-0.5 rounded">localStorage</code> do seu
            navegador (ou você pode defini-lo via <code className="bg-neutral-100 px-1 py-0.5 rounded">VITE_MAPBOX_TOKEN</code> no{' '}
            <code className="bg-neutral-100 px-1 py-0.5 rounded">.env.local</code>).
          </p>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Token Público
            </label>
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="pk.eyJ1Ijoi..."
              autoFocus
              className="w-full h-10 px-3 rounded-xl border border-neutral-300 focus:border-[#FC4C02] focus:ring-2 focus:ring-[#FC4C02]/15 text-xs font-mono text-neutral-900 outline-none"
            />
          </div>

          <a
            href="https://account.mapbox.com/access-tokens/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FC4C02] hover:underline"
          >
            <span>Pegar token gratuito em account.mapbox.com</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg text-xs font-semibold text-neutral-600 hover:bg-neutral-100 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-9 px-5 rounded-lg bg-[#FC4C02] hover:bg-[#E34402] text-white text-xs font-bold cursor-pointer"
            >
              Salvar Token
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
