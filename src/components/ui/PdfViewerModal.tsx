import { Download, ExternalLink, FileText, X } from 'lucide-react';
import type { DocumentRecord } from '../../types/normativa';
import { buildDocumentUrl, NORM_STATUS_LABELS } from '../../utils/normalize';
import { Badge } from './Badge';

interface PdfViewerModalProps {
  document: DocumentRecord | null;
  onClose: () => void;
}

export function PdfViewerModal({ document: doc, onClose }: PdfViewerModalProps) {
  if (!doc) return null;

  const fileUrl = buildDocumentUrl(doc.filePath, doc.storageUrl);
  const statusInfo = NORM_STATUS_LABELS[doc.validityStatus];
  const isPdf = doc.fileType === 'PDF' && Boolean(fileUrl);

  return (
    <div
      className="fixed inset-0 z-50 bg-graphite-950/70 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
    >
      <div className="bg-white border border-graphite-300 w-full max-w-5xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 border-b border-graphite-200 flex items-start justify-between gap-4 bg-graphite-50">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono text-xs font-semibold text-institutional-800">{doc.documentNumber}</span>
              <Badge tone={statusInfo.tone}>{doc.validityLabel || statusInfo.label}</Badge>
              {doc.fileSizeMb && (
                <span className="text-xs text-graphite-500 font-mono">{doc.fileSizeMb.toFixed(2)} MB</span>
              )}
            </div>
            <h2 id="pdf-modal-title" className="text-sm sm:text-base font-semibold text-graphite-900 truncate">
              {doc.title}
            </h2>
            <p className="text-xs text-graphite-600 mt-0.5">
              {doc.issuingEntity} {doc.year ? `· ${doc.year}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-graphite-600 hover:text-graphite-900 border border-graphite-300 bg-white"
            aria-label="Cerrar visor documental"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Actions bar */}
        <div className="px-4 py-2 border-b border-graphite-200 flex flex-wrap items-center justify-between gap-2 bg-white text-xs">
          <p className="text-graphite-600">
            Verifica siempre anexos, fe de erratas y modificatorias en la publicación oficial antes de citar en expedientes técnicos.
          </p>
          <div className="flex items-center gap-2">
            {fileUrl && (
              <a
                href={fileUrl}
                download
                className="btn-primary py-1.5 px-3 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Descargar {doc.fileType}
              </a>
            )}
            <a
              href={doc.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Fuente oficial
            </a>
          </div>
        </div>

        {/* Content viewer (streaming URL, never base64) */}
        <div className="flex-1 bg-graphite-100 overflow-hidden relative">
          {isPdf && fileUrl ? (
            <iframe
              title={doc.title}
              src={fileUrl}
              className="w-full h-full border-0 bg-white"
            />
          ) : doc.fileType === 'HTML' && fileUrl ? (
            <div className="p-6 max-w-2xl mx-auto bg-white border border-graphite-200 mt-8">
              <div className="flex items-center gap-2 text-institutional-800 font-semibold mb-2">
                <FileText className="w-5 h-5" />
                <span>Copia HTML archivada (US EPA NAAQS)</span>
              </div>
              <p className="text-sm text-graphite-700 mb-4">{doc.description}</p>
              <div className="flex flex-wrap gap-3">
                <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs">
                  Abrir copia local archivada
                </a>
                <a
                  href={doc.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-xs"
                >
                  Consultar tabla vigente en EPA.gov
                </a>
              </div>
            </div>
          ) : (
            <div className="p-6 max-w-2xl mx-auto bg-white border border-graphite-200 mt-8">
              <div className="flex items-center gap-2 text-institutional-800 font-semibold mb-2">
                <FileText className="w-5 h-5" />
                <span>Documento referenciado en portal oficial</span>
              </div>
              <p className="text-sm text-graphite-700 mb-4">{doc.description}</p>
              <p className="text-xs text-graphite-600 mb-4">
                Este instrumento normativo no cuenta con copia PDF almacenada localmente todavía. Accede directamente a la publicación oficial verificada:
              </p>
              <a
                href={doc.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Abrir publicación oficial
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
