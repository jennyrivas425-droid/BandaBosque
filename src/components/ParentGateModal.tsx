import { CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, Wallet, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { formatLocalPrice, formatUsd, getCountry, TRANSLATIONS } from '../data/i18n';
import {
  GOOGLE_PLAY_SUPPORTED_METHODS,
  isGooglePlayBillingAvailable,
  purchaseWithGooglePlay,
  type GooglePlayMethodOption,
} from '../services/googlePlayBilling';
import type { CountryCode, LanguageCode, ShopPackDef } from '../types/game';

interface ParentGateModalProps {
  packId: ShopPackDef['id'];
  itemTitle: string;
  priceUsd: number;
  language: LanguageCode;
  country: CountryCode;
  onConfirm: (mode: 'google_play' | 'sandbox') => void;
  onClose: () => void;
}

export function ParentGateModal({
  packId,
  itemTitle,
  priceUsd,
  language,
  country,
  onConfirm,
  onClose,
}: ParentGateModalProps) {
  const t = TRANSLATIONS[language];
  const countryInfo = getCountry(country);
  const localFormatted = formatLocalPrice(priceUsd, country);
  const usdFormatted = formatUsd(priceUsd);
  const isUsdCountry = countryInfo.currency === 'USD';

  const challenge = useMemo(() => {
    const a = 4 + Math.floor(Math.random() * 6);
    const b = 3 + Math.floor(Math.random() * 6);
    return { a, b, answer: a + b };
  }, []);

  const [step, setStep] = useState<'GATE' | 'PAYMENT'>('GATE');
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<GooglePlayMethodOption['id']>('google_pay');
  const [playBillingLive, setPlayBillingLive] = useState<boolean>(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    let active = true;
    void isGooglePlayBillingAvailable().then((available) => {
      if (active) setPlayBillingLive(available);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(input.trim()) === challenge.answer) {
      soundEngine.playPop();
      setError(null);
      setStep('PAYMENT');
    } else {
      soundEngine.playGentleOops();
      setError(t.wrongAnswer);
    }
  };

  const handlePayNow = async () => {
    setProcessing(true);
    setError(null);

    if (playBillingLive) {
      const result = await purchaseWithGooglePlay(packId, itemTitle, priceUsd);
      setProcessing(false);
      if (result.status === 'success') {
        soundEngine.playUnlockChime();
        onConfirm('google_play');
        return;
      }
      if (result.status === 'cancelled') {
        return;
      }
      if (result.status === 'error') {
        soundEngine.playGentleOops();
        setError(result.message);
        return;
      }
    }

    // Safe Sandbox / Test mode for preview & sideloaded APK testing (no real charge)
    window.setTimeout(() => {
      setProcessing(false);
      soundEngine.playUnlockChime();
      onConfirm('sandbox');
    }, 350);
  };

  const getMethodIcon = (id: GooglePlayMethodOption['id']) => {
    if (id === 'card') return <CreditCard className="h-5 w-5 text-[#3194DE]" />;
    if (id === 'carrier') return <Smartphone className="h-5 w-5 text-[#2FA660]" />;
    return <Wallet className="h-5 w-5 text-[#F5A618]" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E2C22]/60 p-3 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-gate-title"
    >
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl border-4 border-[#F0E2C6] bg-[#FFFBF2] p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8FAF0] text-[#2FA660]">
              {step === 'GATE' ? <ShieldCheck className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
            </div>
            <div>
              <h2 id="parent-gate-title" className="font-display text-xl font-bold text-[#4B3224] sm:text-2xl">
                {step === 'GATE' ? t.parentGateTitle : 'Pago con Google Play'}
              </h2>
              <p className="text-xs font-semibold text-[#6E5444] sm:text-sm">
                {step === 'GATE'
                  ? t.parentGateSub
                  : playBillingLive
                  ? 'Google Play Billing activo y seguro'
                  : 'Modo de prueba (sandbox) — sin cargos reales'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-xl p-2 text-[#6E5444] hover:bg-[#EFE5D1] hover:text-[#4B3224]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Order Price Summary */}
        <div className="mt-4 rounded-2xl border-2 border-[#EBDAB9] bg-white p-4">
          <p className="font-display text-lg font-bold text-[#4B3224]">{itemTitle}</p>

          <div className="mt-2.5 space-y-1 border-t border-[#F3E7CF] pt-2.5 text-sm">
            {!isUsdCountry && (
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-[#6E5444]">
                  {t.parentGateLocal} ({countryInfo.currency}):
                </span>
                <span className="tabular-nums font-bold text-[#4B3224]">{localFormatted}</span>
              </div>
            )}

            <div className="flex items-baseline justify-between gap-3">
              <span className="font-bold text-[#4B3224]">{t.parentGateUsd}:</span>
              <span className="tabular-nums font-display text-xl font-bold text-[#2FA660]">
                {usdFormatted} USD
              </span>
            </div>

            {!isUsdCountry && (
              <p className="text-xs text-[#6E5444]">
                {t.parentGateRate}: 1 USD ≈ {countryInfo.rateFromUsd} {countryInfo.currency}
              </p>
            )}
          </div>
        </div>

        {step === 'GATE' ? (
          <form onSubmit={handleGateSubmit} className="mt-5">
            <label htmlFor="parent-math" className="block font-display text-base font-bold text-[#4B3224]">
              Resuelve para confirmar que eres un adulto: {challenge.a} + {challenge.b} = ?
            </label>
            <input
              id="parent-math"
              type="number"
              inputMode="numeric"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setError(null);
              }}
              placeholder="?"
              autoFocus
              className="mt-2 w-full rounded-xl border-2 border-[#D9CEB8] bg-white px-4 py-3 text-lg font-bold text-[#4B3224] outline-none focus:border-[#2FA660]"
            />
            {error && <p className="mt-2 text-sm font-bold text-[#D44848]">{error}</p>}

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-5 py-2.5 font-display text-sm font-bold text-[#6E5444] hover:bg-[#EFE5D1] hover:text-[#4B3224]"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="btn-toy-meadow rounded-2xl px-6 py-2.5 font-display text-sm font-bold"
              >
                Continuar al pago
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4">
            <p className="font-display text-sm font-bold text-[#4B3224]">
              Métodos permitidos por Google Play Billing:
            </p>
            <div className="mt-2.5 grid gap-2">
              {GOOGLE_PLAY_SUPPORTED_METHODS.map((method) => {
                const picked = selectedMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setSelectedMethod(method.id);
                    }}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left transition-colors ${
                      picked
                        ? 'border-[#2FA660] bg-[#E8FAF0]'
                        : 'border-[#EBDAB9] bg-white hover:bg-[#FFF9ED]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF6E5]">
                        {getMethodIcon(method.id)}
                      </span>
                      <div>
                        <p className="font-display text-sm font-bold text-[#4B3224]">{method.label}</p>
                        <p className="text-[11px] font-semibold text-[#6E5444]">{method.subtitle}</p>
                      </div>
                    </div>
                    {picked && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2FA660]" />}
                  </button>
                );
              })}
            </div>

            {!playBillingLive && (
              <p className="mt-3 rounded-xl bg-[#FFF3DC] px-3 py-2 text-xs font-semibold leading-relaxed text-[#6E5444]">
                Estás en <strong>modo de prueba</strong>: al confirmar se desbloqueará el paquete gratis para probarlo. Al descargarla desde <strong>Google Play</strong>, se abrirá automáticamente el cobro real de tu cuenta Google Play.
              </p>
            )}

            {error && <p className="mt-2 text-sm font-bold text-[#D44848]">{error}</p>}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={processing}
                className="rounded-xl px-5 py-2.5 font-display text-sm font-bold text-[#6E5444] hover:bg-[#EFE5D1] hover:text-[#4B3224]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => void handlePayNow()}
                className="btn-toy-meadow flex min-h-11 items-center justify-center gap-2 rounded-2xl px-6 py-2.5 font-display text-sm font-bold disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {processing
                    ? 'Procesando...'
                    : playBillingLive
                    ? `Pagar ${usdFormatted} USD en Google Play`
                    : `Probar desbloqueo (${usdFormatted} USD)`}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
