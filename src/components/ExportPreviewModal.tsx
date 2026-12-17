import { Download, X } from 'lucide-react';

interface ExportPreviewModalProps {
  dataUrl: string | null;
  routeName: string;
  onClose: () => void;
}

export function ExportPreviewModal({
  dataUrl,
  routeName,
  onClose,
}: ExportPreviewModalProps) {
  if (!dataUrl) return null;

  const handleDownload = () => {
    const slug = (routeName || 'percurso-treino')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${slug || 'percurso'}-relatorio.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Prévia do Relatório PNG"
      className="fixed inset-0 z-50 bg-neutral-900/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-neutral-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-neutral-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-bold text-neutral-900">
              Relatório do Percurso (PNG)
            </h2>
            <p className="text-xs text-neutral-500">
              Prévia em alta resolução pronta para salvar ou compartilhar
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar modal"
            className="text-neutral-400 hover:text-neutral-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5 bg-neutral-100 flex items-center justify-center">
          <img
            src={dataUrl}
            alt="Relatório do Percurso"
            className="max-w-full max-h-[65vh] rounded-xl shadow-lg border border-neutral-200 object-contain"
          />
        </div>

        <div className="px-5 py-3.5 border-t border-neutral-100 bg-white flex items-center justify-end gap-2.5 shrink-0">
          <button
            onClick={onClose}
            className="h-10 px-4 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100 cursor-pointer"
          >
            Fechar
          </button>
          <button
            onClick={handleDownload}
            className="h-10 px-5 rounded-xl bg-[#FC4C02] hover:bg-[#E34402] text-white text-sm font-bold flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Baixar Imagem PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
