import { useEffect, useState } from 'react';
import { Smartphone, WifiOff, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function OfflineAndPwaBanner() {
  const { isOnline, lastSyncedAt } = usePlatform();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissedInstall, setDismissedInstall] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <div className="space-y-0">
      {!isOnline && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-300 px-4 py-2 text-xs text-amber-950 flex items-center gap-2.5"
        >
          <WifiOff className="w-4 h-4 shrink-0 text-amber-800" />
          <span>
            <strong>Sin conexión a internet.</strong> Las consultas externas, enlaces a portales oficiales, descargas remotas y operaciones administrativas no están disponibles. Los registros locales visibles corresponden a la última carga verificada ({new Date(lastSyncedAt).toLocaleDateString('es-PE')}) y <strong>no deben asumirse actualizados en tiempo real</strong> sin reconexión.
          </span>
        </div>
      )}

      {deferredPrompt && !dismissedInstall && (
        <div className="bg-institutional-50 border-b border-institutional-600/25 px-4 py-2 text-xs text-institutional-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 shrink-0 text-institutional-800" />
            <span>
              <strong>Aplicación instalable (PWA):</strong> Instala NORMAMB Aire en tu dispositivo Android o escritorio para acceso directo.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={handleInstall} className="btn-primary py-1 px-2.5 text-xs">
              Instalar aplicación
            </button>
            <button
              type="button"
              onClick={() => setDismissedInstall(true)}
              className="p-1 text-graphite-600 hover:text-graphite-900"
              aria-label="Ocultar aviso de instalación"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
