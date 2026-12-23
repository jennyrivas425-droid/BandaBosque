import { Download, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={() => void install()}
          className="btn-toy-meadow flex min-h-11 items-center gap-2 rounded-2xl px-4 py-2 font-display text-sm font-bold whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Instalar App</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="btn-toy-cream flex min-h-11 items-center gap-2 rounded-2xl px-4 py-2 font-display text-sm font-bold whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-4 w-4 text-[#2FA660]" />
          <span>Instalar en móvil</span>
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1C13]/55 p-4 backdrop-blur-xs">
          <div className="storybook-card relative w-full max-w-md rounded-[2rem] p-6">
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label="Cerrar"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF3DC] text-[#4B3224] hover:bg-[#FFE6B8]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <img
                src="/pwa-192x192.png"
                alt="Ícono de Banda del Bosque"
                className="h-14 w-14 rounded-2xl border-2 border-white shadow-md"
              />
              <div>
                <h3 className="font-display text-2xl font-bold text-[#4B3224]">
                  Banda del Bosque
                </h3>
                <p className="text-sm font-semibold text-[#6E5444]">
                  Instálala como app y úsala sin internet
                </p>
              </div>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-2.5 text-sm font-semibold leading-relaxed text-[#4B3224]">
                <li>1. Toca el botón <strong>Compartir</strong> en Safari.</li>
                <li>2. Baja y elige <strong>Agregar a inicio</strong>.</li>
                <li>3. ¡Listo! Se abrirá en pantalla completa como una app.</li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-2.5 text-sm font-semibold leading-relaxed text-[#4B3224]">
                <li>1. Abre el enlace compartido en <strong>Google Chrome</strong> en tu Android.</li>
                <li>2. Toca el menú <strong>⋮</strong> (arriba a la derecha).</li>
                <li>3. Pulsa <strong>Instalar aplicación</strong> o <strong>Agregar a pantalla principal</strong>.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="btn-toy-coral mt-6 flex min-h-11 w-full items-center justify-center rounded-2xl font-display text-base font-bold"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
