import { ShieldCheck, X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  onClose: () => void;
}

export function PrivacyPolicyModal({ onClose }: PrivacyPolicyModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E2C22]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="storybook-card max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-[2rem] p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8FAF0] text-[#2FA660]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 id="privacy-modal-title" className="font-display text-2xl font-bold text-[#4B3224]">
                Privacidad y Seguridad Infantil
              </h2>
              <p className="text-xs font-semibold text-[#6E5444]">
                Diseñado para familias y niños de 4+ años
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-xl p-2 text-[#6E5444] hover:bg-[#EFE5D1] hover:text-[#4B3224]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-sm font-semibold leading-relaxed text-[#4B3224]">
          <p>
            <strong>Sin datos personales:</strong> Banda del Bosque no solicita nombre, correo, ubicación, cámara ni micrófono a los niños.
          </p>
          <p>
            <strong>Progreso local:</strong> Tus estrellas, desbloqueos, idioma, país y melodías guardadas se almacenan únicamente en el dispositivo.
          </p>
          <p>
            <strong>Sin anuncios de terceros:</strong> No mostramos publicidad externa ni rastreadores de comportamiento infantil.
          </p>
          <p>
            <strong>Control parental y pagos seguros:</strong> Toda compra requiere resolver primero una operación para adultos y se procesa mediante <strong>Google Play Billing</strong> cuando la app se descarga desde Google Play (en el navegador o pruebas previas funciona en modo sandbox sin cargos reales).
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-toy-meadow mt-6 flex min-h-11 w-full items-center justify-center rounded-2xl font-display text-base font-bold"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
